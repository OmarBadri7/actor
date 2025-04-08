// @ts-ignore

import { default as t } from 'terminal-kit';

import * as Actors from "../src/actors.js";
import * as Runtime from "../src/runtime.js";
import * as Position from "../src/position.js";
import * as Affichage from "./affichage_v2.js";



// function create_players(): Runtime.World {
// const World = Runtime.createWorld();
// World.player = Actors.make_actor({ x: Affichage.spaceshipX, y: Affichage.spaceshipY}, Actors.ActorEnum.PLAYER);
// return World;
// }

// const middle = Math.floor(Affichage.game_widht/2);
 
// // function create_ennemies(): Runtime.World {
    
// // }

// setInterval(() => {

// },100);



const World : Runtime.World = Runtime.createWorld();
