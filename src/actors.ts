import {position} from "#src/position.js"
import {message} from "#src/message.js"


type actor = {
    location: position;                                  // Returns the actor location (x,y)
    send: (m: message) => void;                             // Send a message to an actor
    actions: {
        [key: string]: (a: actor, ...rest: any) => actor;  // The actions that the actor will respond to
    };
    update: (act: actor) => actor;                            // Handles the actor list of messages
    // and returns a new updated actor with an empty mailbox
}

function make_actor(p: position): actor {
    let actor = {
        location: p,
        actions: {},
        send: sendNothing();
        update: something;

    };
    let move = (a:actor, dx: position): actor => make_actor(position_add(a.position, dx));
    actor.actions.move = move;
    return actor;
}
