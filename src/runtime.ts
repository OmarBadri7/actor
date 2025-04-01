<<<<<<< HEAD
import { Actor, ActorEnum, make_actor, sendMessageIntoMailbox } from "#src/actors.js";
=======
import { Actor, ActorEnum, make_actor } from "./actors.js";
>>>>>>> refs/remotes/origin/master
import { Position } from "./position";
import { Message } from "./message.js";




type Runtime= {
    world: World;
}

type World = {
    player: Actor;
    enemies: (Actor | null)[];
    projectiles : Actor[];
    pendingActors : Actor[];
    // addActor: (world : World, actor: Actor) => World;
    removeActor: (world: World, actor: Actor) => World;
    sendMessageToParticular: (world: World, actor: Actor, message: Message) => World;
    sendMessageToAll: (world: World, message: Message) => World;
    detectCollision: (world: World) => World;
    update: (world: World, actor: Actor) => Actor;
    tick: (world: World) => World;
    queueNewActor: (world: World, actor: Actor) => World;
    //queueNewActor : (actor: Actor) => void;
}


function createWorld(): World {
    const enemies: (Actor | null)[] = [];
    const projectiles: Actor[] = [];
    const player: Actor = make_actor({ x: 0, y: 0 }, ActorEnum.PLAYER);
    const pendingActors: Actor[] = [];

    return {
        player: player,
        enemies: enemies,
        projectiles: projectiles,
        pendingActors: pendingActors,

        // addActor: (world: World, actor: Actor): World => {
        //     pendingActors.push(actor)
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
        //     return {...world, pendingActors}
        // },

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
                player: { ...world.player, mailbox: [...world.player.mailbox, message] },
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
                ...newWorld.enemies.filter((actor): actor is Actor => actor !== null).map(actor => ({ ...actor }))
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
            return {
                ...newWorld,
                player: updatedActors[0],
                enemies: updatedActors.slice(1),
            };
        },

        queueNewActor: (world: World, actor: Actor): World => {
            return {
                ...world,
                pendingActors: [...world.pendingActors, actor]
            };
        },


        update: (world: World, actor: Actor): Actor => {
            function processMessages(actor: Actor, index: number): Actor{   // besoin d'une fonction interne car index est comme un accumulateur
                if (index >= actor.mailbox.length){
                    return {...actor, lastMessageIndex: actor.mailbox.length - 1};
                }

                const m = actor.mailbox[index];

                if (!(m.key in actor.actions)){
                    return processMessages(actor, index + 1);
                }

                const result = actor.actions[m.key](actor, ...m.params);
                if (result === null) return actor;      // acteur détruit
                return processMessages(result, index + 1);

            }
            return processMessages(actor, actor.lastMessageIndex);
        },

        tick: (world: World) : World => {
            console.log("=== Tick ===");

            const updatedPlayer = world.player.update({
                ...world.player,
                mailbox: [...world.player.mailbox, { key: "tick", params: [] }]
            });

            const updatedEnemies = world.enemies
            .map(actor =>
                 actor !== null
                 ? actor.update({
                         ...actor,
                         mailbox: [...actor.mailbox, { key: "tick", params: [] }]
                         })
                 : null
                )
                .filter(actor => actor !== null) as Actor[];


            // concat projectiles et ceux dans pendingActors puis faire le

            const updatedProjectiles = world.projectiles
            .map(actor =>
                 actor.update({
                     ...actor,
                     mailbox: [...actor.mailbox, { key: "tick", params: [] }]
                     })
                );
            // Ajouter les nouveaux acteurs au bon endroit
            const newEnemies = world.pendingActors.filter(actor => actor.type === ActorEnum.ENEMY);
            const newProjectiles = world.pendingActors.filter(actor => actor.type === ActorEnum.PROJECTILE);
            console.log("=== Fin du Tick ===");
            
            return {
                ...world,
                player: updatedPlayer,
                enemies: [...updatedEnemies, ...newEnemies],
                projectiles: [...updatedProjectiles, ...newProjectiles],
                pendingActors: [] // Réinitialiser la file d'attente
            };
        },

    };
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
    Runtime,
    createWorld,
    //shootProjectiles,
    // tickEnnemies,
};
