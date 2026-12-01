import { World } from './engine/world.js';
import { Arthur } from './engine/arthur.js';
import { Renderer } from './engine/renderer.js';
import { StoryEngine } from './engine/story.js';
import { GameLoop } from './engine/loop.js';
import { State } from './engine/state.js';

const canvas =
    document.getElementById('paradisio-canvas');

const ctx =
    canvas.getContext('2d');

const world = new World(canvas);
const arthur = new Arthur();
const story = new StoryEngine();
const renderer = new Renderer(canvas, ctx);

world.init();

const loop = new GameLoop(

    (dt) => {

        State.gameTime += dt * 60;

        arthur.update(
            State.gameTime,
            dt,
            world.locations
        );
    },

    () => {

        ctx.clearRect(
            0,
            0,
            canvas.width,
            canvas.height
        );

        renderer.street(world, arthur);
    }
);

requestAnimationFrame(loop.run);
