import { COLORS } from './config.js';

export class Renderer {

    constructor(canvas, ctx) {
        this.canvas = canvas;
        this.ctx = ctx;
    }

    street(world, arthur) {

        const ctx = this.ctx;

        const sky =
            ctx.createLinearGradient(
                0, 0,
                0, this.canvas.height * 0.65
            );

        sky.addColorStop(0, COLORS.skyTop);
        sky.addColorStop(0.5, COLORS.skyMid);
        sky.addColorStop(1, COLORS.skyHorizon);

        ctx.fillStyle = sky;

        ctx.fillRect(
            0,
            0,
            this.canvas.width,
            this.canvas.height
        );

        arthur.draw?.(ctx);
    }

}
