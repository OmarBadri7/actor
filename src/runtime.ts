import { Actor, make_actor } from "#src/actors.js";
import { Position } from "./position";
import { Message } from "#src/message.js";




type Runtime= {
    world: World;
}

type World = {
    player: Actor;
    enemies: (Actor | null)[];
    //projectiles : Actor[];
    addActor: (world : World, actor: Actor) => World;
    removeActor: (world: World, actor: Actor) => World;
    sendMessageToParticular: (world: World, actor: Actor, message: Message) => World;
    sendMessageToAll: (world: World, message: Message) => World;
    tick: (world: World) => World;
    //queueNewActor : (actor: Actor) => void;
    //logState: (world: World) => void;
}



function createWorld(): World{
    const enemies : (Actor | null)[] = [];
    const player: Actor = make_actor({x: 0, y: 0}, "player");
    return {
        player: player,
        enemies: enemies, 

        addActor: (world: World, actor: Actor): World => {
            return {
                ...world,
                enemies: [...world.enemies, actor]
            };
        },

        removeActor: (world: World, actor: Actor): World => {
            return {
                ...world,
                enemies: world.enemies.filter((el) => el !== actor) // Filtrage sans mutation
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
                )
            };   
        },

        sendMessageToAll: (world: World, message: Message): World => {
            return {
                ...world,
                player: { ...world.player, mailbox: [...world.player.mailbox, message] },
                enemies: world.enemies.map(enemy => 
                    enemy !== null ? { ...enemy, mailbox: [...enemy.mailbox, message] } : null),
            };
        },

        tick: (world: World) : World => {
            console.log("=== Tick ===");

            // Envoyer un message "tick" à chaque acteur avant la mise à jour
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
                .filter(actor => actor !== null) as Actor[]; // Filtrer les acteurs morts

            console.log("=== Fin du Tick ===");

            return {
                ...world,
                player: updatedPlayer,
                enemies: updatedEnemies
            };
        },
        
        // logState: (world: World) => {
        //     console.log("État du monde:");
        //     enemies.forEach(actor => {
        //         console.log(`Actor at (${actor.location.x}, ${actor.location.y}) | Health: ${actor.health}`);
        //     });
        // }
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
