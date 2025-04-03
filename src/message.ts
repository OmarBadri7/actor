type Message = {
    key : "move" | "collide" | "tick" | "shoot" | "spawn";
    params : any[];
};

export {
    Message
};
