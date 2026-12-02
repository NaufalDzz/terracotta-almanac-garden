// Monsoon Rain Streaks,Lantern Atmosphere,Pollinating Bees & Feedback Popups
import { PALETTE,WORLD } from './terrace-layout.js';
import { MOOD_THEMES } from './weather-fronts.js';
import { rr,circ,ell } from './botanical-primitives.js';
import { drawLanternOverlay } from './courtyard-canvas.js';
function drawBees(c,t,count) {
	for (let i = 0; i < count; i++) {
		const bx = 260 + ((i * 217 + t * (26 + i * 4)) % 940),by = 225 + (i % 3) * 150 + Math.sin(t * 3.8 + i * 2.1) * 18,fl = Math.sin(t * 26 + i) * 3.5;
		c.save(); c.translate(bx,by);
		ell(c,-2,-5 + fl * 0.3,4.5,2.4,'rgba(255,255,255,0.84)',0,-0.4); ell(c,3,-5 - fl * 0.3,4.5,2.4,'rgba(255,255,255,0.84)',0,0.4);
		ell(c,0,0,5.2,3.4,'#F7C93B',1.3);
		c.strokeStyle = PALETTE.ink; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-1,-3); c.lineTo(-1,3); c.moveTo(2,-3); c.lineTo(2,3); c.stroke();
		c.restore();
	}
}
function drawRain(c,t,heavy) {
	c.lineCap = 'round';
	for (let i = 0; i < (heavy ? 115 : 46); i++) {
		const rx = (i * 83 + t * (heavy ? 185 : 120)) % (WORLD.width + 60) - 20,ry = (i * 57 + t * (heavy ? 480 : 340)) % WORLD.height;
		c.strokeStyle = heavy ? (i % 3 === 0 ? 'rgba(218,246,255,0.68)' : 'rgba(155,222,255,0.44)') : 'rgba(182,238,255,0.45)';
		c.lineWidth = heavy && i % 3 === 0 ? 2.1 : 1.4;
		c.beginPath(); c.moveTo(rx,ry); c.lineTo(rx - (heavy ? 11 : 6),ry + (heavy ? 28 + (i % 3) * 8 : 18)); c.stroke();
	}
	if (heavy) for (let i = 0; i < 16; i++) { const r = 4 + ((t * 22 + i * 5) % 14); ell(c,40 + ((i * 167) % 1200),160 + ((i * 113) % 520),r,r * 0.36,null,1.4,0,'rgba(180,238,255,0.52)'); }
}
export function drawWaterAndParticles(c,state,t) {
	const mood = MOOD_THEMES[state.mood] || MOOD_THEMES.golden,wx = state.getTodayForecast().weather;
	if (mood.tint) { c.fillStyle = mood.tint; c.fillRect(0,0,WORLD.width,WORLD.height); }
	if (mood.lanterns) drawLanternOverlay(c,state,t);
	if (mood.storm || wx === 'monsoon') drawRain(c,t,true);
	else if (wx === 'rain') drawRain(c,t,false);
	else if (wx === 'mist') { c.fillStyle = 'rgba(225,242,244,0.14)'; c.fillRect(0,0,WORLD.width,WORLD.height); }
	else if (wx === 'frost') for (let i = 0; i < 24; i++) circ(c, (i * 131 + t * 18) % WORLD.width, (i * 79 + t * 42) % WORLD.height,2.2,'rgba(210,235,255,0.68)');
	if (state.mood === 'twilight') {
		for (let i = 0; i < 16; i++) {
			const fx = 220 + ((i * 173 + Math.sin(t * 0.7 + i) * 42) % 1020),fy = 170 + ((i * 89 + Math.cos(t * 0.9 + i * 1.4) * 30) % 500),p = 0.45 + 0.55 * Math.sin(t * 3.2 + i * 1.7);
			const g = c.createRadialGradient(fx,fy,1,fx,fy,12); g.addColorStop(0, `rgba(255,240,145,${0.9 * p})`); g.addColorStop(1,'rgba(255,210,90,0)');
			circ(c,fx,fy,12,g);
		}
	} else if (!mood.storm) {
		drawBees(c,t,state.upgrades.pollinatorHive ? 6 : 4);
		if (state.mood === 'golden') for (let i = 0; i < 16; i++) circ(c,220 + ((i * 157 + t * 12) % 1000),175 + ((i * 83 + Math.sin(t * 1.4 + i) * 20) % 480),2.5, `rgba(255,244,176,${(0.35 + 0.45 * Math.sin(t * 2.4 + i * 1.3)).toFixed(2)})`);
	}
	for (const p of state.particles) { const a = Math.max(0,p.life / p.maxLife); c.globalAlpha = a; circ(c,p.x,p.y,p.size * a + 1,p.kind === 'water' ? '#7CEBFF' : p.kind === 'gold' ? '#FFE169' : '#8C5C38'); }
	c.globalAlpha = 1; c.font = '900 12.5px "Trebuchet MS",sans-serif'; c.textAlign = 'center';
	for (const f of state.floats) { c.globalAlpha = Math.min(1, (f.life / f.maxLife) * 1.4); const w = c.measureText(f.text).width + 16; rr(c,f.x - w * 0.5,f.y - 13,w,20,5,'rgba(34,24,18,0.88)'); c.fillStyle = f.color; c.fillText(f.text,f.x,f.y + 1); }
	c.globalAlpha = 1; c.textAlign = 'left';
}
