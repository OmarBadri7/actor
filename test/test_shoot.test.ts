import { createWorld } from "#src/runtime.js";
import { Actor, ActorEnum, make_actor } from "#src/actors.js";
import { Message } from "#src/message.js";




describe("World actions", () => {
    it("should handle spawn message and add actor to pendingActors", () => {
        const actor: Actor= make_actor({ x: 0, y: 0 }, ActorEnum.PLAYER);

        // Créer un acteur projectile (ou ennemi)
        const newActor: Actor = make_actor({ x: 5, y: 5 }, ActorEnum.PROJECTILE);

        // Créer un message spawn avec l’acteur en paramètre
        const spawnMessage: Message = {
            key: "spawn",
            params: [newActor]
        };

        // Envoyer le message à tous (ou à un acteur en particulier selon ton design)
        const messagedActor: Actor = {...actor, mailbox : [...actor.mailbox, spawnMessage]};
        
        const updatedActor= messagedActor.update(messagedActor);

        expect(updatedActor.newActors[0]).toStrictEqual(newActor); // ou toEqual(newActor) selon le cas
    });
});

