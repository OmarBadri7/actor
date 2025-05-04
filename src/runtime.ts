import { Actor, ActorEnum, make_actor, makeEmptyActor } from "#src/actors.js";
import { Position, position_add } from "#src/position";
import { Message } from "#src/message.js";
import {bossHeight, border_width, spaceshipX, spaceshipY, game_width, spaceshipWidth, spaceshipHeight, enemyWidth, enemyHeight, MaxNumLevel, refresh} from "#src/affichage.js";


type World = {
    level: number;
    player: Actor | null;
    enemies: (Actor | null)[];
    boss: Actor | null;
    // projectiles : Actor[];
    playerProj : Actor[];
    enemiesProj : Actor[];
    pendingActors: Actor[];
    pendingPlayerProj : Actor[];
    pendingEnemiesProj : Actor[];
    // addActor: (world : World, actor: Actor) => World;
    removeActor: (world: World, actor: Actor) => World;
    sendMessageToParticular: (world: World, actor: Actor | null, message: Message) => World;
    sendMessageToAll: (world: World, message: Message) => World;
    detectCollision: (world: World) => World;
    updateActor: (world: World, actor: Actor) => { updatedActor: Actor | null, newActors: Actor[] };
    tick: (world: World) => World;
    GoToNextLevel: (world: World, level: number) => World;
}


type GameState = {
    history: World[];          // snapshots espacés toutes les 30 frames
    currentTick: number;       // nombre total de ticks écoulés
    currentWorld: World;       // état "courant" actualisé à chaque tick
};

function gameTick(state: GameState): GameState {

    const nextWorld = state.currentWorld.tick(state.currentWorld);

    const nextTick = state.currentTick + 1;
    const shouldAddToHistory = (nextTick % refresh === 0);

    return {
        currentTick: nextTick,
        currentWorld: nextWorld,
        history: shouldAddToHistory
            ? [...state.history, nextWorld]    // on ajoute un snapshot chaque tranche de 30 ticks
            : state.history,
    };
}

function jumpTo(state: GameState, tick: number): GameState {
    const historyIndex = Math.floor(tick / 30);
    const historicalWorld = state.history[historyIndex];

    // Tronquer l'historique jusqu'à l'index sélectionné (supprimer tous les snapshots après le point de retour choisi)
    const truncatedHistory = state.history.slice(0, historyIndex + 1);

    return {
        ...state,
        currentTick: tick,
        currentWorld: historicalWorld,
        history: truncatedHistory 
    };
}

function getCurrentWorld(state: GameState): World {
    return state.history[state.currentTick];
}


function checkBoxCollision(
    x1: number, y1: number, width1: number, height1: number,
    x2: number, y2: number, width2: number, height2: number ): boolean {
    return (
        x1 < x2 + width2 &&
            x1 + width1 > x2 &&
            y1 < y2 + height2 &&
            y1 + height1 > y2
    );
}

