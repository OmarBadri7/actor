import { Actor, ActorEnum, make_actor } from "../src/actors.js";
import { Position} from "../src/position.js";
import { Message } from "../src/message.js";
import { World, createWorld } from "../src/runtime.js";


describe('World Tests', () => {
    let world: World;
    // console.log("Terminal Width:", t.terminal.width);
    // console.log("Terminal Height:", t.terminal.height);

    // beforeEach(() => {
    //     world = createWorld(0);
    // });

    // test('addActor should add enemy or projectile', () => {
    //     const enemy = make_actor({ x: 1, y: 1 }, ActorEnum.ENEMY);
    //     const projectile = make_actor({ x: 2, y: 2 }, ActorEnum.PROJECTILE);

    //     world = world.addActor(world, enemy);
    //     world = world.addActor(world, projectile);

    //     expect(world.enemies).toContain(enemy);
    //     expect(world.projectiles).toContain(projectile);
    //     console.log("addActor ok");
    // });

    // test('removeActor should remove actors correctly', () => {
    //     const enemy = make_actor({ x: 1, y: 1 }, ActorEnum.ENEMY);
    //     world = world.addActor(world, enemy);

    //     world = world.removeActor(world, enemy);

    //     expect(world.enemies).not.toContain(enemy);
    //     console.log("removeActor ok");
    // });

    // test('sendMessageToParticular should deliver message to correct actor', () => {
    //     const message: Message = { key: "move", params: [{x: 1, y: 2}] };
    //     const enemy = make_actor({ x: 1, y: 1 }, ActorEnum.ENEMY);
    //     world = world.addActor(world, enemy);

    //     world = world.sendMessageToParticular(world, enemy, message);

    //     expect(world.enemies[0]?.mailbox).toContainEqual(message);
    //     console.log("sendMessageToParticular ok");
    // });

    // test('sendMessageToAll should deliver message to all', () => {
    //     const message: Message = { key: "tick", params: [] };
    //     const enemy = make_actor({ x: 1, y: 1 }, ActorEnum.ENEMY);
    //     const player = make_actor({ x: 2, y: 2 }, ActorEnum.PLAYER);

    //     world = world.addActor(world, enemy);
    //     world = world.addActor(world, player);

    //     world = world.sendMessageToAll(world, message);

    //     expect(world.player!.mailbox).toContainEqual(message);
    //     expect(world.enemies[0]?.mailbox).toContainEqual(message);
    //     console.log("sendMessageToAll ok");
    // });

    // test('detectCollision should add "collide" message on overlapping actors', () => {
    //     const enemy1 = make_actor({ x: 1, y: 1 }, ActorEnum.ENEMY);
    //     const enemy2 = make_actor({ x: 1, y: 1 }, ActorEnum.ENEMY);

    //     world = world.addActor(world, enemy1);
    //     world = world.addActor(world, enemy2);

    //     world = world.detectCollision(world);

    //     const collisionMsg = { key: "collide", params: [] };

    //     expect(world.enemies[0]?.mailbox).toContainEqual(collisionMsg);
    //     expect(world.enemies[1]?.mailbox).toContainEqual(collisionMsg);
    //     console.log("detectCollision ok");
    // });

    // test('tick should call update and clear mailbox', () => {

    //     const enemy1 = make_actor({ x: 1, y: 1 }, ActorEnum.ENEMY);
    //     const enemy2 = make_actor({ x: 1, y: 1 }, ActorEnum.ENEMY);

    //     world = world.addActor(world, enemy1);
    //     world = world.addActor(world, enemy2);

    //     const message: Message = { key: "tick", params: [] };
    //     const message0: Message = { key: "move", params: [{x: 1, y: 0}] };
    //     const message1: Message = { key: "move", params: [{x: 1, y: 0}] };
    //     const message2: Message = { key: "collide", params: []};
    //     world = world.sendMessageToParticular(world, world.player, message0);
    //     world = world.sendMessageToParticular(world, world.player, message1);
    //     world = world.sendMessageToParticular(world, world.player, message2);

    //     world = world.sendMessageToParticular(world, world.enemies[0]!, message1);
    //     world = world.sendMessageToParticular(world, world.enemies[1]!, message1);
    //     world = world.sendMessageToParticular(world, world.enemies[1]!, message2);


    //     expect(world.enemies[0]?.mailbox).toContainEqual(message1);
    //     expect(world.enemies[1]?.mailbox).toContainEqual(message1);
    //     expect(world.enemies[1]?.mailbox).toContainEqual(message2);

    //     expect(world.player!.health).toBe(100);

    //     world = world.tick(world);


    //     expect(world.player!.health).toBe(75);
    //     expect(world.enemies[1]!).toBe(undefined);
    //     expect(world.enemies[0]?.mailbox.length).toEqual(0);
    //     // expect(world.enemies[1]?.mailbox.length).toEqual(0);
        
    //     expect(world.player!.location).toEqual({x :2, y: 0});
    //     expect(world.player!.mailbox.length).toEqual(0);
    //     console.log("tick ok ");
    // });
});
