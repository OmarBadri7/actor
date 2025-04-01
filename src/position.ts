type Position= {
    x: number;
    y: number;
}

function makePosition(x: number,y: number): Position {
    return {x,y};
}

//add two positions together
function position_add(a: Position, b: Position): Position {
    return {x: a.x + b.x, y: a.y + b.y};
}

function IsSamePosition(p1: Position, p2: Position){
    if (p1.x === p2.x && p1.y === p2.y){
        return 1;
    }
    return 0;
}

export {Position, position_add, makePosition}; 
