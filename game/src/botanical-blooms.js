// Jackpot Botanicals (Saffron, Melon, Artichoke, Pumpkin) + Crop Dispatcher & Icon Cache
import { PALETTE } from './terrace-layout.js';
import { CROPS } from './crop-catalog.js';
import { ink,circ,ell,drawLeaf,drawGleamStar,drawStageZero,drawStageOne,drawStageTwo } from './botanical-primitives.js';
import { drawRootCrop } from './botanical-roots.js';
import { drawVineCrop } from './botanical-vines.js';
import { drawOrchardCrop } from './botanical-orchard.js';
function drawJackpotCrop(c,id,def,ripe) {
	if (id === 'saffron') {
		for (let i = -3; i <= 3; i++) drawLeaf(c,i * 9,12,23,3.2,-Math.PI/2 + i * 0.16,def.leaf,1.6);
		for (const [fx,fy] of ripe ? [[-23,-3],[-8,-11],[8,-11],[23,-3],[0,3]] : [[-14,-4],[0,-8],[14,-4]]) {
			const l = ripe ? 15.5 : 10.5;
			drawLeaf(c,fx,fy + 4,l,6,-2.25,def.color,1.8); drawLeaf(c,fx,fy + 4,l + 2,6.2,-1.55,'#B074E5',1.8); drawLeaf(c,fx,fy + 4,l,6,-0.85,def.color,1.8);
			if (ripe) { c.strokeStyle = def.accent; c.lineWidth = 2.5; for (const dx of [-4,0,4]) { c.beginPath(); c.moveTo(fx,fy + 1); c.lineTo(fx + dx,fy - 11); c.stroke(); } }
		}
		return;
	}
	if (id === 'melon') {
		for (const [lx,ly] of [[-24,-6],[24,-6],[0,-14]]) { drawLeaf(c,lx,ly,20,9.2,-2.3,def.leaf,1.7); drawLeaf(c,lx,ly,19,8.8,-0.8,PALETTE.leafLight,1.7); }
		for (const [mx,my,r] of ripe ? [[-14,6,15.5],[15,5,16.5]] : [[-12,6,10.5],[12,6,10.5]]) {
			circ(c,mx,my,r,ripe ? def.color : def.accent,2.2);
			for (const rx of [-r * 0.45,0,r * 0.45]) ell(c,mx,my,Math.max(2,Math.abs(rx)),r - 1.5,null,2.1,0,ripe ? '#92B86B' : '#3C6D44');
		}
		return;
	}
	if (id === 'artichoke') {
		for (let i = -2; i <= 2; i++) drawLeaf(c,i * 11,10,23,7.6,-Math.PI/2 + i * 0.36,def.leaf,1.8);
		for (const [ax,ay,sc] of ripe ? [[-19,2,0.92],[0,-6,1.15],[19,2,0.92]] : [[0,-1,0.92]]) {
			c.save(); c.translate(ax,ay); c.scale(sc,sc);
			for (let i = -2; i <= 2; i++) drawLeaf(c,i * 4,8,18,6.2,-Math.PI/2 + i * 0.28,i % 2 ? '#7CAF74' : def.color,1.8);
			if (ripe) ell(c,0,-11,8.2,5.2,def.accent,1.8);
			c.restore();
		}
		return;
	}
	if (id === 'pumpkin') {
		for (const [lx,ly] of [[-26,-6],[26,-6],[0,-14]]) { drawLeaf(c,lx,ly,21,9.5,-2.35,def.leaf,1.7); drawLeaf(c,lx,ly,20,9.2,-0.75,PALETTE.leafLight,1.7); }
		for (const [px,py,r] of ripe ? [[-15,7,16.5],[15,6,17.5]] : [[0,6,13.5]]) {
			ell(c,px,py,r * 1.12,r * 0.88,ripe ? def.color : '#83AF4A',2.2);
			ell(c,px,py,r * 0.52,r * 0.86,ripe ? def.accent : '#A1C762',2);
			c.beginPath(); c.moveTo(px,py - r * 0.85); c.quadraticCurveTo(px + 5,py - r * 1.38,px + 9,py - r * 1.2); ink(c,3); c.stroke();
		}
	}
}
export function drawBotanicalCrop(c,id,stage,cx,cy,scale = 1.22,sway = 0) {
	const def = CROPS[id]; if (!def) return;
	c.save(); c.translate(cx,cy); c.scale(scale,scale);
	if (stage === 0) { drawStageZero(c,def); c.restore(); return; }
	if (stage === 1) { drawStageOne(c,sway); c.restore(); return; }
	if (stage === 2) { drawStageTwo(c,def,sway); c.restore(); return; }
	const ripe = stage === 4; c.rotate(sway * 0.018);
	ell(c,0,14,ripe ? 38 : 30,ripe ? 12 : 9,'rgba(24,14,8,0.32)');
	if (!drawRootCrop(c,id,def,ripe) && !drawVineCrop(c,id,def,ripe) && !drawOrchardCrop(c,id,def,ripe)) drawJackpotCrop(c,id,def,ripe);
	if (ripe) { drawGleamStar(c,27,-18,7.2); drawGleamStar(c,-26,-15,5.2); }
	c.restore();
}
const iconCache = new Map();
export function getCropIconDataUrl(id) {
	if (iconCache.has(id)) return iconCache.get(id);
	if (typeof document === 'undefined') return '';
	const cv = document.createElement('canvas'); cv.width = 64; cv.height = 64;
	drawBotanicalCrop(cv.getContext('2d'),id,4,32,37,0.78,0);
	const url = cv.toDataURL('image/png'); iconCache.set(id,url); return url;
}