function createWorld(world_level: number): World {
    const level = world_level;

    const enemies: (Actor | null)[] = [];
    const player: Actor = make_actor({ x: 0, y: 0 }, ActorEnum.PLAYER);
    const boss: Actor | null = makeEmptyActor();     

    const playerProj: Actor[] = [];
    const enemiesProj: Actor[] = [];
    const pendingActors: Actor[] = [];
    const pendingPlayerProj: Actor[] = [];
    const pendingEnemiesProj: Actor[] = [];

    const addShootRandomly = (actor: Actor, p = 0.005): Actor => {
        if (Math.random() < p) {
            const shootMsg: Message = { key: "shoot", params: [] };
            return { ...actor, mailbox: [...actor.mailbox, shootMsg] };
        }
        return actor;
    };

    return {
        level,
        player,
        enemies,
        boss,

        playerProj,
        enemiesProj,
        pendingActors,
        pendingPlayerProj,
        pendingEnemiesProj,

        removeActor: (world, actor) => ({
            ...world,
            boss: actor === world.boss ? null : world.boss,
            enemies: world.enemies.filter(e => e !== actor),
            playerProj: world.playerProj.filter(p => p !== actor),
            enemiesProj: world.enemiesProj.filter(p => p !== actor)
        }),

        sendMessageToParticular: (world, target, message) => {
            if (!target) return world;

            const updEnemies = world.enemies.map(e =>
                e && e === target ? { ...e, mailbox: [...e.mailbox, message] } : e
            );

            const updPlayerProj = world.playerProj.map(p =>
                p === target ? { ...p, mailbox: [...p.mailbox, message] } : p
            );
            const updEnemiesProj = world.enemiesProj.map(p =>
                p === target ? { ...p, mailbox: [...p.mailbox, message] } : p
            );

            const updBoss =
                target === world.boss && world.boss
                    ? { ...world.boss, mailbox: [...world.boss.mailbox, message] }
                    : world.boss;

            return {
                ...world,
                player: target === world.player
                    ? { ...world.player!, mailbox: [...world.player!.mailbox, message] }
                    : world.player,
                enemies: updEnemies,
                playerProj: updPlayerProj,
                enemiesProj: updEnemiesProj,
                boss: updBoss
            };
        },

        sendMessageToAll: (world, message) => ({
            ...world,
            player: { ...world.player!, mailbox: [...(world.player?.mailbox ?? []), message] },
            enemies: world.enemies.map(e => e ? { ...e, mailbox: [...e.mailbox, message] } : null),
            boss: world.boss && world.boss.type !== ActorEnum.EMPTY
                ? { ...world.boss, mailbox: [...world.boss.mailbox, message] }
                : world.boss,
            playerProj: world.playerProj.map(p => ({ ...p, mailbox: [...p.mailbox, message] })),
            enemiesProj: world.enemiesProj.map(p => ({ ...p, mailbox: [...p.mailbox, message] }))
        }),

        detectCollision: (world) => {
            const newWorld = { ...world };
            if (!newWorld.player) return newWorld;

            const player = { ...newWorld.player };
            const stdEnemies = newWorld.enemies.filter((a): a is Actor => a !== null);
            const allEnemies = [
                ...stdEnemies,
                ...(newWorld.boss && newWorld.boss.type !== ActorEnum.EMPTY ? [newWorld.boss] : [])
            ];

            const playerProjectiles = [...newWorld.playerProj];
            const enemiesProjectiles = [...newWorld.enemiesProj];

            const hitboxes: Record<ActorEnum, { w: number; h: number }> = {
                [ActorEnum.PLAYER]:     { w: spaceshipWidth, h: spaceshipHeight },
                [ActorEnum.ENEMY]:      { w: enemyWidth,    h: enemyHeight     },
                [ActorEnum.BOSS]:       { w: enemyWidth,    h: enemyHeight     },
                [ActorEnum.PROJECTILE]: { w: 1,             h: 1               },
                [ActorEnum.EMPTY]:      { w: 0,             h: 0               }
            };

            /* projectiles joueur → ennemis/boss */
            playerProjectiles.forEach(prj => allEnemies.forEach(enemy => {
                if (checkBoxCollision(
                        prj.location.x, prj.location.y, 1, 1,
                        enemy.location.x - Math.floor(hitboxes[enemy.type].w / 2), enemy.location.y,
                        hitboxes[enemy.type].w, hitboxes[enemy.type].h)) {
                    const collisionMsg: Message = { key: "collide", params: [] };
                    prj.mailbox.push(collisionMsg); enemy.mailbox.push(collisionMsg);
                    player.score += 1;
                }
            }));

            /* projectiles ennemis/boss → joueur */
            enemiesProjectiles.forEach(prj => {
                if (checkBoxCollision(
                        prj.location.x, prj.location.y, 1, 1,
                        player.location.x, player.location.y,
                        hitboxes[ActorEnum.PLAYER].w + 1, hitboxes[ActorEnum.PLAYER].h)) {
                    const collisionMsg: Message = { key: "collide", params: [] };
                    prj.mailbox.push(collisionMsg); player.mailbox.push(collisionMsg);
                }
            });

            /* collisions directes joueur ↔ ennemis/boss */
            let playerHit = false;
            allEnemies.forEach(enemy => {
                if (checkBoxCollision(
                        player.location.x - Math.floor(hitboxes[ActorEnum.PLAYER].w / 2), player.location.y,
                        hitboxes[ActorEnum.PLAYER].w, hitboxes[ActorEnum.PLAYER].h,
                        enemy.location.x - Math.floor(hitboxes[enemy.type].w / 2), enemy.location.y,
                        hitboxes[enemy.type].w, hitboxes[enemy.type].h)) {
                    const collisionMsg: Message = { key: "collide", params: [] };
                    player.mailbox.push(collisionMsg); enemy.mailbox.push(collisionMsg);
                    playerHit = true;
                }
            });

            return {
                ...newWorld,
                player: playerHit ? null : player,
                boss: newWorld.boss,
                enemies: stdEnemies,
                playerProj: playerProjectiles,
                enemiesProj: enemiesProjectiles
            };
        },

        updateActor: (world, actor) => actor.update(actor),

        
        tick: (world) => {
            const tickMsg: Message = { key: "tick", params: [] };

            /* 1) intégrer pending du tick précédent */
            const newEnemyPend = world.pendingActors.filter(a => a.type === ActorEnum.ENEMY);
            const newPPend    = world.pendingPlayerProj.filter(a => a.type === ActorEnum.PROJECTILE);
            const newEPend    = world.pendingEnemiesProj.filter(a => a.type === ActorEnum.PROJECTILE);

            const allEnemies = [...world.enemies.filter(e => e), ...newEnemyPend] as Actor[];
            const allPProj   = [...world.playerProj, ...newPPend];
            const allEProj   = [...world.enemiesProj, ...newEPend];

            /* 2) PLAYER */
            const updPlayer = world.player
                ? world.player.update({ ...world.player, mailbox: [...world.player.mailbox, tickMsg] })
                : { updatedActor: null, newActors: [] };

            /* 3) ENEMIS */
            const updEnemies = allEnemies.map(e => {
                const moved = {
                    ...e,
                    mailbox: [...e.mailbox, { key: "move", params: [paramsMoveLevel(world)] } as Message]
                };

                // Les ennemis ne tirent qu’à partir du niveau 1
                const ready = world.level >= 1 ? addShootRandomly(moved) : moved;

                return ready.update({ ...ready, mailbox: [...ready.mailbox, tickMsg] });
            });

            /* 4) BOSS */
            const updBoss = world.boss && world.boss.type !== ActorEnum.EMPTY
                ? (() => {
                      const moved = {
                          ...world.boss,
                          mailbox: [...world.boss.mailbox,
                              { key: "move", params: [paramsMoveLevelBoss(world)] } as Message]
                      };
                      const ready = addShootRandomly(moved, 0.01);
                      return ready.update({ ...ready, mailbox: [...ready.mailbox, tickMsg] });
                  })()
                : { updatedActor: null, newActors: [] };

            /* 5) PROJECTILES */
            const updPProj = allPProj.map(p =>
                p.update({
                    ...p,
                    mailbox: [...p.mailbox,
                        { key: "move", params: [{ x: 0, y: -1 }] } as Message,
                        tickMsg]
                })
            );
            const updEProj = allEProj.map(p =>
                p.update({
                    ...p,
                    mailbox: [...p.mailbox,
                        { key: "move", params: [{ x: 0, y: 0.2 }] } as Message,
                        tickMsg]
                })
            );

            /* 6) pending pour le tick suivant */
            const newPendPProj = [
                ...updPlayer.newActors,
                ...updPProj.flatMap(p => p.newActors)
            ];
            const newPendEProj = [
                ...updBoss.newActors,
                ...updEnemies.flatMap(e => e.newActors),
                ...updEProj.flatMap(p => p.newActors)
            ];

            /* 7) world mis à jour + collisions */
            const ticked: World = {
                ...world,
                player: updPlayer.updatedActor,
                boss: updBoss.updatedActor,
                enemies: updEnemies.map(e => e.updatedActor).filter(Boolean) as Actor[],
                playerProj: updPProj.map(p => p.updatedActor).filter(Boolean) as Actor[],
                enemiesProj: updEProj.map(p => p.updatedActor).filter(Boolean) as Actor[],
                pendingPlayerProj: newPendPProj,
                pendingEnemiesProj: newPendEProj
            };
            return ticked.detectCollision(ticked);
        },

        GoToNextLevel: (w, lvl) =>
            (w.level === MaxNumLevel ? generate_level(0) : generate_level(lvl + 1))
    };
}


