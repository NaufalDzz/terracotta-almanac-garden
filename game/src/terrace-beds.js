// Sculpted Raised Terracotta-Rimmed Loam Beds,Distinct Wet vs Dry-Aroma Soil,Clean Bee Arcs & Blight
import { PALETTE,STATIONS,getBedRect } from './terrace-layout.js';
import { CROPS,getCropStage,getAffinityBonus } from './crop-catalog.js';
import { collectActiveSynergyArcs,isBedWardedByMarigold } from './companion-synergy.js';
import { drawBotanicalCrop } from './botanical-blooms.js';
import { drawDripOlla,rr,circ,ell,pill } from './botanical-primitives.js';
function drawSoilTexture(c,bed,r) {
	const ix = r.x + 9,iy = r.y + 9,iw = r.w - 18,ih = r.h - 21;
	const sg = c.createLinearGradient(ix,iy,ix,iy + ih);
	if (bed.hasOlla) { sg.addColorStop(0,'#A3764A'); sg.addColorStop(1,'#78502E'); }
	else if (bed.moisture >= 74) { sg.addColorStop(0,'#442615'); sg.addColorStop(1,'#261309'); }
	else if (bed.moisture >= 58) { sg.addColorStop(0,'#6E4427'); sg.addColorStop(1,'#4A2B16'); }
	else { sg.addColorStop(0,'#BD8B54'); sg.addColorStop(1,'#926134'); }
	rr(c,ix,iy,iw,ih,5,sg);
	for (let fy = iy + 13; fy < iy + ih - 8; fy += 15) {
		c.strokeStyle = bed.moisture < 58 ? 'rgba(255,235,195,0.28)' : 'rgba(255,210,165,0.14)'; c.lineWidth = 1.6;
		c.beginPath(); c.moveTo(ix + 7,fy - 1.5); c.quadraticCurveTo(ix + iw * 0.5,fy - 3,ix + iw - 7,fy - 1.5); c.stroke();
		c.strokeStyle = 'rgba(18,8,4,0.38)'; c.lineWidth = 1.8;
		c.beginPath(); c.moveTo(ix + 7,fy + 1); c.quadraticCurveTo(ix + iw * 0.5,fy - 0.5,ix + iw - 7,fy + 1); c.stroke();
	}
	if (bed.moisture < 58 && !bed.hasOlla) {
		c.strokeStyle = 'rgba(72,42,18,0.42)'; c.lineWidth = 1.4; c.beginPath();
		c.moveTo(ix + 16,iy + 14); c.lineTo(ix + 28,iy + 26); c.lineTo(ix + 21,iy + 40); c.moveTo(ix + iw - 26,iy + 18); c.lineTo(ix + iw - 15,iy + 32); c.stroke();
	} else if (bed.moisture >= 72 && !bed.hasOlla) {
		for (const [dx,dy] of [[22,14],[iw - 22,18],[iw * 0.5,ih - 12]]) ell(c,ix + dx,iy + dy,6,2.2,'rgba(148,236,255,0.34)');
	}
	if (bed.mulchDays > 0) {
		c.strokeStyle = PALETTE.soilMulch; c.lineWidth = 2.2; c.lineCap = 'round';
		for (let i = 0; i < 8; i++) { const mx = ix + 10 + (i % 4) * 28,my = iy + 12 + Math.floor(i / 4) * 36; c.beginPath(); c.moveTo(mx,my); c.lineTo(mx + 13,my + (i % 2 ? 4 : -4)); c.stroke(); }
	}
	if (bed.fertility >= 80 && !bed.hasOlla) for (const [dx,dy] of [[16,11],[iw - 19,15],[22,ih - 10],[iw - 24,ih - 10]]) circ(c,ix + dx,iy + dy,2.3,'rgba(148,218,100,0.44)');
}
function drawMicroGauges(c,bed,r) {
	const gy = r.y + r.h - 10,bw = (r.w - 28) * 0.5,fx = r.x + r.w - 10 - bw;
	rr(c,r.x + 10,gy,bw,5.5,2.5,'#332016'); c.fillStyle = bed.moisture < 30 ? '#EB783B' : PALETTE.aquaBright; c.fillRect(r.x + 11,gy + 1,Math.max(2, ((bw - 2) * bed.moisture) / 100),3.5);
	rr(c,fx,gy,bw,5.5,2.5,'#332016'); c.fillStyle = bed.fertility >= 78 ? '#7AD957' : '#D9A738'; c.fillRect(fx + 1,gy + 1,Math.max(2, ((bw - 2) * bed.fertility) / 100),3.5);
}
function drawBeeFlightArcs(c,state,time) {
	const hive = STATIONS.beehive,targets = state.beds.filter((b) => b.pollinated && b.crop && b.col <= 2).slice(0,2);
	for (let i = 0; i < targets.length; i++) {
		const r = getBedRect(targets[i].col,targets[i].row),sx = hive.cx + 10,sy = hive.y + 32;
		const tx = r.cx - 10,ty = r.y + 18,cx = (sx + tx) * 0.5 - 12,cy = Math.min(sy,ty) - 34;
		c.save(); c.strokeStyle = 'rgba(255,226,102,0.85)'; c.lineWidth = 2.1; c.setLineDash([5,6]); c.lineDashOffset = -time * 24;
		c.beginPath(); c.moveTo(sx,sy); c.quadraticCurveTo(cx,cy,tx,ty); c.stroke(); c.setLineDash([]);
		const t = ((time * 0.28 + i * 0.37) % 0.72) + 0.18,mt = 1 - t;
		const bx = mt * mt * sx + 2 * mt * t * cx + t * t * tx,by = mt * mt * sy + 2 * mt * t * cy + t * t * ty;
		ell(c,bx - 2,by - 4,4,2.2,'rgba(255,255,255,0.88)',0,-0.4); ell(c,bx + 3,by - 4,4,2.2,'rgba(255,255,255,0.88)',0,0.4);
		ell(c,bx,by,5.4,3.5,'#FFD43B',1.3); c.restore();
		if (i === 0) pill(c,r.cx,r.y - 6,'+25% POLLINATED','#6E4208','#FFE169','#FFF8CF');
	}
}
function drawSynergyArcs(c,state,time) {
	const arcs = collectActiveSynergyArcs(state.beds).slice(0,3);
	for (let i = 0; i < arcs.length; i++) {
		const a = arcs[i],r1 = getBedRect(a.from.col,a.from.row),r2 = getBedRect(a.to.col,a.to.row),horiz = a.from.row === a.to.row;
		const mx = (r1.cx + r2.cx) * 0.5,my = (r1.cy + r2.cy) * 0.5 + (horiz ? 22 : 0);
		c.save(); c.strokeStyle = a.color; c.lineWidth = 2.6; c.setLineDash([6,4]); c.lineDashOffset = -time * 18;
		c.beginPath(); c.moveTo(r1.cx,r1.cy + (horiz ? 10 : 0)); c.quadraticCurveTo(mx,my + (horiz ? 10 : 0),r2.cx,r2.cy + (horiz ? 10 : 0)); c.stroke(); c.setLineDash([]);
		circ(c,r1.cx,r1.cy + (horiz ? 10 : 0),3.8,a.color,1.4); circ(c,r2.cx,r2.cy + (horiz ? 10 : 0),3.8,a.color,1.4);
		if (i < 2) pill(c,horiz ? mx : mx - 14,horiz ? my + 7 : Math.max(r1.y,r2.y) + 18,a.tag,'#2B1F14',a.color);
		c.restore();
	}
	if (!state.sluices.east) {
		const sb = state.beds.find((b) => b.row === 0 && b.col >= 4 && b.crop && getAffinityBonus(b.crop.id,b.moisture).mult > 1.15);
		if (sb) { const sr = getBedRect(sb.col,sb.row); pill(c,sr.cx,sr.y - 6,'DRY AROMA +20%','#57287A','#F9DA78','#FFF6CC'); }
	}
}
export function drawTerraceBeds(c,state,time) {
	for (const bed of state.beds) {
		const r = getBedRect(bed.col,bed.row),stage = bed.crop ? getCropStage(bed.crop.id,bed.crop.age) : -1;
		const ripe = stage === 4,sel = state.selectedBedId === bed.id,hov = state.hoverBedId === bed.id;
		rr(c,r.x + 4,r.y + 6,r.w,r.h,10,'rgba(38,20,10,0.3)');
		const rg = c.createLinearGradient(r.x,r.y,r.x,r.y + r.h);
		rg.addColorStop(0,ripe ? '#E69F3E' : PALETTE.rimTop); rg.addColorStop(0.55,ripe ? '#C47722' : PALETTE.terracotta); rg.addColorStop(1,ripe ? '#8C4D14' : PALETTE.rimSide);
		rr(c,r.x,r.y,r.w,r.h,10,rg,sel || hov || bed.blighted ? 3 : ripe ? 2.5 : 1.9,sel ? '#FFF08A' : bed.blighted ? '#FF4C4C' : ripe ? '#FFE066' : '#5E2712');
		rr(c,r.x + 2.5,r.y + 2.5,r.w - 5,r.h - 5,8,null,1.5,ripe ? 'rgba(255,244,185,0.65)' : 'rgba(248,186,146,0.48)');
		c.strokeStyle = 'rgba(72,28,12,0.32)'; c.lineWidth = 1.2;
		for (const bx of [r.x + 36,r.x + 72,r.x + 108]) { c.beginPath(); c.moveTo(bx,r.y + 1); c.lineTo(bx,r.y + 8); c.moveTo(bx,r.y + r.h - 8); c.lineTo(bx,r.y + r.h - 1); c.stroke(); }
		drawSoilTexture(c,bed,r);
		if (ripe) { const h = c.createRadialGradient(r.cx,r.cy - 2,6,r.cx,r.cy - 2,54); h.addColorStop(0,'rgba(255,234,132,0.32)'); h.addColorStop(1,'rgba(255,234,132,0)'); ell(c,r.cx,r.cy - 2,56,36,h); }
		if (bed.crop?.id === 'marigold') { const w = c.createRadialGradient(r.cx,r.cy,8,r.cx,r.cy,58); w.addColorStop(0,'rgba(255,190,62,0.3)'); w.addColorStop(1,'rgba(255,170,40,0)'); ell(c,r.cx,r.cy,62,42,w); }
		if (bed.hasOlla) { drawDripOlla(c,r.cx,r.cy - 3,time); pill(c,r.cx,r.y + r.h - 17,'DRIP OLLA · +42%','rgba(34,24,18,0.88)','#62D8F2','#B8F3FF'); }
		else if (bed.crop) {
			drawBotanicalCrop(c,bed.crop.id,stage,r.cx,r.cy - 2,1.22,Math.sin(time * 2.1 + bed.id * 0.9));
			if (!ripe) {
				rr(c,r.x + r.w - 37,r.y + 4,32,15,4,'rgba(250,243,227,0.95)',1.3);
				c.fillStyle = PALETTE.ink; c.font = '900 9.4px "Trebuchet MS",sans-serif'; c.textAlign = 'center';
				c.fillText(`${bed.crop.age}/${CROPS[bed.crop.id].days}d`,r.x + r.w - 21,r.y + 14.5); c.textAlign = 'left';
			}
		}
		if (bed.blighted && !isBedWardedByMarigold(state.beds,bed)) {
			const bg = c.createRadialGradient(r.cx,r.cy,6,r.cx,r.cy,56); bg.addColorStop(0,'rgba(255,44,36,0.38)'); bg.addColorStop(1,'rgba(255,44,36,0)'); ell(c,r.cx,r.cy,58,38,bg);
			for (let i = 0; i < 11; i++) circ(c,r.cx + Math.cos(time * 4.5 + i * 0.9) * (16 + (i % 3) * 14),r.cy - 4 + Math.sin(time * 5.2 + i * 1.3) * 16,3.6,'#FF3228',1.2,'#380908');
			pill(c,r.cx,r.y - 6,'APHID BLIGHT! -30%','#8A1414','#FF988E','#FFF0EE');
		}
		if (!bed.hasOlla) drawMicroGauges(c,bed,r);
		if (state.gardener.action === 'water' && state.gardener.targetBedId === bed.id) {
			c.save(); c.setLineDash([5,4]); c.strokeStyle = '#9BF0FF'; c.lineWidth = 2.4; c.strokeRect(r.x + 6,r.y + 6,r.w - 12,r.h - 12); c.restore();
			pill(c,r.x + 54,r.y - 6, `WATERING · ${bed.moisture}%`,'#146282','#A8F2FF','#FFFFFF');
		}
	}
	drawSynergyArcs(c,state,time);
	drawBeeFlightArcs(c,state,time);
}
