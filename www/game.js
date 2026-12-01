// PARADISIO - Game Engine
const canvas = document.getElementById('paradisio-canvas');
const ctx = canvas.getContext('2d');

// --- CONFIG ---
const CONFIG = {
    START_TIME: 6 * 60 + 30, // 06:30 AM
    TIME_SCALE: 1, 
    DEBUG_TIME_SKIP: 60,
    ARTHUR_SPEED: 25
};
const COLORS = {
    skyTop: '#1e1128', skyMid: '#6b2d5c', skyHorizon: '#e86a33', 
    sun: '#ffd166', hillsBack: '#140a1e', buildingDark: '#1a0f24', 
    windowGlow: '#ffb347', lamppostDark: '#110a14', lampGlow: '#ffd166', 
    ground: '#2a1b2e', track: '#3d2540', pole: '#110a14', firefly: '#fffae6'
};

// --- STATE ---
let currentScene = 'street'; 
let gameTime = CONFIG.START_TIME;
let lastTimestamp = 0;
let isStoryOpen = false;
let currentParagraphIndex = 0;

const World = {
    locations: { bakery: {x:0,y:0}, home: {x:0,y:0} },
    windows: [], stars: [],
    init() {
        window.addEventListener('resize', () => this.resize());
        this.resize();
    },
    resize() {
        const container = document.getElementById('game-container');
        canvas.width = container.clientWidth;
        canvas.height = container.clientHeight;
        this.locations.bakery = { x: canvas.width * 0.18, y: canvas.height * 0.65 };
        this.locations.home = { x: canvas.width * 0.85, y: canvas.height * 0.65 };
        this.initWindows();
    },
    initWindows() {
        this.stars = Array.from({length: 50}, () => ({ x: Math.random()*canvas.width, y: Math.random()*canvas.height*0.45, size: Math.random()*1.5, phase: Math.random()*Math.PI*2 }));
        this.windows = [];
        for (let y = canvas.height * 0.35; y < canvas.height * 0.65; y += 30) {
            for (let x = 20; x < canvas.width * 0.3; x += 25) { if (Math.random() > 0.45) this.windows.push({x, y, w: 8, h: 12}); }
        }
        for (let y = canvas.height * 0.40; y < canvas.height * 0.65; y += 30) {
            for (let x = canvas.width * 0.7; x < canvas.width - 20; x += 25) { if (Math.random() > 0.45) this.windows.push({x, y, w: 8, h: 12}); }
        }
    }
};

