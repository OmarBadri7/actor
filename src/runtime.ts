import { Actor, ActorEnum, make_actor } from "#src/actors.js";
import { Position } from "#src/position";
import { Message } from "#src/message.js";
import { spaceshipX, spaceshipY, game_width } from "#src/affichage.js";


type World = {
    level: number;
    player: Actor;
    enemies: (Actor | null)[];
    projectiles : Actor[];
    pendingActors : Actor[];
    addActor: (world : World, actor: Actor) => World;
    removeActor: (world: World, actor: Actor) => World;
    sendMessageToParticular: (world: World, actor: Actor, message: Message) => World;
    sendMessageToAll: (world: World, message: Message) => World;
    detectCollision: (world: World) => World;
    updateActor: (world: World, actor: Actor) => { updatedActor: Actor | null, newActors: Actor[] };
    tick: (world: World) => World;
    GoToNextLevel: (world: World, level: number) => World;
}


function createWorld(world_level: number): World {
    const level = world_level;
    const enemies: (Actor | null)[] = [];
    const projectiles: Actor[] = [];
    const player: Actor = make_actor({ x: 0, y: 0 }, ActorEnum.PLAYER);
    const pendingActors: Actor[] = [];

    return {
        level: level,
        player: player,
        enemies: enemies,
        projectiles: projectiles,
        pendingActors: pendingActors,

        addActor: (world: World, actor: Actor): World => {
            if (actor.type === ActorEnum.ENEMY) {
                return {
                    ...world,
                    enemies: [...world.enemies, actor]
                };
            } else if (actor.type === ActorEnum.PROJECTILE) {
                return {
                    ...world,
                    projectiles: [...world.projectiles, actor]
                };
            }
            return world; // Si l'acteur n'est ni un ennemi ni un projectile, ne rien faire
        },

        removeActor: (world: World, actor: Actor): World => {
            return {
                ...world,
                enemies: world.enemies.filter((el) => el !== actor),
                projectiles: world.projectiles.filter((el) => el !== actor)
            };
        },

        sendMessageToParticular: (world: World, target: Actor, message: Message): World => {
            return {
                ...world,

                player: target === world.player
                        ? { ...world.player, mailbox: [...world.player.mailbox, message] }
                        : world.player,
                enemies: world.enemies.map(actor => 
                                            actor !== null && actor === target
                                            ? { ...actor, mailbox: [...actor.mailbox, message] }
                                            : actor
                                            ),
                projectiles: world.projectiles.map(actor =>
                                                    actor === target
                                                    ? { ...actor, mailbox: [...actor.mailbox, message] }
                                                    : actor
                                                    )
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
                projectiles: world.projectiles.map(projectile =>
                                                    ({ ...projectile, mailbox: [...projectile.mailbox, message] })
                                                  )
            };
        },

        detectCollision: (world: World): World => {
            const newWorld : World = {...world};
            // Récupérer tous les acteurs (sans null)
            const allActors: Actor[] = [
                { ...newWorld.player }, 
                ...newWorld.enemies.filter((actor): actor is Actor => actor !== null).map(actor => ({ ...actor })),
                ...newWorld.projectiles.filter((actor): actor is Actor => actor !== null).map(actor => ({ ...actor }))
            ];
            const positionMap = new Map<string, Actor[]>();
            allActors.forEach((actor) => {
                const key: string = `${actor.location.x},${actor.location.y}`;
                if(!positionMap.has(key)){
                    positionMap.set(key, []);
                }
                positionMap.get(key)?.push(actor);
            });
            // Envoyer les messages de collision
            const collisionMessage: Message = { key: "collide", params: [] };
            const updatedActors = allActors.map(actor => {
                const actorsAtPosition = positionMap.get(`${actor.location.x},${actor.location.y}`);
                if (actorsAtPosition && actorsAtPosition.length > 1) {
                    return { ...actor, mailbox: [...actor.mailbox, collisionMessage] };
                }
                return actor;
            });
            // Reconstituer le world à partir des acteurs mis à jour
            const player = updatedActors.find(a => a.type === ActorEnum.PLAYER)!;
            const enemies = updatedActors.filter(a => a.type === ActorEnum.ENEMY);
            const projectiles = updatedActors.filter(a => a.type === ActorEnum.PROJECTILE);

            return {
                ...newWorld,
                player,
                enemies,
                projectiles
            };
        },


        updateActor: (world: World, actor: Actor): { updatedActor: Actor | null, newActors: Actor[] } => {
            return actor.update(actor);
        },

        tick: (world: World): World => {
            const tickMessage: Message = { key: "tick", params: [] };

            // 1) D’abord on intègre les pendingActors de l’ancien tick aux listes appropriées :
            const newEnemiesFromPending = world.pendingActors.filter(a => a.type === ActorEnum.ENEMY);
            const newProjectilesFromPending = world.pendingActors.filter(a => a.type === ActorEnum.PROJECTILE);

            const allEnemies = [...world.enemies.filter(e => e !== null), ...newEnemiesFromPending];
            const allProjectiles = [...world.projectiles, ...newProjectilesFromPending];

            // // 2) Ensuite on vide pendingActors car on les a déplacés
            // const pendingActorsCleared: Actor[] = [];

            // ************************************** UPDATE TOUS LES ACTEURS ******************************************
            // 3) Puis on applique l’update() sur tous les acteurs avec le message tick (et eventuels moves)
            const updatedPlayerData = world.player!.update({
                ...world.player!,
                mailbox: [...(world.player.mailbox ?? []), tickMessage]
            });

            const updatedEnemiesData = allEnemies.map(enemy =>
                enemy.update({
                    ...enemy,
                    mailbox: [...enemy!.mailbox, {key: "move", params : [paramsMoveLevel(world_level)]}, tickMessage]
                }));

            const updatedProjectilesData = allProjectiles.map(proj =>
                proj.update({
                    ...proj,
                    mailbox: [...proj.mailbox, { key: "move", params: [{ x: 0, y: -1 }] }, tickMessage]
                }));

            // 4) On collecte les acteurs mis à jour (filtrés null)
            const updatedPlayer = updatedPlayerData.updatedActor;
            const updatedEnemies = updatedEnemiesData.map(e => e.updatedActor).filter(Boolean) as Actor[];
            const updatedProjectiles = updatedProjectilesData.map(p => p.updatedActor).filter(Boolean) as Actor[];

            // 5) Et on récupère les nouveaux acteurs créés lors de cet update
            // console.log(updatedPlayerData.newActors);

            // Récupérer les nouveaux acteurs créés par l'update()
            const newPendingActors = [
                ...updatedPlayerData.newActors,
                ...updatedEnemiesData.flatMap(e => e.newActors),
                ...updatedProjectilesData.flatMap(p => p.newActors)
            ];

            // 6) On return un world avec :
            // - nouveaux états des joueurs, ennemis, projectiles
            // - pendingActors remis à ceux créés pendant ce tick (donc spawnera le tick suivant)

            const tickedWorld : World = {
                ...world,
                player: updatedPlayer ?? world.player,
                enemies: updatedEnemies,
                projectiles: updatedProjectiles,
                pendingActors: newPendingActors,
            } 

            return world.detectCollision(tickedWorld);
        },

        GoToNextLevel: (World: World, level: number): World => {
            return generate_level(World.level + 1);
        }

    };
}

