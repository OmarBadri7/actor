import { Actor, sendMessage, addMessage } from "#src/actors.js"
import { Message } from "#src/message.js"




type Runtime= {
    world: World;
}

interface World {
    player: Actor;
    ennemies: Actor[];
}

function tickActors(world: World, message: Message, destination: string): World {
    if(destination === 'player'){
        addMessage(world.player, message);
        // world.player.send
        // world.player.update();
    }else{
        world.ennemies.map((el) => addMessage(el, message));
    }
}



export {
    World,
}