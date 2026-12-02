// Organic Left-Courtyard Hillside Stations: Stone Rain-Cistern,Bee Hive,Compost Kiln & Olive Arbor
import { PALETTE,STATIONS } from './terrace-layout.js';
import { ink,rr,circ,ell,pill } from './botanical-primitives.js';
function drawRainCistern(c,state,t,isStorm) {
	const s = STATIONS.cistern,pct = Math.max(0,Math.min(100,state.cisternWater)),hov = state.hoverStationId === 'cistern';
	c.strokeStyle = '#6E351A'; c.lineWidth = 10; c.lineCap = 'round';
	c.beginPath(); c.moveTo(s.cx + 22,s.y + 12); c.lineTo(s.cx + 22,s.y - 12); c.lineTo(222,s.y - 12); c.lineTo(222,316); c.stroke();
	c.strokeStyle = '#D9884A'; c.lineWidth = 6;
	c.beginPath(); c.moveTo(s.cx + 22,s.y + 12); c.lineTo(s.cx + 22,s.y - 12); c.lineTo(222,s.y - 12); c.lineTo(222,316); c.stroke();
	for (const bx of [118,164,204]) rr(c,bx,s.y - 18,7,12,2,PALETTE.brass,1.3);
	rr(c,215,313,14,9,3,PALETTE.brass,1.4);
	if (pct >= 25) {
		c.strokeStyle = '#9BF4FF'; c.lineWidth = 3.2; c.beginPath(); c.moveTo(226,317); c.quadraticCurveTo(234,316,238,321); c.stroke();
		ell(c,239,321,7 + Math.sin(t * 5) * 1.5,3,'rgba(220,252,255,0.85)');
	}
	ell(c,s.cx,s.y + 92,46,11,'rgba(34,20,10,0.24)');
	rr(c,s.x + 6,s.y + 18,s.w - 12,74,10,'#D7C7A5',hov ? 2.8 : 2,hov ? '#FFE97D' : PALETTE.ink);
	c.fillStyle = PALETTE.terracotta;
	c.beginPath(); c.ellipse(s.cx,s.y + 20,44,14,0,Math.PI,Math.PI*2); c.closePath(); c.fill(); ink(c,2); c.stroke();
	rr(c,s.cx - 8,s.y + 3,16,7,3,PALETTE.brass,1.5);
	const gx = s.x + 16,gy = s.y + 26,gw = 44,gh = 56;
	rr(c,gx,gy,gw,gh,6,'#23323E',1.8);
	const fh = Math.max(4, ((gh - 4) * pct) / 100),fy = gy + gh - 2 - fh;
	const wg = c.createLinearGradient(gx,fy,gx,gy + gh);
	wg.addColorStop(0,'#82F2FF'); wg.addColorStop(0.45,PALETTE.aquaBright); wg.addColorStop(1,PALETTE.aquaDeep);
	rr(c,gx + 2,fy,gw - 4,fh,3,wg);
	c.strokeStyle = '#ECFFFF'; c.lineWidth = 1.6;
	c.beginPath(); c.moveTo(gx + 5,fy + 3); c.quadraticCurveTo(gx + gw * 0.5,fy + Math.sin(t * 4) * 2.5 + 3,gx + gw - 5,fy + 3); c.stroke();
	rr(c,s.x + 65,s.y + 44,22,9,3,PALETTE.brass,1.5);
	if (pct >= 80 || isStorm) {
		c.strokeStyle = isStorm ? '#DCF8FF' : '#9BF4FF'; c.lineWidth = isStorm ? 4 : 2.8;
		c.beginPath(); c.moveTo(s.x + 86,s.y + 49); c.quadraticCurveTo(s.x + 95,s.y + 56,s.x + 93,s.y + 84); c.stroke();
		if (isStorm) {
			ell(c,s.x + 92,s.y + 86,15 + Math.sin(t * 6) * 3,5.5,'rgba(182,246,255,0.78)');
			for (const [dx,dy] of [[-8,-6],[6,-9],[11,-3],[-3,-11]]) circ(c,s.x + 92 + dx,s.y + 84 + dy,2.2,'#E8FDFF');
		}
	}
	c.fillStyle = '#FFFDF5'; c.font = '900 11px "Trebuchet MS",sans-serif'; c.textAlign = 'center';
	c.fillText(`${pct}%`,gx + gw * 0.5,gy + gh * 0.56); c.textAlign = 'left';
	pill(c,s.cx,s.y + s.h - 6,isStorm && pct >= 95 ? '100% STORED [R]' : 'CISTERN [R]',isStorm ? '#0E5C7A' : '#18546E',isStorm ? '#8DF4FF' : '#65D9F2','#E8FCFF',8.5);
}
function drawBeekeeperHive(c,state,t) {
	const s = STATIONS.beehive,hov = state.hoverStationId === 'beehive';
	ell(c,s.cx,s.y + 92,36,9,'rgba(34,20,10,0.22)');
	rr(c,s.cx - 28,s.y + 78,56,12,4,'#CFC09E',1.7);
	for (const [lx,ly] of [[s.cx - 31,s.y + 82],[s.cx + 31,s.y + 82]]) {
		circ(c,lx,ly,7.5,'#4A8344',1.4); circ(c,lx - 2,ly - 5,3,'#A870DF'); circ(c,lx + 3,ly - 4,2.8,'#C898F5');
	}
	const hx = s.cx - 25,hy = s.y + 34,hw = 50;
	for (let i = 0; i < 3; i++) rr(c,hx,hy + i * 15,hw,14.5,3,i % 2 ? '#E8B750' : '#D49A32',hov ? 2.4 : 1.7,hov ? '#FFE97D' : PALETTE.ink);
	rr(c,s.cx - 11,hy + 36,22,5.5,2,'#2A1910');
	circ(c,s.cx,hy + 18,6,'#FFF0A0',1.4);
	c.fillStyle = '#C4552D'; c.beginPath(); c.moveTo(hx - 7,hy + 2); c.lineTo(s.cx,hy - 14); c.lineTo(hx + hw + 7,hy + 2); c.closePath(); c.fill(); ink(c,1.9); c.stroke();
	for (let i = 0; i < 3; i++) ell(c,s.cx + Math.cos(t * 3.4 + i * 2.2) * (17 + i * 4),hy + 8 + Math.sin(t * 4.2 + i * 1.9) * 12,3.8,2.5,'#FFD43B',1.2);
	pill(c,s.cx,s.y + s.h - 6,state.beeSwarmReady ? 'HIVE +25% [B]' : 'HIVE ACTIVE','#6E430A','#F7CB4D','#FFF5C4',8.5);
}
function drawCompostKiln(c,state,t) {
	const s = STATIONS.kiln,hov = state.hoverStationId === 'kiln';
	ell(c,s.cx,s.y + 78,42,10,'rgba(34,20,10,0.24)');
	rr(c,s.cx - 9,s.y + 10,18,14,3,'#B24724',1.7);
	c.fillStyle = '#CE5C33';
	c.beginPath(); c.arc(s.cx,s.y + 56,34,Math.PI,Math.PI*2); c.lineTo(s.cx + 34,s.y + 76); c.lineTo(s.cx - 34,s.y + 76); c.closePath(); c.fill();
	c.strokeStyle = hov ? '#FFE97D' : PALETTE.ink; c.lineWidth = hov ? 2.8 : 2; c.stroke();
	const gl = c.createRadialGradient(s.cx,s.y + 62,2,s.cx,s.y + 62,18);
	gl.addColorStop(0,state.kilnReady ? '#FFF094' : '#A66E38'); gl.addColorStop(0.55,state.kilnReady ? '#EE7E24' : '#5E381C'); gl.addColorStop(1,'#3D2212');
	c.fillStyle = gl;
	c.beginPath(); c.arc(s.cx,s.y + 64,15,Math.PI,Math.PI*2); c.lineTo(s.cx + 15,s.y + 76); c.lineTo(s.cx - 15,s.y + 76); c.closePath(); c.fill(); ink(c,1.7); c.stroke();
	c.strokeStyle = 'rgba(255,246,216,0.68)'; c.lineWidth = 2.2;
	for (const dx of [-5,4]) { const w = Math.sin(t * 2.8 + dx) * 3; c.beginPath(); c.moveTo(s.cx + dx,s.y + 10); c.quadraticCurveTo(s.cx + dx + w,s.y + 1,s.cx + dx - w,s.y - 6); c.stroke(); }
	pill(c,s.cx,s.y + s.h - 6,state.kilnReady ? 'KILN HUMUS [K]' : 'KILN BREWING','#4C2A14','#A8E66E','#E3FAD0',8.5);
}
function drawOliveArbor(c) {
	const s = STATIONS.arbor;
	ell(c,s.cx + 4,s.y + 68,92,24,'rgba(34,42,22,0.22)');
	rr(c,s.x + 68,s.y + 38,114,34,5,'#8F5732',1.9);
	rr(c,s.x + 72,s.y + 42,106,13,2,'#B57546',1.4);
	for (const [px,col] of [[86,'#C8562F'],[104,'#E07C50'],[124,'#DFA234'],[148,'#2B7D96']]) rr(c,s.x + px - 6,s.y + 30,12,13,3,col,1.5);
	rr(c,s.x + 26,s.y + 42,13,38,4,'#6D4B30',1.8);
	for (const [ox,oy,r,col] of [[22,38,20,PALETTE.olive],[48,35,21,PALETTE.oliveLight],[35,20,22,PALETTE.olive],[66,26,17,'#6F8E59'],[16,24,15,PALETTE.oliveLight]]) circ(c,s.x + ox,s.y + oy,r,col,1.6);
	for (const [dx,dy] of [[28,24],[44,30],[58,24],[34,38],[50,18]]) circ(c,s.x + dx,s.y + dy,2.5,'#2B3520');
	pill(c,s.x + 125,s.y + 82,'OLIVE ARBOR · SHADE','#2D4F2E','#9DD178','#EBF9DC',8.5);
}
export function drawCourtyardStations(c,state,t,isStorm) {
	// Tidy wooden compost & straw-mulch barrow + stepped flagstone path from Olive Arbor to T3
	ell(c,160,554,30,10,'rgba(34,20,10,0.22)');
	c.strokeStyle = '#6E4222'; c.lineWidth = 3.2; c.beginPath(); c.moveTo(126,544); c.lineTo(186,548); c.moveTo(126,552); c.lineTo(186,554); c.stroke();
	circ(c,188,552,9.5,'#54331E',1.8); circ(c,188,552,4,'#C9924A',1.2);
	rr(c,136,530,44,22,5,'#9C5E34',1.8);
	ell(c,158,530,19,8,'#4E2F1A',1.5); ell(c,164,528,11,5,'#DFB352',1.3);
	for (const [sx,sy,rx,ry] of [[150,582,16,8],[184,580,14,7.5],[206,568,12,7]]) ell(c,sx,sy,rx,ry,'#DECFA9',1.4,-0.15);
	drawRainCistern(c,state,t,isStorm);
	drawBeekeeperHive(c,state,t);
	drawCompostKiln(c,state,t);
	drawOliveArbor(c);
}