function generate_level(level: number): World {
    // let complet_world = createWorld(0);
    // if (level === 0){
        const world = createWorld(level);
        world.player = make_actor({ x: spaceshipX , y: spaceshipY}, ActorEnum.PLAYER);
        const enemyStartX = Math.floor(game_width / 2) - 45; // Center point minus half the total width of enemies
        if (level < 3){
        for (let i = 0; i < 6; ++i) {
            world.enemies.push(make_actor({ x: enemyStartX + 16*i, y: 0 }, ActorEnum.ENEMY));
        }
        for (let j = 0; j < 6; ++j) { 
            world.enemies.push(make_actor({ x: enemyStartX + 16*j, y: 5 }, ActorEnum.ENEMY));
        }
        }
        else {
            world.boss = make_actor({ x: spaceshipX, y: Math.floor(bossHeight/2) + 2},ActorEnum.BOSS);
            for (let i = 0; i < 6; ++i) {
                world.enemies.push(make_actor({ x: enemyStartX + 16*i, y: bossHeight + 8 }, ActorEnum.ENEMY));
            }
            for (let j = 0; j < 6; ++j) { 
                world.enemies.push(make_actor({ x: enemyStartX + 16*j, y: bossHeight + 12 }, ActorEnum.ENEMY));
            }
            for (let j = 0; j < 6; ++j) { 
                world.enemies.push(make_actor({ x: enemyStartX + 16*j, y: bossHeight + 16}, ActorEnum.ENEMY));
            }
        }
        return world;
    // }
    // return complet_world;
}

