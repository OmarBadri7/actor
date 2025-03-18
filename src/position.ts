type Position= {
    x: number;
    y: number;
}


//add two positions together
function position_add(a: Position, b: Position): Position {
    return {x: a.x + b.x, y: a.y + b.y};
}

export {Position, position_add}; 