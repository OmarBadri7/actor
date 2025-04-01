type Message = {
    key : "move" | "collide" | "tick" | "shoot";
    params : any[];
};

export {
    Message
};
