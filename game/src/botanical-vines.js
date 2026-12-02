// Regrow Vine Botanicals (Sun-Tomato, Sweet Basil, Eggplant, Pepper)
import { PALETTE } from './terrace-layout.js';
import { ink,rr,circ,ell,drawLeaf } from './botanical-primitives.js';
export function drawVineCrop(c,id,def,ripe) {
	if (id === 'tomato') {
		c.fillStyle = '#B87F49'; ink(c,1.9); c.fillRect(-23,-24,5,34); c.strokeRect(-23,-24,5,34); c.fillRect(18,-24,5,34); c.strokeRect(18,-24,5,34);
		for (const [lx,ly] of [[-17,-11],[0,-15],[16,-11],[-19,3],[0,2],[19,3]]) { drawLeaf(c,lx,ly,16,6.6,-2.3,def.leaf,1.7); drawLeaf(c,lx,ly,15,6.2,-0.7,PALETTE.leafLight,1.7); }
		for (const [fx,fy] of ripe ? [[-21,-2],[-9,7],[4,-4],[18,4],[-5,-13],[14,-12]] : [[-13,-1],[11,1],[0,-10]]) {
			const r = ripe ? 8.6 : 5.4; circ(c,fx,fy,r,ripe ? def.color : '#8DC255',2); circ(c,fx - r * 0.3,fy - r * 0.28,r * 0.25,'#FFBC9E');
		}
		return true;
	}
	if (id === 'basil') {
		for (const [bx,by] of ripe ? [[-21,5],[0,8],[21,5],[-10,-5],[11,-5]] : [[-12,4],[12,4],[0,-3]]) {
			for (let i = 0; i < 5; i++) drawLeaf(c,bx,by + 3,ripe ? 17.5 : 13.5,7.6,-Math.PI + (Math.PI * (i + 0.5)) / 5,i % 2 ? def.accent : def.color,1.8);
		}
		if (ripe) for (const [fx,fy] of [[-12,-16],[1,-19],[14,-16]]) ell(c,fx,fy,4.2,6.5,'#FFF7DE',1.6);
		return true;
	}
	if (id === 'eggplant') {
		for (const [lx,ly] of [[-18,-7],[0,-11],[18,-7]]) { drawLeaf(c,lx,ly,19,8.2,-2.35,def.leaf,1.7); drawLeaf(c,lx,ly,19,8.2,-0.75,PALETTE.leafLight,1.7); }
		for (const [fx,fy] of ripe ? [[-20,6],[-7,10],[7,5],[20,9]] : [[-12,7],[12,7]]) {
			ell(c,fx,fy,ripe ? 8.2 : 5.8,ripe ? 12.2 : 8.5,def.color,2.1,0.14);
			ell(c,fx - 2.6,fy - 3.2,2.2,4.6,def.accent,0,0.15);
			drawLeaf(c,fx,fy - (ripe ? 10 : 7),8,4.5,-1.55,def.leaf,1.5);
		}
		return true;
	}
	if (id === 'pepper') {
		for (const [lx,ly] of [[-17,-10],[0,-13],[17,-10]]) { drawLeaf(c,lx,ly,17,6.6,-2.4,def.leaf,1.7); drawLeaf(c,lx,ly,17,6.6,-0.7,PALETTE.leafLight,1.7); }
		for (const [fx,fy] of ripe ? [[-20,4],[-6,8],[7,3],[20,8],[0,-6]] : [[-12,4],[12,4]]) {
			rr(c,fx - (ripe ? 7.4 : 5),fy - (ripe ? 8.6 : 6),ripe ? 14.8 : 10,ripe ? 16.5 : 12,5.5,ripe ? def.color : '#83BC51',2);
			circ(c,fx - 2.5,fy - 2.6,2.3,def.accent);
		}
		return true;
	}
	return false;
}
