import {Position, position_add} from "#src/position.js";
import {Message} from "#src/message.js";


type Actor = {
    health: number;
    location: Position;                                  // Returns the actor location (x,y)
    send: (a: Actor, m: Message) => void;                            // Send a message to an actor
    mailbox: Message[];                                   // The list of messages that the actor has received
    lastMessageIndex: number;                            // index du message dernier message lu 
    actions: {
        [key: string]: (a: Actor, ...rest: any) => Actor | null;  // The actions that the actor will respond to
    };
    update:(actor : Actor) => Actor;                            // Handles the actor list of messages
    // and returns a new updated actor with an empty mailbox
}


function make_actor(p: Position): Actor {
    const mailbox: Message[] = [];
    const health = 100;
    const lastMessageIndex = 0;

    // function send(m: Message) {
    //     mailbox.push(m);
    // }

    function send(target: Actor, m: Message) {
        target.mailbox.push(m);  // ajoute le message à la mailbox du destinataire
    }

    function update(actor: Actor): Actor {
        let newActor = { ...actor };

        for (let i = newActor.lastMessageIndex; i < newActor.mailbox.length; i++) {
            const m = newActor.mailbox[i];  // lire le message sans l'enlever
            if (m.key in newActor.actions) {
                const result = newActor.actions[m.key](newActor, ...m.params);
                if (result === null) return newActor;  // acteur détruit
                newActor = result;
            }
        }

        return { ...newActor, lastMessageIndex: newActor.mailbox.length-1 };
    }


    const move = (a: Actor, dx: Position): Actor => {
        return { ...a, location: position_add(a.location, dx) };
    };

    const collide = (a: Actor): Actor => {
        console.log("Collision detected! The actor is damaged : -25 health.");
        a.health -= 25;
        console.log(`Current health player: ${a.health}`);
        return a; 
    };

    const tick = (a: Actor): Actor | null => {
        if (a.health <= 0) {
            console.log("Actor is dead!");
            return null; // acteur détruit
        }
        return a;
    };



    const actor: Actor = {
        health,
        location: p,
        mailbox,
        lastMessageIndex,
        send,
        actions: { "move" : move, "collide" : collide, "tick": tick },
        update
    };

    return actor;
}






//Fonction qui update indépendemment du tick
// Vu qu'on va l'utiliser que pour le message move, autant l'appeler move ?
// function sendMessage(actor: Actor, m: Message): Actor {
//     actor.send(m);
//     return actor.update(actor);
// }


// function sendMessageIntoMailbox(actor: Actor, m: Message): Actor {
//     actor.send(m);
//     return actor;
// }
function sendMessageIntoMailbox(sender: Actor, receiver: Actor, m: Message): Actor {
    sender.send(receiver, m);
    return receiver;
}

function tickAndUpdateOnlyOneActor(actor: Actor): Actor {
    const tickMessage: Message = { key: "tick", params: [] };
    actor.send(actor, tickMessage);
    return actor.update(actor);
}


export {Actor, make_actor, sendMessageIntoMailbox, tickAndUpdateOnlyOneActor};

