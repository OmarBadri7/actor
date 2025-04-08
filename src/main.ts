// @ts-ignore

import { default as t } from 'terminal-kit';

import * as Actors from "../src/actors.js";
import * as Runtime from "../src/runtime.js";
import * as Message from "../src/message.js"
import * as Position from "../src/position.js";



let World : Runtime.World = Runtime.createWorld();
World.player = Actors.make_actor({x: 0, y: 0}, Actors.ActorEnum.PLAYER);
const enemies = Array.from({ length: 20 }, (_, i) => Actors.make_actor({ x: i, y: 5 }, Actors.ActorEnum.ENEMY));
enemies.forEach(enemy => {
    World = World.addActor(World, enemy);
});


// Boucle de jeu simple
let tickCount = 0;
const maxTicks = 10; // nombre de ticks à faire tourner

while (tickCount < maxTicks) {
    console.log(`\n=== Tick ${tickCount} ===\n`);

    // Exemple : tous les ennemis bougent vers le bas (y - 1)
    World.enemies.forEach(enemy => {
        if (enemy) {
            const moveMessage: Message.Message = { key: "move", params: [{ x: 0, y: -1 }] };
            World = World.sendMessageToParticular(World, enemy, moveMessage);
        }
    });

    // Exemple : le joueur tire à chaque tick
    const shootMessage: Message.Message = { key: "shoot", params: [] };
    World = World.sendMessageToParticular(World, World.player, shootMessage);

    // Détecter les collisions
    World = World.detectCollision(World);

    // Mettre à jour tous les acteurs
    World = World.tick(World);

    // --- Affichage de l'état du monde ---
    console.log(`👤 Joueur : (${World.player.location.x}, ${World.player.location.y}) | HP: ${World.player.health}`);

    console.log(`\n👾 Ennemis :`);
    World.enemies.forEach((enemy, i) => {
        if (enemy) {
            console.log(`  #${i} ➤ (${enemy.location.x}, ${enemy.location.y}) | HP: ${enemy.health}`);
        }
    });

    console.log(`\n💥 Projectiles :`);
    World.projectiles.forEach((proj, i) => {
        console.log(`  •#${i} ➤ (${proj.location.x}, ${proj.location.y})`);
    });

    console.log("\n====================\n");

    tickCount++;
}