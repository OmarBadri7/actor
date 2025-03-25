import { Actor, make_actor } from "#src/actors.js";
import { Position } from "./position";
import { Message } from "#src/message.js";




type Runtime= {
    world: World;
}

type World = {
    // player: Actor;
    // ennemies: Actor[];
    actors : Actor[];
    addActor: (actor: Actor) => void;
    removeActor: (actor: Actor) => void;
    sendMessageToParticular: (actor: Actor, message: Message) => void;
    sendMessageToAll: (message: Message) => void;
    tick: () => void;
    logState: () => void;
}



function createWorld(): World{
    let actors : Actor[] = [];
    return {
        actors, 

        addActor: (actor: Actor) => {
            actors.push(actor);
        },

        removeActor: (actor: Actor) => {
            actors = actors.filter((el) => el !== actor);
        },

        sendMessageToParticular: (target: Actor, message: Message) => {
            target.mailbox.push(message);
        },

        sendMessageToAll: (message: Message) => {
            actors.forEach((actor : Actor) => actor.mailbox.push(message));
        },

        tick: () => {
            console.log("=== Tick ===");
            actors.forEach((actor) => actor.mailbox.push({ key: "tick", params: []}));
            actors = actors
                .map((actor) => actor.update(actor))
                .filter((actor) => actor.health > 0);
            console.log("=== Fin du Tick ===");
        },

        logState: () => {
            console.log("État du monde:");
            actors.forEach(actor => {
                console.log(`Actor at (${actor.location.x}, ${actor.location.y}) | Health: ${actor.health}`);
            });
        }
    };
}

/* 
    les tirs se feront forcémment verticallement
Dans un 1er temps, il vont de bas en haut (c'est le player)

*/
function shootProjectiles(actor: Actor){
    const newLocation: Position = {x: actor.location.x, y: actor.location.y + 1};
    return make_actor(newLocation);
}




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
    // tickEnnemies,
};
