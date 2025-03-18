import {Position, position_add} from "../src/position.js"
import {Actor, make_actor, sendMessage} from "../src/actors.js"
import {Message} from "../src/message.js"


// // Test function for make_actor
// function test_make_actor() {
//     const initialPosition: Position = { x: 0, y: 0 };
//     const moveDelta: Position = { x: 1, y: 1 };
//
//     const actor = make_actor(initialPosition);
//     console.log("Initial Position:", actor.location);
//
//     const movedActor = actor.actions["move"](actor, moveDelta);
//     console.log("Moved Position:", movedActor.location);
// }
//
// test_make_actor();




describe('Stack test suite', () => {

    test("Raise an error if positions aren't added up", () => {
        const initialPosition: Position = { x: 0, y: 0 };
        let actor = make_actor(initialPosition);
        let m: Message = {key: "move", params: [{x: 1, y: 1}]};
        actor = sendMessage(actor, m);
        const expected: Position = { x: 1, y: 1 };

        console.log(actor.location);
        expect(actor.location).toStrictEqual(expected);
    });


});