const Arthur = {
    name: "Arthur", state: "idle", x: 0, y: 0, targetX: 0, targetY: 0,
    routine: [
        { time: 7 * 60, action: 'walk', target: 'bakery' },
        { time: 8 * 60, action: 'work', target: 'bakery' },
        { time: 17 * 60, action: 'walk', target: 'home' },
        { time: 18 * 60, action: 'idle', target: 'home' },
        { time: 22 * 60, action: 'sleep', target: 'home' }
    ],
    update(dt, locations) {
        for (let i = this.routine.length - 1; i >= 0; i--) {
            const step = this.routine[i];
            if (gameTime >= step.time) {
                const target = locations[step.target];
                if (step.action === 'walk') { this.state = 'walking'; this.targetX = target.x; this.targetY = target.y; }
                else if (step.action === 'work') { this.state = 'working'; this.x = target.x; this.y = target.y; }
                else if (step.action === 'sleep') { this.state = 'sleeping'; this.x = target.x; this.y = target.y; }
                else if (step.action === 'idle') { this.state = 'idle'; this.targetX = target.x; this.targetY = target.y; }
                break;
            }
        }
        if (this.state === 'walking') {
            const dx = this.targetX - this.x; const dy = this.targetY - this.y;
            const dist = Math.hypot(dx, dy);
            if (dist > 1) {
                const move = Math.min(dist, CONFIG.ARTHUR_SPEED * dt);
                this.x += (dx / dist) * move; this.y += (dy / dist) * move;
            } else { this.state = 'idle'; this.x = this.targetX; this.y = this.targetY; }
        }
    },
    draw() {
        if (this.state === 'sleeping') return;
        ctx.fillStyle = '#0a0208';
        ctx.beginPath(); ctx.ellipse(this.x + 12, this.y - 25, 8, 15, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(this.x + 12, this.y - 45, 7, 0, Math.PI * 2); ctx.fill();
        if (this.state === 'working') {
            ctx.fillStyle = '#e0d0e0';
            ctx.beginPath(); ctx.ellipse(this.x + 12, this.y - 52, 8, 5, 0, 0, Math.PI * 2); ctx.fill();
        }
    }
};

const Draw = {
    street(t) {
        const skyGrad = ctx.createLinearGradient(0, 0, 0, canvas.height * 0.65);
        skyGrad.addColorStop(0, COLORS.skyTop); skyGrad.addColorStop(0.5, COLORS.skyMid); skyGrad.addColorStop(1, COLORS.skyHorizon);
        ctx.fillStyle = skyGrad; ctx.fillRect(0, 0, canvas.width, canvas.height * 0.65);
        
        const sunX = canvas.width / 2; const sunY = canvas.height * 0.48;
        const sunGlow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, canvas.width * 0.5);
        sunGlow.addColorStop(0, 'rgba(255, 209, 102, 0.9)'); sunGlow.addColorStop(1, 'rgba(232, 106, 51, 0)');
        ctx.fillStyle = sunGlow; ctx.fillRect(0, 0, canvas.width, canvas.height * 0.65);
        ctx.beginPath(); ctx.arc(sunX, sunY, canvas.width * 0.08, 0, Math.PI * 2); ctx.fillStyle = COLORS.sun; ctx.fill();

        ctx.fillStyle = COLORS.buildingDark;
        ctx.fillRect(0, canvas.height * 0.30, canvas.width * 0.20, canvas.height * 0.40);
        ctx.fillRect(canvas.width * 0.15, canvas.height * 0.42, canvas.width * 0.15, canvas.height * 0.28);
        ctx.fillRect(canvas.width * 0.75, canvas.height * 0.38, canvas.width * 0.25, canvas.height * 0.32);
        ctx.fillRect(canvas.width * 0.85, canvas.height * 0.32, canvas.width * 0.15, canvas.height * 0.38);

        World.windows.forEach(w => {
            ctx.fillStyle = `rgba(255, 179, 71, 0.9)`; ctx.fillRect(w.x, w.y, w.w, w.h);
            ctx.shadowColor = COLORS.windowGlow; ctx.shadowBlur = 10; ctx.fillRect(w.x, w.y, w.w, w.h); ctx.shadowBlur = 0;
        });

        const doorGlow = Arthur.state === 'working' ? 0.9 : 0.3;
        ctx.fillStyle = `rgba(255, 209, 102, ${doorGlow})`;
        ctx.fillRect(World.locations.bakery.x, World.locations.bakery.y - 40, 24, 40);
        ctx.fillRect(World.locations.home.x, World.locations.home.y - 40, 24, 40);

        ctx.fillStyle = COLORS.ground; ctx.fillRect(0, canvas.height * 0.65, canvas.width, canvas.height * 0.35);
        ctx.strokeStyle = COLORS.track; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(canvas.width/2 - 10, canvas.height * 0.65); ctx.lineTo(canvas.width/2 - 80, canvas.height); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(canvas.width/2 + 10, canvas.height * 0.65); ctx.lineTo(canvas.width/2 + 80, canvas.height); ctx.stroke();

        this.lamppost(canvas.width * 0.08, canvas.height * 0.75, 1.1);
        this.lamppost(canvas.width * 0.92, canvas.height * 0.74, 0.9);

        Arthur.draw();
        if (!isStoryOpen && Arthur.state === 'working') {
            const fx = World.locations.bakery.x + 12; const fy = World.locations.bakery.y - 20;
            ctx.fillStyle = 'rgba(255, 250, 230, 0.8)';
            ctx.beginPath(); ctx.arc(fx, fy, 3, 0, Math.PI * 2); ctx.fill();
        }
    },
    lamppost(x, yBase, scale) {
        const yTop = yBase - (140 * scale);
        ctx.strokeStyle = COLORS.lamppostDark; ctx.lineWidth = 4 * scale;
        ctx.beginPath(); ctx.moveTo(x, yBase); ctx.lineTo(x, yTop); ctx.stroke();
        ctx.beginPath(); ctx.arc(x, yTop, 5 * scale, 0, Math.PI * 2);
        ctx.fillStyle = COLORS.lampGlow; ctx.shadowColor = COLORS.lampGlow; ctx.shadowBlur = 20; ctx.fill(); ctx.shadowBlur = 0;
        const cone = ctx.createLinearGradient(x, yTop, x, yBase + 10);
        cone.addColorStop(0, 'rgba(255, 209, 102, 0.25)'); cone.addColorStop(1, 'rgba(255, 209, 102, 0)');
        ctx.fillStyle = cone; ctx.beginPath();
        ctx.moveTo(x - 6 * scale, yTop); ctx.lineTo(x + 6 * scale, yTop); ctx.lineTo(x + 40 * scale, yBase + 10); ctx.lineTo(x - 40 * scale, yBase + 10); ctx.fill();
    },
    bakery(t) {
        const wallGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
        wallGrad.addColorStop(0, '#2a1a10'); wallGrad.addColorStop(1, '#4a3020');
        ctx.fillStyle = wallGrad; ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        const ovenX = canvas.width * 0.75; const ovenY = canvas.height * 0.4;
        ctx.fillStyle = '#1a0f08'; ctx.fillRect(ovenX, ovenY, canvas.width * 0.25, canvas.height * 0.3);
        const ovenGlow = ctx.createRadialGradient(ovenX + 30, ovenY + 40, 10, ovenX + 30, ovenY + 40, 100);
        ovenGlow.addColorStop(0, 'rgba(255, 150, 50, 0.8)'); ovenGlow.addColorStop(1, 'rgba(255, 150, 50, 0)');
        ctx.fillStyle = ovenGlow; ctx.fillRect(ovenX - 50, ovenY - 50, 200, 200);
        
        ctx.fillStyle = '#3a2010'; ctx.fillRect(canvas.width * 0.05, canvas.height * 0.3, canvas.width * 0.3, 10);
        ctx.fillStyle = '#d4a373'; ctx.beginPath(); ctx.ellipse(canvas.width * 0.15, canvas.height * 0.29, 20, 10, 0, 0, Math.PI * 2); ctx.fill();
        
        const ax = canvas.width * 0.5; const ay = canvas.height * 0.55;
        ctx.fillStyle = '#0a0208';
        ctx.beginPath(); ctx.ellipse(ax, ay, 60, 100, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(ax, ay - 100, 40, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#e0d0e0'; ctx.beginPath(); ctx.ellipse(ax, ay - 135, 45, 20, 0, 0, Math.PI * 2); ctx.fill();
        
        const counterGrad = ctx.createLinearGradient(0, canvas.height * 0.7, 0, canvas.height);
        counterGrad.addColorStop(0, '#5a3a25'); counterGrad.addColorStop(1, '#2a1a10');
        ctx.fillStyle = counterGrad; ctx.fillRect(0, canvas.height * 0.7, canvas.width, canvas.height * 0.3);
        ctx.fillStyle = '#8a5a35'; ctx.fillRect(0, canvas.height * 0.7, canvas.width, 5);
    }
};

// --- STORY ENGINE ---
const RAW_MARKDOWN = `---
id: rooftop-gardener
title: The Rooftop Gardener
---

[speaker: Arthur]
"You're up early. The bread won't be ready for another hour, but the roof is open if you want to watch the sunrise."

You don't need a big patch of earth to grow something beautiful. Just a few pots, some patience, and a place nobody else was using.

Old Mr. Fernandez grows wildflowers on the flat roof above the bakery. Nobody knows why until one rainy afternoon you climb up there and see — every plant marks someone in the town who's gone, or moved away, or fallen out of touch. 

The garden isn't about flowers. It's about remembering people gently.`;

function parseMarkdown(md) {
    const parts = md.split('---');
    const rawContent = parts[2].trim();
    let speaker = null; let content = rawContent;
    const speakerMatch = rawContent.match(/^\[speaker:\s*(.+?)\]\n([\s\S]*)/);
    if (speakerMatch) { speaker = speakerMatch[1]; content = speakerMatch[2]; }
    const paragraphs = content.split('\n\n').filter(p => p.trim() !== '');
    return { paragraphs, speaker };
}
const storyData = parseMarkdown(RAW_MARKDOWN);

function openStory() {
    isStoryOpen = true;
    currentParagraphIndex = 0;
    document.getElementById('story-title').textContent = storyData.speaker ? `${storyData.speaker} says...` : "The Rooftop Gardener";
    const container = document.getElementById('story-content-container');
    container.innerHTML = '';
    storyData.paragraphs.forEach((text) => {
        const p = document.createElement('p');
        p.className = 'story-paragraph';
        p.textContent = text;
        container.appendChild(p);
    });
    revealNextParagraph();
    document.getElementById('story-overlay').classList.add('active');
}

function revealNextParagraph() {
    const paragraphs = document.querySelectorAll('.story-paragraph');
    if (currentParagraphIndex < paragraphs.length) {
        paragraphs[currentParagraphIndex].classList.add('visible');
        currentParagraphIndex++;
        document.getElementById('tap-hint').textContent = currentParagraphIndex >= paragraphs.length ? "You have reached the end." : "Tap to continue reading";
    }
}

document.getElementById('story-panel').addEventListener('click', (e) => {
    if (e.target.id === 'close-story') return; 
    revealNextParagraph();
});

document.getElementById('close-story').addEventListener('click', () => {
    document.getElementById('story-overlay').classList.remove('active');
    setTimeout(() => { 
        isStoryOpen = false;
        if (currentScene === 'bakery') { currentScene = 'street'; }
    }, 500);
});

// --- MAIN LOOP & INTERACTION ---
canvas.addEventListener('click', (e) => {
    if (isStoryOpen) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    if (currentScene === 'street') {
        const distToArthur = Math.hypot(x - (Arthur.x + 12), y - (Arthur.y - 25));
        if (distToArthur < 40 && Arthur.state === 'working') {
            currentScene = 'bakery';
            openStory();
            return;
        }
        const distToSun = Math.hypot(x - (canvas.width/2), y - (canvas.height*0.48));
        if (distToSun < 60) {
            gameTime += CONFIG.DEBUG_TIME_SKIP;
            if (gameTime >= 24 * 60) gameTime -= 24 * 60;
        }
    }
});

function animate(t) {
    const dt = (t - lastTimestamp) / 1000;
    lastTimestamp = t;
    
    if (!isStoryOpen) {
        gameTime += dt * 60 * CONFIG.TIME_SCALE; 
        if (gameTime >= 24 * 60) gameTime -= 24 * 60;
        Arthur.update(dt, World.locations);
    }
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    if (currentScene === 'street') {
        Draw.street(t);
    } else if (currentScene === 'bakery') {
        Draw.bakery(t);
    }
    
    requestAnimationFrame(animate);
}

// --- INIT ---
World.init();
Arthur.x = World.locations.home.x;
Arthur.y = World.locations.home.y;
requestAnimationFrame(animate);