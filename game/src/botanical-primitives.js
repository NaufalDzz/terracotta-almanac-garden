// Shared hand-inked botanical & canvas primitives
import { PALETTE } from './terrace-layout.js';
export const INK = PALETTE.ink,TAU = Math.PI*2;
export function ft(c,s,x,y,sz = 9.4,col = INK,al = 'center') { c.fillStyle = col; c.font = `900 ${sz}px "Trebuchet MS",sans-serif`; c.textAlign = al; c.fillText(s,x,y); c.textAlign = 'left'; }
export function ink(c,w = 2.2) { c.strokeStyle = INK; c.lineWidth = w; c.lineJoin = 'round'; c.lineCap = 'round'; }
export function rr(c,x,y,w,h,r,fill,lw = 0,sc = INK) {
	c.beginPath(); c.roundRect(x,y,w,h,r);
	if (fill) { c.fillStyle = fill; c.fill(); }
	if (lw) { c.strokeStyle = sc; c.lineWidth = lw; c.stroke(); }
}
export function circ(c,x,y,r,fill,lw = 0,sc = INK) {
	c.beginPath(); c.arc(x,y,r,0,Math.PI*2);
	if (fill) { c.fillStyle = fill; c.fill(); }
	if (lw) { c.strokeStyle = sc; c.lineWidth = lw; c.stroke(); }
}
export function ell(c,x,y,rx,ry,fill,lw = 0,rot = 0,sc = INK) {
	c.beginPath(); c.ellipse(x,y,rx,ry,rot,0,Math.PI*2);
	if (fill) { c.fillStyle = fill; c.fill(); }
	if (lw) { c.strokeStyle = sc; c.lineWidth = lw; c.stroke(); }
}
export function pill(c,cx,cy,txt,bg,bd,fg = '#FFF7D6',fs = 9.2) {
	c.font = `900 ${fs}px "Trebuchet MS",sans-serif`;
	const tw = c.measureText(txt).width + 11;
	rr(c,cx - tw * 0.5,cy - 8,tw,16,4.5,bg,1.6,bd);
	c.fillStyle = fg; c.textAlign = 'center'; c.fillText(txt,cx,cy + 3); c.textAlign = 'left';
}
export function drawLeaf(c,x,y,len,wid,ang,fill,lw = 1.9) {
	c.save(); c.translate(x,y); c.rotate(ang);
	c.beginPath(); c.moveTo(0,0); c.quadraticCurveTo(len * 0.46,-wid,len,0);
	c.quadraticCurveTo(len * 0.46,wid,0,0);
	c.fillStyle = fill; c.fill(); ink(c,lw); c.stroke(); c.restore();
}
export function drawGleamStar(c,sx,sy,r = 7.5) {
	c.beginPath();
	c.moveTo(sx,sy - r); c.lineTo(sx + r * 0.3,sy - r * 0.3); c.lineTo(sx + r,sy); c.lineTo(sx + r * 0.3,sy + r * 0.3);
	c.lineTo(sx,sy + r); c.lineTo(sx - r * 0.3,sy + r * 0.3); c.lineTo(sx - r,sy); c.lineTo(sx - r * 0.3,sy - r * 0.3);
	c.closePath(); c.fillStyle = '#FFE66D'; c.fill(); ink(c,1.6); c.stroke();
}
export function drawStageZero(c,def) {
	c.strokeStyle = 'rgba(34,24,18,0.48)'; c.lineWidth = 2;
	for (let r = -1; r <= 1; r++) { c.beginPath(); c.moveTo(-34,r * 11 + 3); c.lineTo(24,r * 11 + 3); c.stroke(); }
	for (const [sx,sy] of [[-24,-8],[-8,-9],[8,-7],[-18,4],[-2,3],[13,5],[-12,14],[5,13]]) ell(c,sx,sy,3.8,2.4,'#F3DFA4',1.5,0.3);
	c.fillStyle = '#EBD09B'; ink(c,1.8); c.fillRect(23,-22,10,24); c.strokeRect(23,-22,10,24);
	circ(c,28,-14,3.7,def.color,1.8);
}
export function drawStageOne(c,sway) {
	for (const [sx,sy,sc] of [[-26,-7,0.94],[-5,-10,1.06],[16,-6,0.98],[-15,10,1.02],[11,11,0.96]]) {
		c.save(); c.translate(sx,sy); c.scale(sc,sc);
		c.beginPath(); c.moveTo(0,6); c.quadraticCurveTo(sway * 1.2,-4,sway * 1.8,-10); ink(c,2); c.stroke();
		drawLeaf(c,sway * 1.6,-9,11.5,5.4,-2.55,'#8CD45A',1.7);
		drawLeaf(c,sway * 1.6,-9,11.5,5.4,-0.55,'#64AE44',1.7);
		c.restore();
	}
}
export function drawStageTwo(c,def,sway) {
	c.rotate(sway * 0.024);
	for (const [hx,hy] of [[-19,4],[17,5],[-1,-5]]) {
		const n = def.family === 'bulb' ? 4 : 5;
		for (let i = 0; i < n; i++) drawLeaf(c,hx,hy + 5,def.family === 'bulb' ? 20 : 18 + (i % 2) * 3,def.family === 'bulb' ? 4 : 7.4,-Math.PI + (Math.PI * (i + 0.5)) / n,i % 2 ? PALETTE.leafLight : def.leaf,1.8);
	}
	if (def.family === 'nightshade' || def.family === 'legume') {
		c.fillStyle = '#BA824B'; ink(c,1.8);
		c.fillRect(-19,-22,5.5,30); c.strokeRect(-19,-22,5.5,30);
		c.fillRect(14,-22,5.5,30); c.strokeRect(14,-22,5.5,30);
	}
}
export function drawDripOlla(c,cx,cy,time = 0) {
	c.save(); c.translate(cx,cy);
	const p = 1 + Math.sin(time * 2.2) * 0.05;
	ell(c,0,8,28 * p,12 * p,'rgba(62,196,227,0.24)');
	ell(c,0,6,17,14,PALETTE.terracotta,2.2);
	ell(c,0,-6,11,5.5,PALETTE.terracottaLight,2.1);
	ell(c,0,-6,6.5,3.1,PALETTE.aquaBright,1.5);
	c.restore();
}
