import { State } from './state.js';

export class GameLoop {

    constructor(update, render) {

        this.update = update;
        this.render = render;
    }

    run = (timestamp) => {

        const dt =
            (timestamp - State.lastTimestamp)
            / 1000;

        State.lastTimestamp = timestamp;

        this.update(dt);
        this.render();

        requestAnimationFrame(this.run);
    };
}
