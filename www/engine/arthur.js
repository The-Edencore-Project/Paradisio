import { CONFIG } from './config.js';

export class Arthur {

    constructor() {

        this.x = 0;
        this.y = 0;

        this.state = 'idle';

        this.targetX = 0;
        this.targetY = 0;

        this.routine = [
            { time: 420, action: 'walk', target: 'bakery' },
            { time: 480, action: 'work', target: 'bakery' },
            { time: 1020, action: 'walk', target: 'home' },
            { time: 1080, action: 'idle', target: 'home' },
            { time: 1320, action: 'sleep', target: 'home' }
        ];
    }

    update(time, dt, locations) {

        for (let i = this.routine.length - 1; i >= 0; i--) {

            const step = this.routine[i];

            if (time >= step.time) {

                const target = locations[step.target];

                this.applyRoutine(step, target);

                break;
            }
        }

        this.move(dt);
    }

    applyRoutine(step, target) {

        switch (step.action) {

            case 'walk':
                this.state = 'walking';
                this.targetX = target.x;
                this.targetY = target.y;
                break;

            case 'work':
                this.state = 'working';
                this.x = target.x;
                this.y = target.y;
                break;

            case 'sleep':
                this.state = 'sleeping';
                break;
        }
    }

    move(dt) {

        if (this.state !== 'walking') return;

        const dx = this.targetX - this.x;
        const dy = this.targetY - this.y;

        const dist = Math.hypot(dx, dy);

        if (dist < 1) return;

        const move =
            Math.min(dist, CONFIG.ARTHUR_SPEED * dt);

        this.x += (dx / dist) * move;
        this.y += (dy / dist) * move;
    }

}
