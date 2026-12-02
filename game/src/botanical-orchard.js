// Wards & Orchard Botanicals (Marigold, Rosemary, Crimson Fig, Blood-Orange)
import { PALETTE } from './terrace-layout.js';
import { ink,circ,drawLeaf } from './botanical-primitives.js';
export function drawOrchardCrop(c,id,def,ripe) {
	if (id === 'marigold') {
		for (const [lx,ly] of [[-22,6],[0,8],[22,6],[-11,-3],[11,-3]]) { drawLeaf(c,lx,ly + 4,15,5.2,-2.3,def.leaf,1.5); drawLeaf(c,lx,ly + 4,15,5.2,-0.8,PALETTE.leafLight,1.5); }
		for (const [bx,by] of ripe ? [[-21,-2],[-7,5],[7,-6],[21,1],[-1,-13]] : [[-12,0],[12,0],[0,-8]]) {
			const r = ripe ? 9.6 : 6.6;
			for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; circ(c,bx + Math.cos(a) * r * 0.5,by + Math.sin(a) * r * 0.5,r * 0.55,i % 2 ? def.accent : def.color); }
			circ(c,bx,by,r * 0.92,null,1.7); circ(c,bx,by,r * 0.38,'#FFF099');
		}
		return true;
	}
	if (id === 'rosemary') {
		for (const sx of ripe ? [-24,-12,0,12,24] : [-14,0,14]) {
			c.strokeStyle = '#6E4B32'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(sx,14); c.lineTo(sx * 0.85,-18); c.stroke();
			for (let j = -14; j <= 8; j += 7) { drawLeaf(c,sx * 0.92,j,10,2.8,-2.45,def.color,1.2); drawLeaf(c,sx * 0.92,j,10,2.8,-0.65,'#7BA88E',1.2); }
			if (ripe) circ(c,sx * 0.85,-18,4.2,def.accent,1.3);
		}
		return true;
	}
	if (id === 'fig') {
		for (const [lx,ly] of [[-20,-8],[0,-14],[20,-8],[-12,4],[12,4]]) { drawLeaf(c,lx,ly,19,8.8,-2.35,def.leaf,1.6); drawLeaf(c,lx,ly,18,8.4,-0.75,PALETTE.leafLight,1.6); }
		for (const [fx,fy] of ripe ? [[-19,5],[-6,9],[8,4],[20,8],[0,-5]] : [[-12,6],[12,6]]) {
			const r = ripe ? 8.8 : 6.2; c.beginPath(); c.moveTo(fx,fy - r * 1.3);
			c.bezierCurveTo(fx + r * 1.1,fy - r * 0.3,fx + r * 1.1,fy + r,fx,fy + r);
			c.bezierCurveTo(fx - r * 1.1,fy + r,fx - r * 1.1,fy - r * 0.3,fx,fy - r * 1.3);
			c.fillStyle = ripe ? def.color : '#6B9949'; c.fill(); ink(c,1.9); c.stroke();
			if (ripe) circ(c,fx + 2,fy + 2,3.2,def.accent);
		}
		return true;
	}
	if (id === 'citrus') {
		c.fillStyle = '#75492B'; ink(c,1.7); c.fillRect(-4,-4,8,18); c.strokeRect(-4,-4,8,18);
		for (const [lx,ly,a,col] of [[-24,-4,-2.5,def.leaf],[24,-4,-0.6,def.leaf],[-16,-15,-2.1,'#468E48'],[16,-15,-1,'#468E48'],[0,-19,-1.55,PALETTE.leafLight],[-22,6,-2.7,'#3C7E40'],[22,6,-0.4,'#3C7E40']]) drawLeaf(c,lx,ly,19,7.8,a,col,1.6);
		for (const [cx,cy,r,col] of [[-14,-7,13,def.leaf],[14,-7,13,'#3B7C42'],[0,-12,14,'#488E4A']]) circ(c,cx,cy,r,col,1.6);
		for (const [ox,oy] of ripe ? [[-17,-4],[-4,-14],[14,-8],[18,3],[-10,5],[4,2]] : [[-14,-7],[14,-6],[0,-13],[-5,4],[9,5]]) {
			const r = ripe ? 7.6 : 5.8; circ(c,ox,oy,r,ripe ? def.color : '#E89B38',1.7);
			circ(c,ox + 1.8,oy + 1.6,r * 0.45,ripe ? def.accent : '#C95A22'); circ(c,ox - 2,oy - 2,2,'#FFF2B8');
		}
		if (!ripe) for (const [bx,by] of [[-20,-12],[18,-13],[4,-2]]) circ(c,bx,by,3.6,'#FFF9E6',1.2);
		return true;
	}
	return false;
}
