// Quick-Schedule Heirloom Botanicals (Radish, Cress, Fennel, Snap Pea)
import { PALETTE } from './terrace-layout.js';
import { ink,circ,ell,drawLeaf } from './botanical-primitives.js';
export function drawRootCrop(c,id,def,ripe) {
	if (id === 'radish') {
		for (const [bx,by] of ripe ? [[-24,3],[-8,10],[8,2],[24,9],[1,-8]] : [[-16,5],[13,4],[-1,-5]]) {
			drawLeaf(c,bx,by - 7,17,6.4,-2.35,def.leaf,1.8); drawLeaf(c,bx,by - 7,19,7,-1.55,PALETTE.leafLight,1.8); drawLeaf(c,bx,by - 7,17,6.4,-0.75,def.leaf,1.8);
			const r = ripe ? 10.6 : 7; circ(c,bx,by,r,def.color);
			c.beginPath(); c.arc(bx,by + r * 0.42,r * 0.56,0,Math.PI); c.fillStyle = def.accent; c.fill();
			circ(c,bx,by,r,null,2.1);
		}
		return true;
	}
	if (id === 'cress') {
		for (const [hx,hy] of ripe ? [[-22,6],[0,8],[22,6],[-11,-5],[12,-5]] : [[-13,4],[12,4]]) {
			for (let i = 0; i < 6; i++) drawLeaf(c,hx,hy + 4,ripe ? 16 : 13,5.8,-Math.PI + (Math.PI * i) / 5,i % 2 ? def.accent : def.leaf,1.6);
			circ(c,hx,hy - (ripe ? 8 : 5),ripe ? 6.4 : 4.2,def.color,1.7);
		}
		return true;
	}
	if (id === 'fennel') {
		for (const [fx,fy] of ripe ? [[-21,7],[0,9],[21,7]] : [[-12,7],[12,7]]) {
			for (let i = -2; i <= 2; i++) drawLeaf(c,fx,fy - 11,ripe ? 19 : 14,3.6,-Math.PI/2 + i * 0.34,PALETTE.leafLight,1.5);
			ell(c,fx,fy,ripe ? 12.2 : 8.5,ripe ? 9.2 : 6.6,'#E8F0C4',2.1);
			if (ripe) circ(c,fx,fy - 22,6.2,def.accent,1.6);
		}
		return true;
	}
	if (id === 'pea') {
		c.fillStyle = '#BA824B'; ink(c,1.9);
		for (const tx of [-24,0,24]) { c.fillRect(tx - 2.6,-24,5.2,34); c.strokeRect(tx - 2.6,-24,5.2,34); }
		c.fillRect(-26,-15,52,4.2); c.strokeRect(-26,-15,52,4.2);
		for (const [lx,ly] of [[-22,-7],[-8,-14],[9,-11],[22,-6],[-14,5],[14,5]]) { drawLeaf(c,lx,ly,14,5.6,-0.5,def.leaf,1.6); drawLeaf(c,lx,ly,13,5.2,-2.5,PALETTE.leafLight,1.6); }
		for (const [px,py] of ripe ? [[-18,-3],[-5,3],[8,-4],[19,3],[0,-10]] : [[-12,-2],[11,-2]]) ell(c,px,py,ripe ? 8.8 : 6,ripe ? 4.4 : 3.2,ripe ? def.color : def.accent,1.8,0.55);
		return true;
	}
	return false;
}
