import { Actor,make_actor } from "#src/actors.js"
import { Message } from "#src/message.js"


type Runtime= {
    w: World;
}




interface World {
    player: Actor;
    ennemies: Actor[];
}






export {
    World,
}