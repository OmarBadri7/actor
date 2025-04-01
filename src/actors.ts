import {Position, position_add} from "#src/position.js";
import {Message} from "#src/message.js";
import {World} from "#src/runtime.js"

// asia.auville@inria.fr


type Actor = {
    type: ActorEnum;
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

enum ActorEnum {
    PLAYER,
    ENEMY,
    PROJECTILE,
    EMPTY,
}


function makeEmptyActor(): Actor{
    return {
        type: ActorEnum.EMPTY,
        health: 0,
        location: {x: 0, y: 0}, // Position de base
        send: (_a, _m) => {},
        mailbox: [],
        lastMessageIndex: -1, // ou 0 si tu veux dire "aucun message lu"
        actions: {},
        update: (actor) => ({ ...actor, mailbox: [] }) // retourne l'acteur sans messages
      };
}


function make_actor(p: Position, type: ActorEnum, addActor: (world: World, actor: Actor) => World): Actor {

    const mailbox: Message[] = [];
    const health = (p.y === 0) ? 100: 25;   // si joueur alors health === 100 si ennemi alors health === 25
    const lastMessageIndex = 0;

    function send(target: Actor, m: Message) {
        target.mailbox.push(m);  // ajoute le message à la mailbox du destinataire
    }

    function update(actor: Actor): Actor{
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

    const create = (a: Actor): Actor => {
        return {
            ...a,
            mailbox: [...a.mailbox, { key: "create", params: [a] }]
        };
    }

    const shoot = (a: Actor, world: World): Actor => {
        const newActor = make_actor({ x: a.location.x, y: a.location.y + 1 }, ActorEnum.PROJECTILE, addActor);
        return newActor;
    };



    const actor: Actor = {
        health,
        location: p,
        mailbox,
        lastMessageIndex,
        send,
        actions: { "move" : move, "collide" : collide, "tick": tick, "shoot": shoot },
        update,
        type,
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


export {Actor,ActorEnum, make_actor, sendMessageIntoMailbox, tickAndUpdateOnlyOneActor, makeEmptyActor};

