import { Position} from "../src/position.js";
import { ActorEnum, make_actor} from "../src/actors.js";
import { Message } from "../src/message.js";
import { Actor } from "#src/actors.js";



describe('Stack test suite', () => {
    test("first test", () => {
        const player = make_actor({ x: 1, y: 1 }, ActorEnum.PLAYER);
    
        expect(player.type).toStrictEqual(ActorEnum.PLAYER);
        expect(player.health).toStrictEqual(100);
        expect(player.location).toStrictEqual({ x: 1, y: 1 });
        expect(player.mailbox).toStrictEqual([]);
        expect(player.score).toStrictEqual(0);
    
        // console.log("Mailbox après update:", updateResult.updatedActor?.mailbox);
        // console.log("New actors après update:", updateResult.newActors);
    
    });
    

    test("Raises an error if positions aren't added up V1", () => {
        const initialPosition: Position = { x: 0, y: 0 };
        const actor : Actor = make_actor(initialPosition, ActorEnum.PLAYER);
        const m: Message = {key: "move", params: [{x: 1, y: 1}]};
        const actorNew: Actor = {...actor, mailbox: [...actor.mailbox, m]};
        const actorMoved= actorNew.update(actorNew);
        const expected1: Position = { x: 1, y: 1 };
        expect(actorMoved.updatedActor?.location).toStrictEqual(expected1);
    });

    test("spawn message should generate a new pending actor", () => {
        const player = make_actor({ x: 1, y: 1 }, ActorEnum.PLAYER);
    
        const playerShoot = player.actions['shoot'](player); // doit rajouter le message "spawn"
    
        // console.log("Mailbox juste après shoot:", playerShoot!.mailbox);
        expect(playerShoot?.mailbox[0].key).toStrictEqual("spawn");
        // appeler update
        const updateResult = playerShoot!.update(playerShoot!);
        expect(updateResult.newActors[0].location).toStrictEqual({ x: 3, y: 0 });
        // console.log("Mailbox après update:", updateResult.updatedActor?.mailbox);
        // console.log("New actors après update:", updateResult.newActors);
    
    });


    test("Raises an error if anything else than a message is updated before a tick message", () => {
        const initialPosition: Position = { x: 0, y: 0 };
        const initialPosition2: Position = { x: 1, y: 1 };
        const actor = make_actor(initialPosition, ActorEnum.PLAYER);
        const actor2 = make_actor(initialPosition2, ActorEnum.ENEMY);
        expect(actor.mailbox.length).toStrictEqual(0);
        expect(actor2.mailbox.length).toStrictEqual(0);
        expect(actor2.health).toStrictEqual(25);

        // ======= 1er message =======
        let m: Message = {key: "move", params: [{x: 1, y: 1}]};
        actor.send(actor, m);

        let expected_pos: Position = { x: 0, y: 0 };
        expect(actor.location).toStrictEqual(expected_pos);
        let expected_message: Message[] = [m];
        expect(actor.mailbox).toStrictEqual(expected_message); //ajout message dans boite mail

        // ======= 2eme message =======
        m = {key: "collide", params: []};
        actor.send(actor, m);
        actor2.send(actor2, m);

        expect(actor.location).toStrictEqual(expected_pos);
        expected_message = [...expected_message, m];
        expect(actor.mailbox).toStrictEqual(expected_message);//ajout second message dans boite mail
        expect(actor.health).toStrictEqual(100);

        // ======= 3eme message =======
        const newActor = actor.update(actor);
        const newActor2 = actor2.update(actor2);
        expected_pos = { x: 1, y: 1 };
        expect(newActor.updatedActor?.location).toStrictEqual(expected_pos);
        expect(newActor.updatedActor?.health).toStrictEqual(100-25);
        expect(newActor2.updatedActor?.health).toStrictEqual(25-25);
        // console.log(actor.mailbox);
        // expected_message = [...expected_message, {key: "tick", params: []}];
        // expect(actor.mailbox).toStrictEqual(expected_message);
    });

});

