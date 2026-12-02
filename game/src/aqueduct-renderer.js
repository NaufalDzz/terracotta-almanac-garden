// Headwater Fountain, Gravity Aqueducts, Arched Bridges, Cobble-Framed Catch-Basin & Brass Sluice Gates
import { PALETTE,WORLD } from './terrace-layout.js';
import { SLUICE_GATES,computeAqueductFlow,getSluiceBadgeText } from './terrace-aqueduct.js';
import { ink,rr,circ,ell } from './botanical-primitives.js';
function drawChannel(c,x,y,w,h,flow,t,horiz = true) {
	c.fillStyle = '#9D8969'; c.fillRect(x - 3,y - 3,w + 6,h + 6); ink(c,1.9); c.strokeRect(x - 3,y - 3,w + 6,h + 6);
	c.fillStyle = flow > 0 ? PALETTE.aquaDeep : '#7B684E'; c.fillRect(x,y,w,h);
	if (flow <= 0) return;
	c.fillStyle = PALETTE.aquaBright; c.fillRect(x + 2,y + 2,Math.max(2,w - 4),Math.max(2,h - 4));
	c.strokeStyle = PALETTE.aquaFoam; c.lineWidth = 1.9; c.lineCap = 'round';
	const sh = (t * 48) % 28; c.beginPath();
	if (horiz) for (let rx = x + sh; rx < x + w - 8; rx += 28) { c.moveTo(rx,y + h * 0.4); c.lineTo(rx + 12,y + h * 0.4); c.moveTo(rx + 6,y + h * 0.72); c.lineTo(rx + 15,y + h * 0.72); }
	else for (let ry = y + sh; ry < y + h - 8; ry += 22) { c.moveTo(x + w * 0.35,ry); c.lineTo(x + w * 0.35,ry + 10); c.moveTo(x + w * 0.68,ry + 6); c.lineTo(x + w * 0.68,ry + 14); }
	c.stroke();
}
function drawDrop(c,x,yT,yB,flow,t) {
	if (flow <= 0) return;
	c.fillStyle = PALETTE.aquaBright; c.fillRect(x - 12,yT,24,yB - yT); ink(c,1.8); c.strokeRect(x - 12,yT,24,yB - yT);
	c.strokeStyle = '#FFF'; c.lineWidth = 2; const off = (t * 65) % 14;
	for (const dx of [-6,0,6]) { c.beginPath(); c.moveTo(x + dx,yT + off * 0.5); c.lineTo(x + dx,yB - 4); c.stroke(); }
	ell(c,x,yB + 2,18 + Math.sin(t * 5) * 2,6,'rgba(214,250,255,0.86)');
}
function drawBridge(c,cx,cy) {
	rr(c,cx - 30,cy - 12,60,29,6,'rgba(34,24,18,0.28)');
	rr(c,cx - 28,cy - 14,56,26,5,'#C99C6A',2);
	c.strokeStyle = 'rgba(66,38,18,0.45)'; c.lineWidth = 1.5;
	for (let px = cx - 18; px <= cx + 18; px += 9) { c.beginPath(); c.moveTo(px,cy - 13); c.lineTo(px,cy + 11); c.stroke(); }
	c.fillStyle = '#E0D1B4'; ink(c,1.8);
	c.fillRect(cx - 28,cy - 16,56,5); c.strokeRect(cx - 28,cy - 16,56,5);
	c.fillRect(cx - 28,cy + 9,56,5); c.strokeRect(cx - 28,cy + 9,56,5);
}
function drawCatchBasin(c,sx,flow,t) {
	const cy = 664;
	const flags = [[276,668,18,10,0.08],[352,661,21,11,-0.07],[394,669,16,9,0.12],[476,663,22,11,-0.06],[520,670,17,9,0.1],[554,660,15,8,-0.1],[624,666,18,10,0.05],[862,665,18,10,-0.06],[938,660,21,11,0.08],[980,670,16,9,-0.1],[1088,662,22,11,0.06],[1128,670,17,9,-0.08],[1204,666,16,9,0.1]];
	for (const [fx,fy,rx,ry,rt] of flags) { ell(c,fx + 2,fy + 3,rx,ry,'rgba(34,22,12,0.18)',0,rt); ell(c,fx,fy,rx,ry,rx > 19 ? '#DFCBA3' : '#CEB78E',1.4,rt); }
	for (const [bx,by,items] of [[312,cy,[[-12,-8,'#E0422B'],[0,-10,'#F5B83B'],[12,-8,'#DF4A30'],[-5,-5,'#5EA64A'],[7,-5,'#8B44A8']]],[1168,cy,[[-12,-8,'#F2B422'],[0,-10,'#E57020'],[12,-8,'#6A3280'],[-6,-5,'#488A3F'],[6,-5,'#DF4029']]]]) {
		ell(c,bx,by + 11,24,6,'rgba(34,20,10,0.22)'); rr(c,bx - 22,by - 8,44,20,6,'#C9924A',1.8);
		for (const [dx,dy,fc] of items) circ(c,bx + dx,by + dy,5.4,fc,1.3);
	}
	for (const [ux,uy,fl] of [[248,cy,'#E2628E'],[432,cy,'#B074E5'],[586,cy,'#F5B83B'],[896,cy,'#B074E5'],[1048,cy,'#E2628E'],[1234,cy,'#F5B83B']]) {
		ell(c,ux,uy + 5,14,11,PALETTE.terracotta,1.8);
		circ(c,ux - 6,uy - 4,9.5,'#3E7A3C',1.5); circ(c,ux + 6,uy - 4,9.5,'#589A4E',1.5); circ(c,ux,uy - 10,9.5,'#468742',1.5);
		circ(c,ux - 5,uy - 9,3,fl); circ(c,ux + 5,uy - 7,3,fl); circ(c,ux,uy - 13,2.8,fl);
	}
	ell(c,sx,cy + 5,84,27,'rgba(34,24,18,0.26)');
	ell(c,sx,cy,82,26,'#CFC09E',2.2);
	ell(c,sx,cy,70,19,flow > 0 ? PALETTE.aquaDeep : '#7A6E59',1.8);
	if (flow > 0) {
		ell(c,sx,cy,62,15,PALETTE.aquaBright);
		const rad = 14 + ((t * 18) % 34); ell(c,sx,cy,rad,rad * 0.28,null,1.7,0,PALETTE.aquaFoam);
	}
	for (const [lx,ly,pink] of [[sx - 36,cy + 3,true],[sx + 34,cy - 2,false]]) {
		c.fillStyle = '#4D994B'; c.beginPath(); c.ellipse(lx,ly,10,5.5,0,0.3,Math.PI * 1.9); c.lineTo(lx,ly); c.fill(); ink(c,1.4); c.stroke();
		circ(c,lx,ly - 3,4.5,pink ? '#F5A3B8' : '#FFF7E0',1.4);
	}
}
function drawFountain(c,t) {
	const f = WORLD.fountain; c.save(); c.translate(f.x,f.y);
	ell(c,0,3,f.rx + 8,f.ry + 6,'#DCCBB0',2.3); ell(c,0,1,f.rx - 4,f.ry - 3,PALETTE.aquaBright,1.9);
	for (let i = 0; i < 2; i++) { const r = ((t * 18 + i * 22) % 42) + 8; c.globalAlpha = Math.max(0.15,1 - r / 52); ell(c,0,1,r,r * 0.36,null,1.7,0,PALETTE.aquaFoam); }
	c.globalAlpha = 1; rr(c,-14,-27,28,22,7,PALETTE.brass,2.1); circ(c,0,-16,4.5,PALETTE.ink);
	c.strokeStyle = PALETTE.aquaFoam; c.lineWidth = 4; c.beginPath(); c.moveTo(0,-14); c.lineTo(0,2); c.stroke();
	c.restore();
}
function drawSluice(c,gate,open,hov,t) {
	c.save(); c.translate(gate.x,gate.y);
	rr(c,-18,-14,36,28,6,open ? '#3C8E64' : '#A6462A',2.1);
	c.save(); c.rotate(open ? 0.55 + Math.sin(t * 2) * 0.04 : 0);
	circ(c,0,0,11.2,hov ? '#FFF0A8' : PALETTE.brass,1.9);
	for (let a = 0; a < 4; a++) { const ang = (a * Math.PI) / 2; c.beginPath(); c.moveTo(Math.cos(ang) * -10,Math.sin(ang) * -10); c.lineTo(Math.cos(ang) * 10,Math.sin(ang) * 10); c.stroke(); }
	circ(c,0,0,3.5,PALETTE.brassHi,1.6); c.restore();
	const lbl = getSluiceBadgeText(gate,open),by = gate.id === 'cascade' ? 18 : -34;
	c.font = '900 9.6px "Trebuchet MS",sans-serif'; const tw = c.measureText(lbl).width + 12;
	rr(c,-tw * 0.5,by,tw,17,5,open ? '#145D78' : '#5E291C',hov ? 2.3 : 1.7,hov ? '#FFE67A' : PALETTE.ink);
	c.fillStyle = '#FFF9E8'; c.textAlign = 'center'; c.fillText(lbl,0,by + 12); c.restore();
}
export function drawTerraceAqueduct(c,state,t) {
	const f = computeAqueductFlow(state.sluices,state.upgrades),sx = WORLD.spineX;
	drawChannel(c,224,WORLD.trenchY - 6,sx - 224,12,f.westFlow,t);
	drawChannel(c,sx,WORLD.trenchY - 6,1252 - sx,12,f.eastFlow,t);
	drawChannel(c,sx - 11,WORLD.trenchY - 4,22,134,1,t,false);
	drawChannel(c,sx - 11,WORLD.walls[0].yBot,22,128,f.cascadeFlow,t,false);
	drawChannel(c,sx - 11,WORLD.walls[1].yBot,22,148,f.cascadeFlow,t,false);
	drawChannel(c,224,WORLD.walls[0].rillY,sx - 236,11,f.westFlow,t);
	drawChannel(c,sx + 12,WORLD.walls[0].rillY,1240 - sx,11,f.eastFlow,t);
	drawChannel(c,224,WORLD.walls[1].rillY,sx - 236,11,f.cascadeFlow,t);
	drawChannel(c,sx + 12,WORLD.walls[1].rillY,1240 - sx,11,f.cascadeFlow,t);
	drawCatchBasin(c,sx,f.cascadeFlow,t);
	drawDrop(c,sx,WORLD.walls[0].yTop + 2,WORLD.walls[0].yBot,f.cascadeFlow,t);
	drawDrop(c,sx,WORLD.walls[1].yTop + 2,WORLD.walls[1].yBot,f.cascadeFlow,t);
	if (f.westFlow > 0) drawDrop(c,454,WORLD.walls[0].yTop + 6,WORLD.walls[0].yBot,f.westFlow,t);
	if (f.eastFlow > 0) drawDrop(c,1024,WORLD.walls[0].yTop + 6,WORLD.walls[0].yBot,f.eastFlow,t);
	drawBridge(c,sx,252); drawBridge(c,sx,414); drawBridge(c,sx,576);
	drawFountain(c,t);
	for (const g of SLUICE_GATES) drawSluice(c,g,!!state.sluices[g.id],state.hoverSluiceId === g.id,t);
}
