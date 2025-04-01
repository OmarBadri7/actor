import {Position, makePosition, } from "#src/position.js";
import { Actor, makeEmptyActor} from "#src/actors.js";

type PositionBoard = {
    pos: Position;
    empty: number;
    actor: Actor;
}

type Board= {
    b_position: PositionBoard[];
}


function makeEmptyBoard(Max_x : number, Max_y: number): Board {
    const b_position = Array.from({ length:Max_x * Max_y}, (_, i) => { 
    return {
        pos: makePosition(i % Max_x, Math.floor(i / Max_x)), empty: 0, actor: makeEmptyActor()};
    });
    return {b_position};
}

 //Fonction qui modifiera le board, potentiellement directement mise dans move

// function ModifyActorPosition(b: Board, actor: Actor): Board{
//     const current_index_a = b.b_position.map(x => 
//         IsSameActor(x.actor,actor) 
//         ? {...x, actor: x.actor = makeEmptyActor(), empty: x.empty = 0} : x);

//     const current_index_p = b.b_position.findIndex(x => IsSamePosition(x.pos,actor.location));
//     b.b_position[current_index_p].actor = actor;
    
// }