function generate_level(level: number): World {
    let complet_world = createWorld(0);
    if (level === 0){
        let world = createWorld(0);
        world.player = make_actor({ x: spaceshipX , y: spaceshipY}, ActorEnum.PLAYER);
        const enemyStartX = Math.floor(game_width / 2) - 45; // Center point minus half the total width of enemies
    for (let i = 0; i < 10; ++i) {
        world.enemies.push(make_actor({ x: enemyStartX + 10*i, y: 0 }, ActorEnum.ENEMY));
    }
    for (let j = 0; j < 10; ++j) { 
        world.enemies.push(make_actor({ x: enemyStartX + 10*j, y: 5 }, ActorEnum.ENEMY));
    }
    complet_world = {...world};
    }
    return complet_world;
}

function paramsMoveLevel(level: number): Position{
    let position = {x: 0, y : 0.25};
    if(level === 0){
        return position;
    }
    return position;
}

/* 
    les tirs se feront forcémment en vertical
*/
// function shootProjectiles(world: World, actor: Actor): void {
//     const newLocation: Position = { x: actor.location.x, y: actor.location.y + 1 };
//     const projectile = make_actor(newLocation);
//     world.queueNewActor(projectile);
// }





// function tickEnnemies(world: World): World {
//     const newWorld: World = {
//         ...world, 
//         ennemies: world.ennemies
//         .map((el) => el.actions["move"](el, {x: 0, y: -1}))
//         .filter((el) => el !== null)
//     };    
//     return newWorld;
// }




export {
    World,
    createWorld,
    generate_level
    //shootProjectiles,
    // tickEnnemies,
};
