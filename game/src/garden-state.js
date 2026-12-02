// Central Playable Garden State,Rain-Cistern,Beehive,Compost Kiln & Action Controller
import { STATIONS,WORLD,getBedRect } from './terrace-layout.js';
import { CROPS,CROP_ORDER,getCropStage } from './crop-catalog.js';
import { SLUICE_GATES,createInitialSluices,applySluiceFlush } from './terrace-aqueduct.js';
import { getOrthogonalNeighbors } from './companion-synergy.js';
import { createInitialBeds,computeHarvestValue } from './soil-microbiome.js';
import { buildSeasonForecast,getCropMarketMultiplier } from './weather-fronts.js';
import { getWagerForDay,applyWagerChoice } from './almanac-wager.js';
import { createSeasonContracts,recordContractHarvest } from './season-orders.js';
import { getCrateBreakdown,sellHarvestCrate,buyCourtyardUpgrade,claimOrderReward,advanceGardenDay } from './harvest-fair.js';
import { audio } from './audio-foley.js';
export function mulberry32(s) {
	let a = s >>> 0;
	return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15),1 | a); t = (t + Math.imul(t ^ (t >>> 7),61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export class GardenState {
	constructor(seed = 1) {
		Object.assign(this,{
			seed,rng: mulberry32(seed * 7919 + 41),day: 1,gold: 185,totalGoldEarned: 185,dayGoldEarned: 0,totalHarvests: 0,canWater: 8,canMax: 8,cisternWater: 72,kilnReady: true,beeSwarmReady: true,selectedTool: 'water',selectedSeed: 'radish',seedFilter: 'mix',selectedBedId: 4,hoverBedId: -1,hoverSluiceId: null,hoverStationId: null,mood: 'golden',modal: null,activeWager: null,resolvedWagers: [],saffronWagerBonus: 0,forecast: buildSeasonForecast(seed),sluices: createInitialSluices(),upgrades: { pressureWheel: false,cisternSpillway: false,pollinatorHive: false,roseSpout: false },contracts: createSeasonContracts(),seeds: { radish: 4,cress: 2,fennel: 2,pea: 2,tomato: 2,basil: 2,marigold: 2,rosemary: 1,fig: 1,saffron: 1 },crate: [],scheduleEarnings: { quick: 185,steady: 240,orchard: 145,jackpot: 0 },dayHistory: [{ day: 1,gold: 185,earned: 0,moist: 56,soil: 82 }],lastDebrief: null,gardener: { x: 740,y: 248,tx: 740,ty: 248,facing: 1,action: 'idle',actionTimer: 0,targetBedId: -1 },particles: [],floats: [],onChange: null,
		});
		this.beds = createInitialBeds(this.rng);
	}
	emit() { this.onChange?.(); }
	getTodayForecast() { return this.forecast[Math.min(this.day - 1,this.forecast.length - 1)]; }
	getTomorrowForecast() { return this.forecast[Math.min(this.day,this.forecast.length - 1)]; }
	getCrateBreakdown() { return getCrateBreakdown(this); }
	sellCrate() { return sellHarvestCrate(this); }
	buyUpgrade(id) { return buyCourtyardUpgrade(this,id); }
	claimContract(id) { return claimOrderReward(this,id); }
	endDay() { return advanceGardenDay(this); }
	spawnFloat(x,y,text,color = '#FFF6D6') { this.floats.push({ x,y,text,color,life: 1.5,maxLife: 1.5 }); }
	spawnBurst(x,y,kind,n = 10) {
		for (let i = 0; i < n; i++) {
			const a = -Math.PI * 0.9 + (Math.PI * 0.8 * i) / Math.max(1,n - 1) + (this.rng() - 0.5) * 0.3,sp = 45 + this.rng() * 85;
			this.particles.push({ x,y,vx: Math.cos(a) * sp,vy: Math.sin(a) * sp - 35,kind,life: 0.45 + this.rng() * 0.35,maxLife: 0.8,size: 3 + this.rng() * 3.5 });
		}
	}
	moveGardener(tx,ty,action = 'idle',targetBedId = -1,actionTimer = 0.65) { Object.assign(this.gardener,{ tx,ty,facing: tx >= this.gardener.x ? 1 : -1,action,actionTimer,targetBedId }); }
	useStation(id) {
		const st = STATIONS[id]; if (!st) return false;
		if (id === 'cistern') {
			if (this.cisternWater < 25) { audio.playError(); this.spawnFloat(st.cx,st.y,'CISTERN LOW','#FFAE88'); return false; }
			this.cisternWater = Math.max(0,this.cisternWater - 30); this.canWater = this.canMax;
			for (const b of this.beds) if (!b.hasOlla && b.moisture < 85) { b.moisture = Math.min(100,b.moisture + 24); b.wateredToday = true; }
			audio.playSluice(true); this.spawnBurst(st.cx,st.cy,'water',16); this.spawnFloat(st.cx + 36,st.y - 6,'CISTERN SURGE +24%!','#7CEBFF');
		} else if (id === 'beehive') {
			if (!this.beeSwarmReady) { audio.playError(); return false; }
			this.beeSwarmReady = false; let n = 0;
			for (const b of this.beds) if (b.crop && !b.pollinated && n < 4) { b.pollinated = true; n++; const r = getBedRect(b.col,b.row); this.spawnBurst(r.cx,r.cy,'gold',8); }
			audio.playDawn(); this.spawnBurst(st.cx,st.cy,'gold',12); this.spawnFloat(st.cx + 30,st.y - 6, `BEES POLLINATED ${n}!`,'#FFE47A');
		} else if (id === 'kiln') {
			const b = this.beds[this.selectedBedId]; if (!this.kilnReady || !b || b.hasOlla) { audio.playError(); return false; }
			this.kilnReady = false; b.fertility = Math.min(100,b.fertility + 28); b.fatigued = false; b.blighted = false;
			audio.playSoilWork(); this.spawnBurst(st.cx,st.cy,'soil',12); this.spawnFloat(st.cx + 38,st.y - 6, `KILN -> ${b.label}`,'#B8F29B');
		} else return false;
		this.emit(); return true;
	}
	toggleSluice(id) {
		const g = SLUICE_GATES.find((x) => x.id === id); if (!g) return false;
		const on = (this.sluices[id] = !this.sluices[id]);
		this.moveGardener(g.x,g.y + 24,'sluice',-1,0.55);
		const aff = applySluiceFlush(this.beds,id,on,this.upgrades);
		audio.playSluice(on); this.spawnBurst(g.x,g.y + 8,'water',on ? 16 : 6);
		this.spawnFloat(g.x,g.y - 20,on ? `${g.short} OPEN!` : `${g.short} SHUT`,on ? '#7CEBFF' : '#FFE499');
		for (const a of aff.slice(0,3)) { const r = getBedRect(a.bed.col,a.bed.row); this.spawnBurst(r.cx,r.cy,'water',6); }
		this.emit(); return true;
	}
	refillCan() {
		this.canWater = this.canMax; const f = WORLD.fountain;
		this.moveGardener(f.x - 42,f.y + 22,'refill',-1,0.55); audio.playRefill(); this.spawnBurst(f.x,f.y,'water',14);
		this.spawnFloat(f.x,f.y - 24, `CAN ${this.canMax}/${this.canMax}`,'#8CEBFF'); this.emit();
	}
	interactWithBed(id) {
		const b = this.beds[id]; if (!b) return;
		this.selectedBedId = id; const r = getBedRect(b.col,b.row),gx = b.col < 3 ? r.x + r.w + 18 : r.x - 18,gy = r.cy + 8;
		if (b.crop && getCropStage(b.crop.id,b.crop.age) === 4 && ['water','seed','harvest'].includes(this.selectedTool)) return this.harvestBed(b,r,gx,gy);
		if (b.blighted && this.selectedTool === 'harvest') { b.blighted = false; audio.playSoilWork(); this.spawnFloat(r.cx,r.y - 8,'BLIGHT PRUNED!','#B8F29B'); return this.emit(); }
		const t = this.selectedTool;
		if (t === 'water') this.waterBed(b,r,gx,gy);
		else if (t === 'seed') this.plantBed(b,r,gx,gy);
		else if (t === 'harvest') this.harvestBed(b,r,gx,gy);
		else if (t === 'compost' || t === 'mulch') this.applySoilTool(b,r,gx,gy,t,t === 'compost' ? 14 : 12);
		else if (t === 'olla') this.placeOlla(b,r,gx,gy);
	}
	waterBed(b,r,gx,gy) {
		if (b.hasOlla) return this.emit();
		if (this.canWater <= 0) { audio.playError(); this.spawnFloat(r.cx,r.y - 8,'REFILL [F] OR [R]','#FFAE88'); return this.emit(); }
		this.canWater--; const tg = [b];
		if (this.upgrades.roseSpout) for (const nb of getOrthogonalNeighbors(this.beds,b.col,b.row)) if (nb.row === b.row && !nb.hasOlla) tg.push(nb);
		for (const x of tg) { x.moisture = Math.min(100,x.moisture + 60); x.wateredToday = true; const tr = getBedRect(x.col,x.row); this.spawnBurst(tr.cx,tr.cy,'water',10); }
		this.moveGardener(gx,gy,'water',b.id,0.85); audio.playWater(); this.spawnFloat(r.cx,r.y - 8, `+60% (${b.moisture}%)`,'#8CEBFF'); this.emit();
	}
	plantBed(b,r,gx,gy) {
		if (b.hasOlla || b.crop) { audio.playError(); return this.emit(); }
		const d = CROPS[this.selectedSeed]; if (!d) return;
		if ((this.seeds[d.id] || 0) <= 0) { if (this.gold < d.seedCost) { audio.playError(); this.spawnFloat(r.cx,r.y - 8, `NEED ${d.seedCost}g`,'#FFAE88'); return this.emit(); } this.gold -= d.seedCost; } else this.seeds[d.id]--;
		b.fatigued = b.lastFamily === d.family && d.family !== 'legume'; if (b.fatigued) b.fertility = Math.max(18,b.fertility - 12);
		b.crop = { id: d.id,age: 0,regrown: false,wateredDays: 0 };
		if (d.id === 'marigold') for (const nb of getOrthogonalNeighbors(this.beds,b.col,b.row)) nb.blighted = false;
		this.moveGardener(gx,gy,'plant',b.id,0.5); audio.playPlant(); this.spawnBurst(r.cx,r.cy,'soil',9);
		this.spawnFloat(r.cx,r.y - 8, `SOWED ${d.short.toUpperCase()}`,'#D9F7B0'); this.emit();
	}
	harvestBed(b,r,gx,gy) {
		if (!b.crop || getCropStage(b.crop.id,b.crop.age) < 4) { audio.playError(); return this.emit(); }
		const d = CROPS[b.crop.id],m = getCropMarketMultiplier(this.day,d.id),v = computeHarvestValue(this.beds,b,m,this.upgrades.pollinatorHive,this.saffronWagerBonus);
		this.crate.push({ cropId: d.id,value: v,fairApplied: m > 1 }); this.totalHarvests++; b.lastFamily = d.family;
		b.fertility = Math.max(15,Math.min(100,b.fertility - d.fertilityDrain)); b.blighted = false; b.pollinated = false;
		if (d.regrowDays > 0) { b.crop.age = Math.max(1,d.days - d.regrowDays); b.crop.regrown = true; } else b.crop = null;
		recordContractHarvest(this.contracts,d.id,this.day);
		this.moveGardener(gx,gy,'harvest',b.id,0.55); audio.playHarvest(); this.spawnBurst(r.cx,r.cy,'gold',14);
		this.spawnFloat(r.cx,r.y - 10, `+${d.short.toUpperCase()} (${v}g)`,'#FFE87A'); this.emit();
	}
	applySoilTool(b,r,gx,gy,k,cost) {
		if (b.hasOlla || this.gold < cost) { audio.playError(); return this.emit(); }
		this.gold -= cost;
		if (k === 'compost') { b.fertility = Math.min(100,b.fertility + 35); b.fatigued = false; b.blighted = false; b.composted = true; this.spawnFloat(r.cx,r.y - 8,'COMPOST +35%','#B8F29B'); }
		else { b.mulchDays = 4; this.spawnFloat(r.cx,r.y - 8,'MULCH SHIELD (4d)','#FFE58A'); }
		this.moveGardener(gx,gy,'soil',b.id,0.5); audio.playSoilWork(); this.spawnBurst(r.cx,r.cy,'soil',10); this.emit();
	}
	placeOlla(b,r,gx,gy) {
		if (b.hasOlla || b.crop || this.gold < 65) { audio.playError(); return this.emit(); }
		this.gold -= 65; b.hasOlla = true; this.moveGardener(gx,gy,'soil',b.id,0.55); audio.playSoilWork(); this.spawnBurst(r.cx,r.cy,'water',12);
		this.spawnFloat(r.cx,r.y - 8,'DRIP OLLA PLACED','#8CEBFF'); this.emit();
	}
	resolveWager(optId) { if (!this.activeWager) return; const msg = applyWagerChoice(this,this.activeWager.id,optId); audio.playDawn(); this.spawnFloat(WORLD.spineX,260,msg,'#FFE88A'); this.emit(); }
	closeModalAndCheckWager() { this.modal = null; const wx = this.getTodayForecast().weather; this.mood = wx === 'monsoon' ? 'storm' : this.day <= 4 ? 'dawn' : 'golden'; this.activeWager = getWagerForDay(this.day,this.resolvedWagers); this.emit(); }
	step(dt) {
		const g = this.gardener,dist = Math.hypot(g.tx - g.x,g.ty - g.y);
		if (dist > 2) { const s = Math.min(dist,270 * dt); g.x += ((g.tx - g.x) / dist) * s; g.y += ((g.ty - g.y) / dist) * s; }
		if (g.actionTimer > 0 && (g.actionTimer = Math.max(0,g.actionTimer - dt)) === 0) g.action = 'idle';
		for (let i = this.particles.length - 1; i >= 0; i--) { const p = this.particles[i]; p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 210 * dt; if (p.life <= 0) this.particles.splice(i,1); }
		for (let i = this.floats.length - 1; i >= 0; i--) { const f = this.floats[i]; f.life -= dt; f.y -= 26 * dt; if (f.life <= 0) this.floats.splice(i,1); }
	}
}
export { CROP_ORDER };
