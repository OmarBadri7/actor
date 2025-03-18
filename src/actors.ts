import {Position, position_add} from "#src/position.js"
import {Message} from "#src/message.js"


type Actor = {
    location: Position;                                  // Returns the actor location (x,y)
    send: (m: Message) => void;                            // Send a message to an actor
    mailbox: Message[];                                   // The list of messages that the actor has received
    actions: {
        [key: string]: (a: Actor, ...rest: any) => Actor;  // The actions that the actor will respond to
    };
    update: (act: Actor) => Actor;                            // Handles the actor list of messages
    // and returns a new updated actor with an empty mailbox
}


//create an actor at a given position
function make_actor(p: Position): Actor {
    let mailbox: Message[] = [];
    function send(m: Message) {
        mailbox.push(m);
    }
    function update(): Actor {
        let newActor = { ...actor };
        while (mailbox.length > 0) {
            const m = mailbox.shift()!;//récupère le message le plus ancien
            if (m.key in newActor.actions) {
                newActor = newActor.actions[m.key](newActor, ...m.params);
            }
        }
        return { ...newActor, mailbox: [] };//retourne l'acteur mis à jour
    }
    const move = (a: Actor, dx: Position): Actor => {
        return { ...a, location: position_add(a.location, dx) };
    };
    const actor: Actor = {
        location: p,
        mailbox,
        send,
        actions: { move },
        update
    };

    return actor;
}

function sendMessage(actor: Actor, m: Message): Actor
{
    actor.send(m);
    return actor;
}

<<<<<<< HEAD
export {Actor, make_actor, sendMessage};
=======


function addMessage(actor: Actor, message: Message): Actor{
   return {
    location : actor.location,
    send: actor.send,
    mailbox: [...actor.mailbox, message],
    actions: {...actor.actions},
    update: actor.update
   } 
}


export {Actor, make_actor, sendMessage, addMessage};
>>>>>>> refs/remotes/origin/master
