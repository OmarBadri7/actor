import {Position} from "#src/position.js";
import { Actor } from "#src/actors.js";

type PositionBoard= {
    pos: Position;
    empty: number;
    actor: Actor;
}

type board= {
    b_position: PositionBoard[];
}
