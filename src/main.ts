// @ts-ignore

import { default as t } from 'terminal-kit';

import * as Actors from "../src/actors.js";
import * as R from "../src/runtime.js";
import * as Position from "../src/position.js";
import * as Affichage from "./affichage_v2.js";


let world: R.World = R.createWorld();

world.enemies = Array.from({ length: 20 }, (_, index) => 
                            Actors.make_actor({ x: index, y: 20 }, Actors.ActorEnum.ENEMY)
                            );




setInterval(() => {
    world.enemies.forEach((enemy, index) => {
        console.log(`Enemy ${index + 1}:`, enemy);
    });
    world = world.tick(world); // très important : passer `world` en argument
}, 1000);

