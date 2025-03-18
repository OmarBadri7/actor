type Message = {
    key : "move" | "collide" | "tick";
    params : any[];
};

export {
    Message
};