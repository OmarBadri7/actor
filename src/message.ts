type message = {
    key : "move" | "collide" | "tick";
    params : any[];
};

export {
    message
};