function getLeftmostActor(actors: Array<Actor | null>): Actor | null{
    return actors.filter((a): a is Actor => a !== null).reduce<Actor | null>((best, current) => {
        if (best === null || current.location.x < best.location.x) {
          return current;
        }
        return best;
      }, null);
  }

  function getrightmostActor(actors: Array<Actor | null>): Actor | null {
    return actors.filter((a): a is Actor => a !== null).reduce<Actor | null>((best, current) => {
        if (best === null || current.location.x > best.location.x) {
          return current;
        }
        return best;
      }, null);
  }


let OrientationOfMoves = 0;

function paramsMoveLevel(world: World): Position{
    const position = {x: 0, y : 0.0400};
    if((world.level === 0) || (world.level === 1)){
        return position;
    }
    else if(world.level === 2){
        if(OrientationOfMoves === 0){
            const leftActor = getLeftmostActor(world.enemies);
            if (leftActor!.location.x > Math.floor(spaceshipWidth/2)){
                return {x: -0.25, y : 0.0500};
            }
            else{
                OrientationOfMoves = 1;
                return {x: 0.25, y : 0.0500};
            }
        }
        const rightActor = getrightmostActor(world.enemies);
        if (OrientationOfMoves === 1){
            if (rightActor!.location.x < game_width){
                return {x: 0.25, y : 0.0500};
            }
            else{
                OrientationOfMoves = 0;
                return {x: -0.25, y : 0.0500};
            }
        }
    }
    else{
        return {x: 0, y: 0};
    }
    return position;
}

let OrientationOfMovesBoss = 0;

function paramsMoveLevelBoss(world: World): Position{
    if (world.enemies && world.enemies.some(e => e !== null)) {
    if (OrientationOfMovesBoss === 0){
        if (world.boss!.location.x > Math.floor(bossHeight/2)){
            return {x: -0.3, y: 0};
        }
        else {
            OrientationOfMovesBoss = 1;
            return {x: 0.3, y: 0};
        }
    }
    else{
        if (world.boss!.location.x < game_width){
            return {x: 0.3, y: 0};
        }
        else {
            OrientationOfMovesBoss = 0;
            return {x: -0.3, y: 0};
        }
    }
    }
    else{
        if (OrientationOfMovesBoss === 0){
            if (world.boss!.location.x > Math.floor(bossHeight/2)){
                return {x: -0.3, y: 0.05};
            }
            else {
                OrientationOfMovesBoss = 1;
                return {x: 0.3, y: 0.05};
            }
        }
        else{
            if (world.boss!.location.x < game_width){
                return {x: 0.3, y: 0.05};
            }
            else {
                OrientationOfMovesBoss = 0;
                return {x: -0.3, y: 0.05};
            }
        }
    }
}

export {
    World,
    GameState,
    createWorld,
    generate_level,
    gameTick,
    jumpTo,
};
