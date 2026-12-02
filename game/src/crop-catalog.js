// 16 Heirloom Crops across 4 Schedules,4 Seasons & Ecological Roles
export const SCHEDULES = {
	quick: { id: 'quick', label: 'Quick Cash', badge: '2–3d', color: '#287A3B' }, steady: { id: 'steady', label: 'Regrow Vines', badge: '4–5d Reg', color: '#C44E26' }, orchard: { id: 'orchard', label: 'Wards & Orchard', badge: '3–7d Eco', color: '#B86B14' }, jackpot: { id: 'jackpot', label: 'Fair Jackpot', badge: '8–10d', color: '#76369E' }, 
};
const RAW = [
	['radish','Crimson Radish','Radish','quick','root','spring',10,28,2,0,22,10,'balanced',null,0,0,0,'#D93B4E','#F7EFE2','#488A3F','2d cash turnaround.'],['cress','Lemon Cress','Cress','quick','herb','spring',12,32,2,0,20,7,'balanced','pollinator',0,0,0,'#E8C434','#9CD45B','#5B9D47','+12% pollinator blooms.'],['fennel','Baby Fennel','Fennel','quick','aromatic','spring',16,42,3,0,22,9,'dry','aromatic',0,0,0,'#8FC275','#F4E89F','#50894D','+15% aromatic ward.'],['pea','Snap Pea','Snap Pea','quick','legume','spring',18,46,3,0,25,-20,'lush','nitrogen',0,0,0,'#69BF4D','#DFF5A6','#3A7C42','+20% soil & +10% neighbor.'],['tomato','Sun-Tomato','Tomato','steady','nightshade','summer',30,54,4,2,28,13,'lush',null,1,1,0,'#DF4029','#F79D26','#3B783B','Regrows 2d; loves Basil +25%.'],['basil','Sweet Basil','Basil','steady','herb','summer',24,38,4,2,24,9,'lush','basil',0,0,0,'#429447','#AEE079','#2E7638','Regrows 2d; +25% Nightshades.'],['eggplant','Violet Eggplant','Eggplant','steady','nightshade','summer',36,64,5,2,28,15,'lush',null,0,1,0,'#6A3280','#BA84D6','#3D6D46','High-margin T2 nightshade.'],['pepper','Golden Pepper','Pepper','steady','nightshade','summer',40,68,5,2,24,14,'dry',null,0,1,0,'#F2A922','#FFE680','#41803F','Sun regrower; +20% dry aroma.'],['marigold','Sun Marigold','Marigold','orchard','ward','summer',22,48,3,2,18,6,'dry','marigold',0,0,0,'#F47E1B','#FFD648','#45833B','Blocks Aphid-Blight +18% ward!'],['rosemary','Tuscan Rosemary','Rosemary','orchard','herb','winter',28,58,4,2,16,7,'dry','rosemary',0,0,1,'#5A846B','#9DAEE8','#3D6650','Frost-Shields neighbors +15%.'],['fig','Crimson Fig','Fig','orchard','orchard','autumn',52,96,6,3,24,14,'balanced',null,1,0,0,'#5E2B5C','#DF5D72','#3C7542','Autumn orchard; regrows 3d.'],['citrus','Blood-Orange','Citrus','orchard','orchard','winter',68,195,7,3,26,16,'lush',null,1,0,1,'#E85D22','#B81F28','#2E6939','Frost-hardy ruby winter citrus.'],['saffron','Saffron Crocus','Saffron','jackpot','bulb','autumn',65,225,8,0,20,18,'dry','saffron',1,0,0,'#9150C9','#EA3B20','#4B7B4C','Shut East Sluice: +20% Dry Aroma!'],['melon','Moonlight Melon','Melon','jackpot','vine','summer',75,260,8,0,34,22,'lush',null,1,1,0,'#E3D598','#7FB46B','#3B7847','Flood Basin: +15% Lush Bonus.'],['artichoke','Royal Artichoke','Artichoke','jackpot','thistle','autumn',85,295,9,0,18,20,'dry',null,0,0,1,'#61935E','#9E5AA8','#466C48','Drought & frost-hardy crest crown.'],['pumpkin','Clockwork Pumpkin','Pumpkin','jackpot','gourd','winter',95,360,10,0,32,24,'lush',null,1,0,0,'#E57020','#F7B748','#396C39','Day 28 Frost Auction 2.5x jewel!'],
];
export const CROPS = Object.fromEntries(RAW.map(([id,name,short,schedule,family,season,seedCost,sellBase,days,regrowDays,waterNeed,fertilityDrain,affinity,companionRole,bloomPollinate,blightRisk,frostHardy,color,accent,leaf,note]) => [
	id,{ id,name,short,schedule,family,season,seedCost,sellBase,days,regrowDays,waterNeed,fertilityDrain,affinity,companionRole,bloomPollinate: !!bloomPollinate,blightRisk: !!blightRisk,frostHardy: !!frostHardy,color,accent,leaf,note },
]));
export const CROP_ORDER = Object.keys(CROPS);
export const STAGE_NAMES = ['Sown Seed','Sprout','Leafy','Budding','Ripe!'];
export function getCropStage(id, age) {
	const d = CROPS[id]; if (!d) return 0;
	if (age >= d.days) return 4; if (age <= 0) return 0;
	const r = age / d.days; return r < 0.34 ? 1 : r < 0.67 ? 2 : 3;
}
export function getAffinityBonus(id, moist) {
	const d = CROPS[id]; if (!d) return { mult: 1, tag: null };
	if (d.affinity === 'dry') { if (moist >= 34 && moist <= 68) return { mult: 1.2, tag: 'Dry Aroma +20%' }; if (moist >= 92) return { mult: 0.88, tag: 'Over-Flooded -12%' }; }
	if (d.affinity === 'lush' && moist >= 72) return { mult: 1.15, tag: 'Basin Lush +15%' };
	return { mult: 1,tag: null };
}
