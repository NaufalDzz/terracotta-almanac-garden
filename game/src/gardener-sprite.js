// Hero Mediterranean Gardener Sprite & Brass Watering Can
import { PALETTE,getBedRect } from './terrace-layout.js';
import { ink,rr,circ,ell } from './botanical-primitives.js';
export function drawGardener(c,state,t) {
	const g = state.gardener,pouring = g.action === 'water' && g.targetBedId >= 0,bob = Math.sin(t * 3.6) * 1.6,dir = g.facing || 1;
	c.save(); c.translate(g.x,g.y + bob);
	ell(c,0,26,20,7.5,'rgba(34,24,18,0.34)');
	rr(c,-11,14,9,12,4,'#57331E',2); rr(c,2,14,9,12,4,'#57331E',2);
	rr(c,-14,-8,28,25,7,'#C8562F',2); rr(c,-9,-2,18,18,4,'#F7EFE0',2); c.strokeRect(-4,4,8,6);
	circ(c,0,-16,11.5,'#E8B88E',2.1); ell(c,0,-24,23,7.2,'#ECC45A',2.1);
	c.beginPath(); c.arc(0,-26,12.5,Math.PI,0); c.fillStyle = '#E0B243'; c.fill(); ink(c,2.1); c.stroke();
	c.fillStyle = '#3B6F42'; c.fillRect(-12,-28,24,4); c.strokeRect(-12,-28,24,4);
	c.save(); c.translate(dir * 20,2); c.scale(dir,1); c.rotate(pouring ? 0.42 : -0.08);
	c.beginPath(); c.arc(-8,-4,9,Math.PI * 0.4,Math.PI * 1.75); ink(c,3.3); c.strokeStyle = PALETTE.brassDark; c.stroke();
	rr(c,-10,-9,22,19,5,PALETTE.brass,2.1); c.fillStyle = PALETTE.brassHi; c.fillRect(-5,-6,5,13);
	c.beginPath(); c.moveTo(11,2); c.lineTo(27,-7); c.lineTo(29,-2); c.lineTo(11,7); c.closePath(); c.fillStyle = PALETTE.brass; c.fill(); ink(c,2); c.stroke();
	ell(c,29,-5,4.2,6.2,'#E07A48',2,-0.45); c.restore(); c.restore();
	if (pouring) {
		const bed = state.beds[g.targetBedId]; if (!bed) return;
		const r = getBedRect(bed.col,bed.row),sx = g.x + dir * 48,sy = g.y + bob + 8;
		c.save();
		for (let i = -2; i <= 2; i++) {
			c.strokeStyle = i % 2 === 0 ? '#9DF2FF' : PALETTE.aquaBright; c.lineWidth = i === 0 ? 3.2 : 2.1; c.setLineDash([7,5]); c.lineDashOffset = -t * 52 + i * 3;
			c.beginPath(); c.moveTo(sx,sy); c.quadraticCurveTo((sx + r.cx) * 0.5,sy - 8 + i * 3,r.cx + i * 7,r.cy + 4); c.stroke();
		}
		c.setLineDash([]);
		for (let k = 0; k < 2; k++) { const rad = 11 + ((t * 24 + k * 14) % 24); ell(c,r.cx,r.cy + 4,rad,rad * 0.42,null,2,0,'#C9F8FF'); }
		c.restore();
	}
}
