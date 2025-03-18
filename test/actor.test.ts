import {Position, position_add} from "../src/position.js";
import {Actor, make_actor, sendMessage} from "../src/actors.js";
import {Message} from "../src/message.js";


describe('Stack test suite', () => {

    test("Raises an error if positions aren't added up", () => {
        const initialPosition: Position = { x: 0, y: 0 };
        let actor = make_actor(initialPosition);
        const m: Message = {key: "move", params: [{x: 1, y: 1}]};
        actor = sendMessage(actor, m);
        const expected: Position = { x: 1, y: 1 };

        console.log(actor.location);
        expect(actor.location).toStrictEqual(expected);
    });


});
