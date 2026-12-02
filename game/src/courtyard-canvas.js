// Living Mediterranean Hillside, Tuscan Horizon, Lush Ivy Retaining Walls & Wrought-Iron Lanterns
import { PALETTE,TIER_META,WORLD } from './terrace-layout.js';
import { MOOD_THEMES } from './weather-fronts.js';
import { ink,rr,circ,ell } from './botanical-primitives.js';
import { drawCourtyardStations } from './courtyard-stations.js';
function drawCypress(c,x,y,h,w) {
	c.beginPath(); c.moveTo(x,y - h); c.quadraticCurveTo(x + w,y - h * 0.45,x + w * 0.72,y);
	c.lineTo(x - w * 0.72,y); c.quadraticCurveTo(x - w,y - h * 0.45,x,y - h); c.closePath();
	c.fillStyle = PALETTE.cypress; c.fill(); ink(c,1.8); c.stroke();
	c.beginPath(); c.moveTo(x - 1,y - h * 0.88); c.quadraticCurveTo(x + w * 0.42,y - h * 0.45,x + w * 0.25,y - 4);
	c.lineTo(x - w * 0.15,y - 4); c.closePath(); c.fillStyle = PALETTE.cypressLight; c.fill();
}
function drawTierTag(c,x,y,txt) {
	rr(c,x,y,96,15,4,'rgba(34,24,18,0.86)');
	c.fillStyle = '#FAECC8'; c.font = '900 9px "Trebuchet MS",sans-serif'; c.textAlign = 'center';
	c.fillText(txt,x + 48,y + 10.5); c.textAlign = 'left';
}
function drawIvyCascade(c,x,yTop,bloom) {
	for (const dx of [-6,0,7]) {
		c.strokeStyle = '#255228'; c.lineWidth = 2.1;
		c.beginPath(); c.moveTo(x + dx,yTop + 4); c.quadraticCurveTo(x + dx + 8,yTop + 20,x + dx - 4,yTop + 37); c.stroke();
	}
	for (let i = 0; i < 6; i++) {
		const lx = x + (i % 2 ? 7 : -7) + (i % 3 - 1) * 3,ly = yTop + 8 + i * 5.2;
		ell(c,lx,ly,6.2,3.6,i % 2 ? '#5EA64A' : '#3A7938',1.1,i % 2 ? 0.5 : -0.5,'#1D3D1F');
	}
	if (bloom) { circ(c,x + 3,yTop + 15,3.4,PALETTE.bougainvillea); circ(c,x - 4,yTop + 24,3.2,PALETTE.bougainvilleaLight); }
}
function drawRetainingWall(c,wall,idx,isDark) {
	const { yTop,yBot } = wall,h = yBot - yTop;
	const sh = c.createLinearGradient(0,yBot,0,yBot + 24);
	sh.addColorStop(0,isDark ? 'rgba(8,10,28,0.62)' : 'rgba(54,32,14,0.38)'); sh.addColorStop(1,'rgba(54,32,14,0)');
	c.fillStyle = sh; c.fillRect(212,yBot,WORLD.width - 212,24);
	const wg = c.createLinearGradient(0,yTop,0,yBot);
	wg.addColorStop(0,'#D7C39B'); wg.addColorStop(0.55,'#B3976C'); wg.addColorStop(1,'#8A6F49');
	c.fillStyle = wg; c.fillRect(212,yTop,WORLD.width - 212,h);
	c.strokeStyle = 'rgba(34,24,18,0.34)'; c.lineWidth = 1.5; c.beginPath();
	c.moveTo(212,yTop + h * 0.52); c.lineTo(WORLD.width,yTop + h * 0.52);
	for (let x = 236; x < WORLD.width; x += 62) { c.moveTo(x,yTop + 6); c.lineTo(x,yTop + h * 0.52); c.moveTo(x + 31,yTop + h * 0.52); c.lineTo(x + 31,yBot); }
	c.stroke();
	c.fillStyle = '#D67C4D'; c.fillRect(212,yTop,WORLD.width - 212,6);
	ink(c,2); c.beginPath(); c.moveTo(212,yTop); c.lineTo(WORLD.width,yTop); c.moveTo(212,yBot); c.lineTo(WORLD.width,yBot); c.stroke();
	for (const sx of [212,688,764,1254]) {
		const sw = sx === 212 || sx === 1254 ? 20 : 28;
		for (let s = 0; s < 3; s++) { c.fillStyle = s % 2 ? '#E3D6BA' : '#CFC0A0'; c.fillRect(sx,yTop + 4 + s * 10,sw,10); ink(c,1.5); c.strokeRect(sx,yTop + 4 + s * 10,sw,10); }
	}
	const ivies = [[258,1],[388,0],[548,1],[868,0],[1048,1],[1192,0]];
	for (const [ix,bl] of ivies) drawIvyCascade(c,ix,yTop,bl);
	c.fillStyle = idx === 1 ? '#4E8B42' : '#65964B';
	for (const mx of [248,422,604,896,1082,1218]) { c.beginPath(); c.ellipse(mx,yBot - 2,11,4.8,0,Math.PI,Math.PI*2); c.fill(); }
	drawTierTag(c,1150,yBot - 16,TIER_META[idx + 1].short);
}
function drawFlagstones(c) {
	c.fillStyle = '#EFE0BC'; c.fillRect(0,WORLD.wallBottom,WORLD.width,WORLD.tiers[0].floorTop - WORLD.wallBottom);
	for (let i = 0; i < WORLD.tiers.length; i++) {
		const t = WORLD.tiers[i],m = TIER_META[i],g = c.createLinearGradient(0,t.floorTop,0,t.floorBot);
		g.addColorStop(0,m.color); g.addColorStop(1,m.tile); c.fillStyle = g; c.fillRect(0,t.floorTop,WORLD.width,t.floorBot - t.floorTop);
		c.strokeStyle = i === 2 ? 'rgba(42,66,46,0.18)' : 'rgba(84,54,28,0.16)'; c.lineWidth = 1.3;
		for (let row = 0,y = t.floorTop; y < t.floorBot; row++,y += 28) {
			c.beginPath(); c.moveTo(0,y); c.lineTo(WORLD.width,y); c.stroke();
			for (let x = (row % 2) * 32 + i * 14; x < WORLD.width; x += 64) {
				if ((x + row * 19) % 5 === 0) { c.fillStyle = i === 2 ? 'rgba(130,148,110,0.22)' : 'rgba(255,244,214,0.18)'; c.fillRect(x + 2,y + 2,60,24); }
				c.beginPath(); c.moveTo(x,y); c.lineTo(x,Math.min(t.floorBot,y + 28)); c.stroke();
			}
		}
	}
	c.fillStyle = '#9EA787'; c.fillRect(0,702,WORLD.width,98);
}
function drawIronLantern(c,lx,ly,glowR,pulse) {
	const g = c.createRadialGradient(lx,ly + 8,4,lx,ly + 8,glowR + pulse);
	g.addColorStop(0,'rgba(255,232,135,0.88)'); g.addColorStop(0.38,'rgba(248,150,48,0.34)'); g.addColorStop(1,'rgba(248,140,36,0)');
	circ(c,lx,ly + 8,glowR + pulse,g);
	c.strokeStyle = '#1E1510'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(lx,ly - 8); c.lineTo(lx,ly); c.stroke();
	c.fillStyle = '#2B211A'; c.beginPath(); c.moveTo(lx - 9,ly + 1); c.lineTo(lx,ly - 5); c.lineTo(lx + 9,ly + 1); c.closePath(); c.fill();
	rr(c,lx - 6,ly + 1,12,14,3,'#FFC94B',1.8,'#241812');
	ell(c,lx,ly + 8,3.2,4.5,'#FFF8D4');
	rr(c,lx - 7.5,ly + 14.5,15,3,1.5,'#2B211A');
}
export function drawLanternOverlay(c,state,t) {
	const mood = MOOD_THEMES[state.mood] || MOOD_THEMES.golden;
	if (!mood.lanterns) return;
	const gr = mood.storm ? 92 : 56;
	for (const [lx,ly] of [[230,102],[440,102],[652,102],[828,102],[1040,102],[1240,102]]) drawIronLantern(c,lx,ly,gr,Math.sin(t * 2.4 + lx) * 4);
	for (const [lx,ly] of [[230,316],[702,316],[778,316],[1258,316],[230,478],[702,478],[778,478],[1258,478]]) drawIronLantern(c,lx,ly,mood.storm ? 82 : 48,Math.cos(t * 2.2 + ly) * 3);
}
export function drawCourtyardBackdrop(c,state,t) {
	const mood = MOOD_THEMES[state.mood] || MOOD_THEMES.golden;
	const sky = c.createLinearGradient(0,0,0,WORLD.wallBottom);
	sky.addColorStop(0,mood.skyTop); sky.addColorStop(1,mood.skyBot); c.fillStyle = sky; c.fillRect(0,0,WORLD.width,WORLD.wallBottom);
	if (mood.storm) {
		for (const [cx,cy,rx,ry] of [[180,72,160,34],[470,66,200,38],[830,64,210,40],[1130,74,175,34]]) {
			ell(c,cx,cy,rx,ry,'rgba(18,26,56,0.84)'); ell(c,cx,cy + ry * 0.45,rx * 0.85,ry * 0.28,'rgba(245,168,90,0.22)');
		}
		c.strokeStyle = 'rgba(220,242,255,0.65)'; c.lineWidth = 2; c.beginPath(); c.moveTo(960,52); c.lineTo(948,72); c.lineTo(958,74); c.lineTo(944,92); c.stroke();
	} else {
		ell(c,360,114,260,44,'#8EAE76'); ell(c,920,112,310,48,'#7DA168'); ell(c,640,118,280,36,'#9BB882');
	}
	for (const [cx,cy,h,w] of [[242,102,64,12],[272,102,48,9],[588,102,70,13],[888,102,68,13],[1110,102,64,12],[1226,102,76,15]]) drawCypress(c,cx,cy,h,w);
	c.fillStyle = '#E8D5B0'; c.fillRect(0,94,WORLD.width,24);
	for (let x = -4; x < WORLD.width + 20; x += 32) rr(c,x,84,30,15,[7,7,2,2],Math.floor(x / 32) % 2 ? PALETTE.terracotta : PALETTE.terracottaLight,1.8);
	ink(c,2.2); c.beginPath(); c.moveTo(0,WORLD.wallBottom); c.lineTo(WORLD.width,WORLD.wallBottom); c.stroke();
	for (const [bx,by,r,col] of [[1255,100,15,PALETTE.cypress],[1226,108,13,PALETTE.cypressLight],[1246,112,9,PALETTE.bougainvillea],[1218,116,8,PALETTE.bougainvilleaLight],[1262,122,8,PALETTE.bougainvillea]]) circ(c,bx,by,r,col,1.8);
	drawFlagstones(c);
	drawTierTag(c,1064,150,TIER_META[0].short);
	for (let i = 0; i < WORLD.walls.length; i++) drawRetainingWall(c,WORLD.walls[i],i,mood.lanterns);
	drawCourtyardStations(c,state,t,mood.storm);
	if (mood.sunbeams) {
		c.fillStyle = mood.sunbeams;
		for (let x = 230; x < 1260; x += 175) { c.beginPath(); c.moveTo(x,WORLD.wallBottom); c.lineTo(x + 52,WORLD.wallBottom); c.lineTo(x - 36,706); c.lineTo(x - 88,706); c.closePath(); c.fill(); }
	}
	for (const [px,py,col,fl] of [[282,144,'#44823B','#F6B83B'],[458,144,'#56904A','#EE7190'],[1024,144,'#4A8247','#B276E6'],[1192,144,'#44823B','#F6B83B']]) {
		c.fillStyle = PALETTE.terracotta; c.beginPath(); c.moveTo(px - 15,py); c.lineTo(px + 15,py); c.lineTo(px + 11,py + 20); c.lineTo(px - 11,py + 20); c.closePath(); c.fill(); ink(c,1.8); c.stroke();
		circ(c,px - 6,py - 8,11,col,1.6); circ(c,px + 6,py - 7,11,'#5D9B50',1.6); circ(c,px,py - 14,11,col,1.6);
		circ(c,px - 5,py - 12,3.2,fl); circ(c,px + 6,py - 8,3.2,fl); circ(c,px,py - 17,2.8,fl);
	}
}
