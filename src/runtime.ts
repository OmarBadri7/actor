import { Actor, make_actor } from "#src/actors.js";
import { Position } from "./position";




type Runtime= {
    world: World;
}

interface World {
    player: Actor;
    ennemies: Actor[];
    projectiles: Actor[];
}

function tickEnnemies(world: World): World {
    const newWorld: World = {
        player: world.player,
        ennemies: world.ennemies
        .map((el) => el.actions["move"](el, {x: 0, y: -1}))
        .filter((el) => el !== null),
        projectiles: world.projectiles,
    };    
    return newWorld;
}

/* 
    les tirs se feront forcémment verticallement
Dans un 1er temps, il vont de bas en haut (c'est le player)

*/
function shootProjectiles(actor: Actor){
    const newLocation: Position = {x: actor.location.x, y: actor.location.y + 1};
    return make_actor(newLocation);
}



export {
    World,
    Runtime,
    tickEnnemies,
};
