export class World {

    constructor(canvas) {
        this.canvas = canvas;

        this.locations = {
            bakery: { x: 0, y: 0 },
            home: { x: 0, y: 0 }
        };

        this.windows = [];
        this.stars = [];
    }

    init() {
        window.addEventListener('resize', () => this.resize());
        this.resize();
    }

    resize() {
        const container =
            document.getElementById('game-container');

        this.canvas.width = container.clientWidth;
        this.canvas.height = container.clientHeight;

        this.locations.bakery = {
            x: this.canvas.width * 0.18,
            y: this.canvas.height * 0.65
        };

        this.locations.home = {
            x: this.canvas.width * 0.85,
            y: this.canvas.height * 0.65
        };

        this.initWindows();
    }

    initWindows() {
        this.windows = [];
        this.stars = [];
    }

}
