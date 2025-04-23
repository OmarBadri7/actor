import { Actor, ActorEnum, make_actor } from "#src/actors.js";
import { Position, position_add } from "#src/position";
import { Message } from "#src/message.js";
import { spaceshipX, spaceshipY, game_width, spaceshipWidth, spaceshipHeight, enemyWidth, enemyHeight, MaxNumLevel, refresh} from "#src/affichage.js";


type World = {
    level: number;
    player: Actor | null;
    enemies: (Actor | null)[];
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
    const refresh = 30;

    // Fait avancer l'état courant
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
    // Assurez-vous que le tick est valide
    const historyIndex = Math.floor(tick / 30);
    const historicalWorld = state.history[historyIndex];

    // Tronquer l'historique jusqu'à l'index sélectionné (supprimer tous les snapshots après le point de retour choisi)
    const truncatedHistory = state.history.slice(0, historyIndex + 1);

    return {
        ...state,
        currentTick: tick,
        currentWorld: historicalWorld,
        history: truncatedHistory // Historique tronqué au point de retour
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
    const projectiles: Actor[] = [];
    const player: Actor = make_actor({ x: 0, y: 0 }, ActorEnum.PLAYER);
    const playerProj: Actor[] = [];
    const enemiesProj: Actor[] = [];
    const pendingActors: Actor[] = [];
    const pendingPlayerProj: Actor[] = [];
    const pendingEnemiesProj: Actor[] = [];


    return {
        level: level,
        player: player,
        enemies: enemies,
        // projectiles: projectiles,
        pendingActors: pendingActors,
        playerProj: playerProj,
        enemiesProj: enemiesProj,
        pendingPlayerProj: pendingPlayerProj,
        pendingEnemiesProj: pendingEnemiesProj,

        // addActor: (world: World, actor: Actor): World => {
        //     if (actor.type === ActorEnum.ENEMY) {
        //         return {
        //             ...world,
        //             enemies: [...world.enemies, actor]
        //         };
        //     } else if (actor.type === ActorEnum.PROJECTILE) {
        //         return {
        //             ...world,
        //             projectiles: [...world.projectiles, actor]
        //         };
        //     }
        //     return world; // Si l'acteur n'est ni un ennemi ni un projectile, ne rien faire
        // },

        removeActor: (world: World, actor: Actor): World => {
            return {
                ...world,
                enemies: world.enemies.filter((el) => el !== actor),
                // projectiles: world.projectiles.filter((el) => el !== actor),
                playerProj: world.playerProj.filter((el) => el !== actor),
                enemiesProj: world.enemiesProj.filter((el) => el !== actor)
            };
        },

        sendMessageToParticular: (world: World, target: Actor | null, message: Message): World => {
            // Si la cible est null, on ne fait rien
            if (target === null) {
                return world;
            }

            const updatedEnemies = world.enemies.map(actor =>
                actor !== null && actor === target
                    ? { ...actor, mailbox: [...actor.mailbox, message] }
                    : actor
            );
            
            // const updatedProjectiles = world.projectiles.map(actor =>
            //     actor === target
            //         ? { ...actor, mailbox: [...actor.mailbox, message] }
            //         : actor
            // );

            const updatedPlayerProj = world.playerProj.map(actor =>
                actor === target
                    ? { ...actor, mailbox: [...actor.mailbox, message] }
                    : actor
            );

            const updatedEnemiesProj = world.enemiesProj.map(actor =>
                actor === target
                    ? { ...actor, mailbox: [...actor.mailbox, message] }
                    : actor
            );

            if (world.player === null) {
                return {
                    ...world,
                    enemies: updatedEnemies,
                    // projectiles: updatedProjectiles,
                    playerProj: updatedPlayerProj,
                    enemiesProj: updatedEnemiesProj,
                };
            }
            
            return {
                ...world,
                player: target === world.player
                    ? { ...world.player, mailbox: [...world.player.mailbox, message] }
                    : world.player,
                enemies: updatedEnemies,
                // projectiles: updatedProjectiles,
                playerProj: updatedPlayerProj,
                enemiesProj: updatedEnemiesProj,
            };
        },
        sendMessageToAll: (world: World, message: Message): World => {
            return {
                ...world,
                player: { ...world.player!, mailbox: [...(world.player?.mailbox ?? []), message] },
                enemies: world.enemies.map(enemy =>
                                            enemy !== null 
                                            ? { ...enemy, mailbox: [...enemy.mailbox, message] } 
                                            : null
                                          ),
                // projectiles: world.projectiles.map(projectile =>
                //                                     ({ ...projectile, mailbox: [...projectile.mailbox, message] })
                //                                   ),
                playerProj: world.playerProj.map(projectile =>
                                                    ({ ...projectile, mailbox: [...projectile.mailbox, message] })
                                                  ),
                enemiesProj: world.enemiesProj.map(projectile =>
                                                    ({ ...projectile, mailbox: [...projectile.mailbox, message] })
                                                  )
            };
        },

        detectCollision: (world: World): World => {
            const newWorld: World = {...world};

            // Si le joueur est null, on saute les vérifications de collision
            if (newWorld.player === null) {
                return newWorld;
            }

            // Récupérer tous les acteurs (sans null)
            const player = { ...newWorld.player }; // On sait maintenant que player n'est pas null
            const enemies = newWorld.enemies.filter((actor): actor is Actor => actor !== null).map(actor => ({ ...actor }));
            // const projectiles = newWorld.projectiles.filter((actor): actor is Actor => actor !== null).map(actor => ({ ...actor }));
            const playerProjectiles = newWorld.playerProj.filter((actor): actor is Actor => actor !== null).map(actor => ({ ...actor }));
            const enemiesProjectiles = newWorld.enemiesProj.filter((actor): actor is Actor => actor !== null).map(actor => ({ ...actor }));

            // Définir les dimensions des hitbox
            const hitboxes = {
                [ActorEnum.PLAYER]: { width: spaceshipWidth, height: spaceshipHeight },
                [ActorEnum.ENEMY]: { width: enemyWidth, height: enemyHeight },
                [ActorEnum.PROJECTILE]: { width: 1, height: 1 }
            };

            // Vérifier les collisions entre Playerprojectiles et ennemis
            playerProjectiles.forEach(projectile => {
                enemies.forEach(enemy => {
                    if (checkBoxCollision(
                        projectile.location.x, projectile.location.y, 
                    hitboxes[ActorEnum.PROJECTILE].width, hitboxes[ActorEnum.PROJECTILE].height,
                    enemy.location.x - Math.floor(hitboxes[ActorEnum.ENEMY].width / 2), enemy.location.y,
                    hitboxes[ActorEnum.ENEMY].width, hitboxes[ActorEnum.ENEMY].height
                    )) {
                        const collisionMessage: Message = { key: "collide", params: [] };
                        projectile.mailbox.push(collisionMessage);
                        enemy.mailbox.push(collisionMessage);
                        player.score += 1;
                    }
                });
            });

            // Vérifier les collisions entre Enemiesprojectiles et player
            enemiesProjectiles.forEach(projectile => {
                if (checkBoxCollision(
                    projectile.location.x, projectile.location.y, 
                hitboxes[ActorEnum.PROJECTILE].width, hitboxes[ActorEnum.PROJECTILE].height,
                player.location.x, player.location.y,
                hitboxes[ActorEnum.PLAYER].width + 1, hitboxes[ActorEnum.PLAYER].height
                )) {
                    const collisionMessage: Message = { key: "collide", params: [] };
                    projectile.mailbox.push(collisionMessage);
                    player.mailbox.push(collisionMessage);
                    // player.score += 1;
                };
            });

            let playerHit = false;
            // Vérifier les collisions entre joueur et ennemis
            enemies.forEach(enemy => {
                if (checkBoxCollision(
                    player.location.x - Math.floor(hitboxes[ActorEnum.PLAYER].width / 2), player.location.y,
                hitboxes[ActorEnum.PLAYER].width, hitboxes[ActorEnum.PLAYER].height,
                enemy.location.x - Math.floor(hitboxes[ActorEnum.ENEMY].width / 2), enemy.location.y,
                hitboxes[ActorEnum.ENEMY].width, hitboxes[ActorEnum.ENEMY].height
                )) {
                    const collisionMessage: Message = { key: "collide", params: [] };
                    player.mailbox.push(collisionMessage);
                    enemy.mailbox.push(collisionMessage);
                    playerHit = true;
                }
            });

            if (playerHit){
                newWorld.player = null;
            }
            else{
                newWorld.player = player;
            }
            return {
                ...world,
                player: newWorld.player,
                enemies: enemies,
                // projectiles: projectiles,
                playerProj: playerProjectiles,
                enemiesProj: enemiesProjectiles,
            };
        },


        updateActor: (world: World, actor: Actor): { updatedActor: Actor | null, newActors: Actor[] } => {
            return actor.update(actor);
        },

        tick: (world: World): World => {
            const tickMessage: Message = { key: "tick", params: [] };

            // 1) D’abord on intègre les pendingActors de l’ancien tick aux listes appropriées :
            const newEnemiesFromPending = world.pendingActors.filter(a => a.type === ActorEnum.ENEMY);
            const newPlayerProjectilesFromPending = world.pendingPlayerProj.filter(a => a.type === ActorEnum.PROJECTILE);
            const newEnemiesProjectilesFromPending = world.pendingEnemiesProj.filter(a => a.type === ActorEnum.PROJECTILE);
            const allEnemies = [...world.enemies.filter(e => e !== null), ...newEnemiesFromPending];
            const allPlayerProjectiles = [...world.playerProj, ...newPlayerProjectilesFromPending];
            const allEnemiesProjectiles = [...world.enemiesProj, ...newEnemiesProjectilesFromPending];


            // // 2) Ensuite on vide pendingActors car on les a déplacés
            // const pendingActorsCleared: Actor[] = [];

            // ************************************** UPDATE TOUS LES ACTEURS ******************************************
            // 3) Puis on applique l’update() sur tous les acteurs avec le message tick (et eventuels moves)
            const updatedPlayerData = world.player
                ? world.player.update({
                    ...world.player,
                    mailbox: [...(world.player.mailbox ?? []), tickMessage]
                })
                    : { updatedActor: null, newActors: [] };

            const updatedEnemiesData = allEnemies.map(enemy => {
                if (!enemy) return null;

                // On commence avec les messages de base
                const mailbox : Message[] = [
                    ...enemy.mailbox,
                    { key: "move", params: [paramsMoveLevel(world)] },
                ];
            
                // On ajoute aléatoirement le message "shoot"
                if(world.level >= 1) {
                    const shouldShoot = Math.random() < 0.005; // Par exemple, 1% de chance de tirer
                    if (shouldShoot) {
                        mailbox.push({ key: "shoot", params: [] });
                    }
                }
                return enemy.update({
                    ...enemy,
                    mailbox : [...mailbox, tickMessage],
                });
            });
                // enemy!.update({
                //     ...enemy!,
                //     mailbox: [...enemy!.mailbox, {key: "move", params : [paramsMoveLevel(world_level)]}, tickMessage]
                // }));

            const updatedPlayerProjectilesData = allPlayerProjectiles.map(proj =>
                proj.update({
                    ...proj,
                    mailbox: [...proj.mailbox, { key: "move", params: [{ x: 0, y: -1 }] }, tickMessage]
                }));

            const updatedEnemiesProjectilesData = allEnemiesProjectiles.map(proj =>
                proj.update({
                    ...proj,
                    mailbox: [...proj.mailbox, { key: "move", params: [{ x: 0, y: 0.2 }] }, tickMessage]
                }));
            // 4) On collecte les acteurs mis à jour (filtrés null)
            const updatedPlayer = updatedPlayerData.updatedActor;
            const updatedEnemies = updatedEnemiesData.map(e => e!.updatedActor).filter(Boolean) as Actor[];
            const updatedPlayerProjectiles = updatedPlayerProjectilesData.map(p => p.updatedActor).filter(Boolean) as Actor[];
            const updatedEnemiesProjectiles = updatedEnemiesProjectilesData.map(p => p.updatedActor).filter(Boolean) as Actor[];

            // 5) Et on récupère les nouveaux acteurs créés lors de cet update
            // console.log(updatedPlayerData.newActors);

            // Récupérer les nouveaux acteurs créés par l'update()
            const newPendingPlayerProj = [
                ...updatedPlayerData.newActors,
                ...updatedPlayerProjectilesData.flatMap(p => p.newActors)
            ];

            const newPendingEnemiesProj = [
                ...updatedEnemiesData.flatMap(e => e!.newActors),
                ...updatedEnemiesProjectilesData.flatMap(p => p.newActors)
            ];
            // 6) On return un world avec :
            // - nouveaux états des joueurs, ennemis, projectiles
            // - pendingActors remis à ceux créés pendant ce tick (donc spawnera le tick suivant)

            const tickedWorld : World = {
                ...world,
                player: updatedPlayer,
                enemies: updatedEnemies,
                // projectiles: updatedProjectiles,
                playerProj: updatedPlayerProjectiles,
                enemiesProj: updatedEnemiesProjectiles,
                pendingPlayerProj: newPendingPlayerProj,
                pendingEnemiesProj: newPendingEnemiesProj,
                // pendingActors: newPendingActors,
            }; 
            
            return world.detectCollision(tickedWorld);

        },

        GoToNextLevel: (World: World, level: number): World => {
            if(World.level === MaxNumLevel){
                return generate_level(0);
            }
            return generate_level(World.level + 1);
        }

    };
}

function generate_level(level: number): World {
    // let complet_world = createWorld(0);
    // if (level === 0){
        const world = createWorld(level);
        world.player = make_actor({ x: spaceshipX , y: spaceshipY}, ActorEnum.PLAYER);
        const enemyStartX = Math.floor(game_width / 2) - 45; // Center point minus half the total width of enemies
        for (let i = 0; i < 6; ++i) {
            world.enemies.push(make_actor({ x: enemyStartX + 16*i, y: 0 }, ActorEnum.ENEMY));
        }
        for (let j = 0; j < 6; ++j) { 
            world.enemies.push(make_actor({ x: enemyStartX + 16*j, y: 5 }, ActorEnum.ENEMY));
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
    else{
        if(OrientationOfMoves === 0){
            let leftActor = getLeftmostActor(world.enemies);
            if (leftActor!.location.x > Math.floor(spaceshipWidth/2)){
                return {x: -0.25, y : 0.0500};
            }
            else{
                OrientationOfMoves = 1;
                return {x: 0.25, y : 0.0500};
            }
        }
        let rightActor = getrightmostActor(world.enemies);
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
    return position;
}



export {
    World,
    GameState,
    createWorld,
    generate_level,
    gameTick,
    jumpTo,
};
