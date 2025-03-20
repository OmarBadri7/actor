import { Actor } from "#src/actors.js";




type Runtime= {
    world: World;
}

interface World {
    player: Actor;
    ennemies: Actor[];
}

function tickEnnemies(world: World): World {
    const newWorld: World = {
        player: world.player,
        ennemies: world.ennemies
        .map((el) => el.actions["move"](el, {x: 0, y: -1}))
        .filter((el) => el !== null)
    };    
    return newWorld;
}



export {
    World,
    Runtime,
    tickEnnemies,
};
