import { Position} from "../src/position.js";
import { ActorEnum, make_actor, sendMessageIntoMailbox} from "../src/actors.js";
import { Message } from "../src/message.js";



describe('Stack test suite', () => {
    //
    // test("first test", () => {
    //     const player = make_actor({ x: 1, y: 1 }, ActorEnum.PLAYER);
    //
    //     const playerShoot = player.actions['shoot'](player); // doit rajouter le message "spawn"
    //
    //     console.log("Mailbox juste après shoot:", playerShoot!.mailbox);
    //
    //     // appeler update
    //     const updateResult = playerShoot!.update(playerShoot!);
    //
    //     console.log("Mailbox après update:", updateResult.updatedActor?.mailbox);
    //     console.log("New actors après update:", updateResult.newActors);
    //
    // });

    // test("Raises an error if positions aren't added up V1", () => {
    //     const initialPosition: Position = { x: 0, y: 0 };
    //     let actor = make_actor(initialPosition, ActorEnum.PLAYER);
    //     const m: Message = {key: "move", params: [{x: 1, y: 1}]};
    //     actor = sendMessageIntoMailbox(actor, actor, m);
    //     const expected1: Position = { x: 0, y: 0 };
    //     expect(actor.location).toStrictEqual(expected1);

    //     // console.log(actor.mailbox[0].params);
    //     actor = tickAndUpdateOnlyOneActor(actor);
    //     const expected2: Position = { x: 1, y: 1 };
    //     expect(actor.location).toStrictEqual(expected2);
    // });


    // test("Raises an error if anything else than a message is updated before a tick message", () => {
    //     const initialPosition: Position = { x: 0, y: 0 };
    //     const initialPosition2: Position = { x: 1, y: 1 };
    //     let actor = make_actor(initialPosition, ActorEnum.PLAYER);
    //     let actor2 = make_actor(initialPosition2, ActorEnum.ENEMY);
    //     expect(actor.mailbox.length).toStrictEqual(0);
    //     expect(actor2.mailbox.length).toStrictEqual(0);
    //     expect(actor2.health).toStrictEqual(25);

    //     // ======= 1er message =======
    //     let m: Message = {key: "move", params: [{x: 1, y: 1}]};
    //     actor = sendMessageIntoMailbox(actor, actor, m);

    //     let expected_pos: Position = { x: 0, y: 0 };
    //     expect(actor.location).toStrictEqual(expected_pos);
    //     let expected_message: Message[] = [m];
    //     expect(actor.mailbox).toStrictEqual(expected_message); //ajout message dans boite mail
    //     expect(actor.lastMessageIndex).toStrictEqual(0); 

    //     // ======= 2eme message =======
    //     m = {key: "collide", params: []};
    //     actor = sendMessageIntoMailbox(actor2, actor, m);
    //     actor2 = sendMessageIntoMailbox(actor, actor2, m);

    //     expect(actor.location).toStrictEqual(expected_pos);
    //     expected_message = [...expected_message, m];
    //     expect(actor.mailbox).toStrictEqual(expected_message);//ajout second message dans boite mail
    //     expect(actor.lastMessageIndex).toStrictEqual(0); // normal car toujours pas updater
    //     expect(actor.health).toStrictEqual(100);

    //     // ======= 3eme message =======
    //     actor = tickAndUpdateOnlyOneActor(actor);
    //     actor2 = tickAndUpdateOnlyOneActor(actor2);

    //     expected_pos = { x: 1, y: 1 };
    //     expect(actor.location).toStrictEqual(expected_pos);
    //     expect(actor.health).toStrictEqual(100-25);
    //     expect(actor2.health).toStrictEqual(25-25);
    //     console.log(actor.mailbox);
    //     expect(actor.lastMessageIndex).toStrictEqual(2);
    //     expected_message = [...expected_message, {key: "tick", params: []}];
    //     expect(actor.mailbox).toStrictEqual(expected_message);
    // });

});

