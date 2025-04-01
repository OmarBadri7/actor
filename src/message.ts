type Message = {
    key : "move" | "collide" | "tick" | "create";
    params : any[];
};

export {
    Message
};
