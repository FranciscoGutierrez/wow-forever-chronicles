/* Run: node --test tests/profit-radar.test.cjs */
const test=require('node:test'), assert=require('node:assert/strict');
require('../profit-radar-engine.js');
const E=globalThis.ProfitRadarEngine;
const snapshot={
  "auctionCut": 0.05,
  "savedAt": "2026-12-11T22:03:13-06:00",
  "items": [
    {
      "id": 2589,
      "en": "Linen Cloth",
      "es": "Paño de lino",
      "vendor": 13,
      "source": "https://wowfah.com/item/linen-cloth",
      "surplus": "Tailoring"
    },
    {
      "id": 4238,
      "en": "Linen Bag",
      "es": "Bolsa de lino",
      "vendor": 200,
      "source": "https://wowfah.com/item/linen-bag"
    },
    {
      "id": 10938,
      "en": "Lesser Magic Essence",
      "es": "Esencia mágica inferior",
      "vendor": 1,
      "source": "https://wowfah.com/item/lesser-magic-essence",
      "surplus": "Enchanting"
    },
    {
      "id": 10940,
      "en": "Strange Dust",
      "es": "Polvo extraño",
      "vendor": 1,
      "source": "https://wowfah.com/item/strange-dust",
      "surplus": "Enchanting"
    },
    {
      "id": 6889,
      "en": "Small Egg",
      "es": "Huevo pequeño",
      "vendor": 4,
      "rawCooking": 4,
      "source": "https://wowfah.com/item/small-egg"
    },
    {
      "id": 2672,
      "en": "Stringy Wolf Meat",
      "es": "Carne de lobo fibrosa",
      "vendor": 4,
      "rawCooking": 4,
      "source": "https://wowfah.com/item/stringy-wolf-meat"
    },
    {
      "id": 769,
      "en": "Chunk of Boar Meat",
      "es": "Trozo de carne de jabalí",
      "vendor": 3,
      "rawCooking": 4,
      "source": "https://wowfah.com/item/chunk-of-boar-meat"
    },
    {
      "id": 6291,
      "en": "Raw Brilliant Smallfish",
      "es": "Pececito luminoso crudo",
      "vendor": 1,
      "rawFishing": 4,
      "source": "https://wowfah.com/item/raw-brilliant-smallfish"
    },
    {
      "id": 6289,
      "en": "Raw Longjaw Mud Snapper",
      "es": "Pargo boquilargo crudo",
      "vendor": 1,
      "rawFishing": 4,
      "source": "https://wowfah.com/item/raw-longjaw-mud-snapper"
    }
  ],
  "observations": [
    {
      "id": 2589,
      "market": "alliance",
      "day": "2026-12-11",
      "minimum": 24
    },
    {
      "id": 4238,
      "market": "alliance",
      "day": "2026-12-11",
      "minimum": 198
    },
    {
      "id": 10938,
      "market": "alliance",
      "day": "2026-12-11",
      "minimum": 186
    },
    {
      "id": 10940,
      "market": "alliance",
      "day": "2026-12-11",
      "minimum": 105
    },
    {
      "id": 6889,
      "market": "alliance",
      "day": "2026-12-11",
      "minimum": 340
    },
    {
      "id": 2672,
      "market": "alliance",
      "day": "2026-12-11",
      "minimum": 60
    },
    {
      "id": 769,
      "market": "alliance",
      "day": "2026-12-11",
      "minimum": 35
    },
    {
      "id": 6291,
      "market": "alliance",
      "day": "2026-12-11",
      "minimum": 45
    },
    {
      "id": 6289,
      "market": "alliance",
      "day": "2026-12-11",
      "minimum": 2
    }
  ],
  "routes": [
    {
      "id": 2589,
      "minLevel": 8,
      "kind": "loot",
      "en": "Keep linen that drops from humanoids during your quests.",
      "es": "Guarda el lino que suelten humanoides al hacer tus misiones."
    }
  ]
};
const now=Date.parse('2026-12-12T05:20:00Z');
const luna={market:'alliance',level:4,professions:['Tailoring','Enchanting']};
const rowan={market:'alliance',level:25,professions:['Skinning','Herbalism']};
const items=r=>r.groups.flatMap(([,entries])=>entries);
test('Luna: raw cooking and fish have their own commercial groups; cloth and raw fish remain; one best item',()=>{
  const out=E.rank(snapshot,luna,now);
  assert.equal(out.best.item.id,6889);assert.equal(out.best.premium,319);
  assert.equal(out.insight.item.id,6889);
  assert.deepEqual(out.groups.map(([p])=>p),['RawFood','Enchanting','RawFish','Tailoring']);
  assert.equal(items(out).find(x=>x.item.id===2589).premium,10);
  assert(!items(out).some(x=>x.item.id===4238));
  assert(items(out).every(x=>x.popularity.label==='Unknown'&&!x.previous));
});
test('reject stale items, impossible dates and future quotes despite a recent export',()=>{
  const d={...snapshot,savedAt:new Date(now).toISOString(),observations:snapshot.observations.map(o=>
    o.id===6889?{...o,day:'2026-12-01'}:o)};
  d.observations.push({id:6889,market:'alliance',observedAt:'2026-12-13T00:00:00Z',minimum:9999});
  assert(!items(E.rank(d,luna,now)).some(x=>x.item.id===6889));
  assert(Number.isNaN(E.observationTime({day:'2026-02-30'})));
  assert(Number.isNaN(E.observationTime({observedAt:'2026-12-11T20:00'})));
  const result=E.rank({...snapshot,savedAt:new Date(now).toISOString()},luna,now+72*3600000);
  assert.equal(result.groups.length,0);assert(result.staleCount>0);
});
test('unknown skill is potential; verified insufficient excludes; verified enough removes potential',()=>{
  const herb={id:99999,vendor:1,en:'Herb',es:'Hierba'};
  const d={cut:.05,auctionCut:.05,items:[herb],routes:[{id:herb.id,minLevel:5,kind:'gather',profession:'Herbalism',skill:15}],
    observations:[{id:herb.id,market:'alliance',day:'2026-12-11',minimum:110}]};
  const verifiedAt='2026-12-11T06:00:00Z', source='Character profession panel';
  assert(E.rank(d,rowan,now).best.potential);
  assert.equal(E.rank(d,{...rowan,skills:{Herbalism:{points:10,verifiedAt,source}}},now).best,null);
  assert.equal(E.rank(d,{...rowan,skills:{Herbalism:{points:15,verifiedAt,source}}},now).best.potential,false);
});
test('popularity uses only covered days and never reads other factions',()=>{
  const item={id:1}, scans=[9,10,11].map(i=>({id:'scan'+i,market:'alliance',coverage:'tracked-items',trackedItemIds:[1],
    observedAt:'2026-12-'+String(i).padStart(2,'0')+'T18:00:00Z'}));
  const observations=scans.map(s=>({scanId:s.id,at:Date.parse(s.observedAt),listedUnits:20}));
  assert.equal(E.popularity(item,observations,scans,'alliance',now).label,'High');
  assert.equal(E.popularity(item,observations.slice(1),scans,'alliance',now).label,'Medium');
  assert.equal(E.popularity(item,observations.slice(2),scans,'alliance',now).label,'Low');
  assert.equal(E.popularity(item,observations,scans.slice(1),'alliance',now).label,'Unknown');
  assert.equal(E.popularity(item,observations,scans,'horde',now).label,'Unknown');
  assert.equal(E.popularity({id:2},observations,scans,'alliance',now).label,'Unknown');
});
test('only 5 per group and order by top margin; a nearby better-evidenced sell beats an uncertain tie for the insight only',()=>{
  const first={id:10000,en:'Potential herb',es:'Hierba',vendor:0};
  const rest=Array.from({length:7},(_,i)=>({id:10001+i,en:'Loot',es:'Botín',vendor:0,rawCooking:4}));
  const d={auctionCut:.05,items:[first,...rest],
    routes:[{id:first.id,minLevel:5,kind:'gather',profession:'Herbalism',skill:1}],
    observations:[first,...rest].map((item,i)=>({id:item.id,market:'alliance',day:'2026-12-11',minimum:100-i}))};
  const out=E.rank(d,rowan,now);
  assert.deepEqual(out.groups.map(([p,v])=>[p,v.length]),[['Herbalism',1],['RawFood',5]]);
  assert.equal(out.best.item.id,10000);assert.equal(out.insight.item.id,10001);
});
test('price trend keeps same-faction measurements and deduplicates their dates',()=>{
  const observations=[
    {id:2589,market:'alliance',day:'2026-12-10',minimum:25},
    {id:2589,market:'alliance',day:'2026-12-11',minimum:24},
    {id:2589,market:'horde',day:'2026-12-11',minimum:999},
    {id:2589,market:'alliance',day:'2026-12-11',minimum:24}];
  assert.deepEqual(E.priceBook({observations},'alliance',now).get(2589).map(o=>o.minimum),[24,25]);
});
test('economics keep different metrics and require verified requirements and costs',()=>{
  assert.deepEqual(E.ahPremium(340,4,.05),{kind:'ah-premium-over-npc',copper:319});
  assert.deepEqual(E.gatheringRevenue({price:340,quantity:2,cut:.05}),{kind:'gathering-revenue',copper:646});
  const requirements={recipeOrSpellVerified:true,skillVerified:true,toolsAndStationVerified:true};
  const owned={source:'owned',quantity:2,vendorUnit:20,ahUnit:50,expectedLostDeposit:2};
  const costs={cut:.05,expectedLostDeposit:5,otherCopperCosts:2,requirements};
  const c={...costs,inputs:[owned],outputPrice:200,outputQuantity:1};
  assert.deepEqual(E.craftingNetProfit(c),{kind:'crafting-net-profit',copper:90});
  assert.equal(E.craftingNetProfit({...c,requirements:{}}),null);
  assert.equal(E.craftingNetProfit({...c,expectedLostDeposit:undefined}),null);
  const de={...costs,input:owned,outcomes:[{probability:.5,items:[{price:200,quantity:1}]},{probability:.5,items:[{price:100,quantity:1}]}]};
  assert.deepEqual(E.disenchantingExpectedProfit(de),{kind:'disenchanting-expected-profit',copper:42.5});
  assert.equal(E.disenchantingExpectedProfit({...de,outcomes:de.outcomes.slice(0,1)}),null);
});

test('coverage counts base IDs, recent quotes and context separately before limiting each category',()=>{
  const preview={auctionCut:.05,items:[{id:2,en:'Negative',es:'Negativo',vendor:60,rawCooking:4}],routes:[]};
  const alliance={records:1000,quotes:[[1,2536,100],[2,2536,10],[3,2536,99],[4,2530,99],[5,null,99],[6,2536,99]]};
  const horde={records:10,quotes:[[1,2536,900]]};
  const feed={schema:1,savedAt:new Date(now).toISOString(),markets:{alliance,horde}};
  const catalog={schema:1,rows:[
    [1,'Zone-eligible',1,4,null,{alliance:{'Zephras Isle':4}}],
    [4,'Stale',1,1,null,{alliance:{'Zephras Isle':1}}],
    [5,'Undated',1,1,null,{alliance:{'Zephras Isle':1}}],
    [6,'Other starter',1,4,null,{alliance:{'Dun Morogh':4}}],
  ]};
  const data=E.hydrate(preview,feed,catalog);
  const result=E.rank(data,{...luna,startingZone:'Zephras Isle'},now);
  assert.deepEqual(result.coverage,{records:1000,analyzed:6,current:4,eligible:3});
  assert.deepEqual(items(result).map(x=>x.item.id),[]);
  assert.equal(result.best,null);
  assert(data.items.some(x=>x.id===1));
  assert.deepEqual(E.rank(data,{...luna,startingZone:'Zephras Isle'},now+72*3600000).coverage,
    {records:1000,analyzed:6,current:0,eligible:0});
});
test('analyzes thousands without an analysis cap or more than five displayed per category',()=>{
  const n=7100;
  const quotes=Array.from({length:n},(_,i)=>[10000+i,2536,100+i]);
  const catalog={schema:1,rows:quotes.map(([id])=>[id,'Market item',1,18,null])};
  const feed={schema:1,savedAt:new Date(now).toISOString(),markets:{alliance:{records:n*3,quotes},horde:{records:0,quotes:[]}}};
  const tagged=quotes.map(([id])=>({id,vendor:1,commercialProfession:'Tailoring'}));
  const result=E.rank(E.hydrate({auctionCut:.05,items:tagged},feed,catalog),rowan,now);
  assert.deepEqual(result.coverage,{records:n*3,analyzed:n,current:n,eligible:n});
  assert.equal(items(result).length,5);
  assert.equal(result.best.item.id,10000+n-1);
  const dup={...feed,markets:{...feed.markets,alliance:{records:n*3,quotes:[...quotes,quotes[0]]}}};
  assert.throws(()=>E.hydrate({auctionCut:.05},dup,catalog),/Duplicate base IDs/);
});

test('level 8 Zephras Isle: general loot never outranks a verified local food ingredient',()=>{
  const remote={id:2110,en:'Light Magesmith Robe',es:'Túnica',vendor:6,catalogLoot:{alliance:3},
    sources:[{zone:'Dun Morogh',side:1,level:3,kind:'drop',repeatable:true,chance:.15,verified:true,edition:'forever',attemptBasis:'looted-corpse',source:'https://example.test/remote'}]};
  const egg={id:6889,en:'Small Egg',es:'Huevo pequeño',vendor:4,rawCooking:4,
    sources:[{zone:'Zephras Isle',side:1,level:6,kind:'drop',repeatable:true,chance:.1954,verified:true,actor:'Galestrider',n:87,edition:'forever',attemptBasis:'looted-corpse',source:'https://example.test/egg'}]};
  const rare={id:10,en:'Rare',es:'Raro',vendor:2,
    sources:[{zone:'Zephras Isle',side:1,level:4,kind:'drop',repeatable:true,chance:.01,verified:true,rare:true,edition:'forever',attemptBasis:'looted-corpse',source:'https://example.test/rare'}]};
  const d={auctionCut:.05,items:[remote,egg,rare],
    observations:[[2110,40000],[6889,340],[10,60000]].map(([id,minimum])=>({id,minimum,market:'alliance',day:'2026-12-11'}))};
  const char={...luna,level:8,zone:'Zephras Isle'};
  const r=E.rank(d,char,now);
  assert.equal(r.active.item.id,6889);
  assert.equal(r.farmByItem.get(2110),undefined);
  assert.equal(r.active.geography.type,'local');
  assert.equal(r.best.item.id,6889);
  assert(d.items.some(x=>x.id===10));
  assert(!items(r).some(x=>x.item.id===2110));
  assert.equal(E.rank({...d,items:[remote]},char,now).active,null);
  assert.equal(E.rank(d,{...char,zone:null},now).active,null);
  assert.equal(E.geography(remote.sources,{...char,nearbyZones:['Dun Morogh']},{}).type,'nearby');
  assert.equal(E.geography(remote.sources,{...char,market:'horde'},{}).type,'unknown');
});
test('anomalies are descriptive and require 20 earlier distinct days, not duplicate scans',()=>{
  const ts=Date.parse('2026-12-11T15:00:00Z'), day=86400000;
  const latest={at:ts,minimum:400};
  const past=Array.from({length:20},(_,n)=>({at:ts-(n+1)*day,minimum:100+n}));
  assert.equal(E.priceConfidence([latest,...past]).status,'above-range');
  assert.equal(E.priceConfidence([latest,...past.slice(0,19),{...past[0],at:past[0].at-3600000}]).status,'low');
  assert.equal(E.priceConfidence([{...latest,minimum:111},...past]).status,'in-range');
});
test('conditional crafting stays separate from AH premium and has no recommendation without verified skill and recipe',()=>{
  const d={auctionCut:.05,items:[{id:2589,vendor:13},{id:2996,vendor:40}],
    observations:[[2589,24],[2996,45]].map(([id,minimum])=>({id,minimum,market:'alliance',day:'2026-12-11'})),
    marketContext:{recipes:[{key:'bolt',profession:'Tailoring',skill:1,spellId:2963,id:2996,out:1,inputs:[[2589,2]]}]}};
  const [r]=E.rank(d,luna,now).crafts;
  assert.equal(r.copper,-3);assert.equal(r.requirementsConfirmed,false);assert.equal(r.destination,'ah');
});
test('coverage-backed observations reach the popularity engine when scans exist',()=>{
  const history=[9,10,11].map(n=>({id:'a'+n,market:'alliance',observedAt:'2026-12-'+String(n).padStart(2,'0')+'T18:00:00Z',coverage:'all-items'}));
  const source={schema:1,savedAt:new Date(now).toISOString(),markets:{alliance:{records:1,quotes:[[6889,2536,340]]},horde:{records:0,quotes:[]}},
    scans:history,scanObservations:history.map(s=>({id:6889,market:s.market,scanId:s.id,observedAt:s.observedAt,minimum:340,listedUnits:20}))};
  const d=E.hydrate({auctionCut:.05,items:[{id:6889,vendor:4,rawCooking:4}]},source,{schema:1,rows:[]});
  assert.equal(E.rank(d,luna,now).best.popularity.label,'High');
});

test('Raw Food and Raw Fish do not depend on learned professions, preserve level and geography, and never duplicate Loot',()=>{
  const item=(id,attrs)=>({id,en:'Item '+id,es:'Objeto '+id,vendor:1,...attrs});
  const pool=[
    ...Array.from({length:6},(_,i)=>item(10000+i,{rawCooking:4})),
    item(20000,{rawCooking:4,rawFishing:4}),
    item(20001,{rawFishing:4}),
    item(30000,{rawCooking:20}),
    item(40000,{catalogLoot:{alliance:8}}),
  ];
  pool[0].sources=[{zone:'Zephras Isle',side:1,level:5,kind:'drop',verified:true,repeatable:true,chance:.2,n:80,edition:'forever',attemptBasis:'looted-corpse',source:'https://example.test/raw'}];
  const d={auctionCut:.05,items:pool,observations:pool.map((i,n)=>({id:i.id,market:'alliance',day:'2026-12-11',minimum:320-n}))};
  const base={...luna,level:8,zone:'Zephras Isle'};
  const terms=E.rank(d,base,now);
  const withCooking=E.rank(d,{...base,professions:['Cooking','Fishing']},now);
  assert.deepEqual(terms.groups.map(([k,x])=>[k,x.map(o=>o.item.id)]),
    withCooking.groups.map(([k,x])=>[k,x.map(o=>o.item.id)]));
  const g=new Map(terms.groups);
  assert.deepEqual(g.get('RawFood').map(x=>x.item.id),[10000,10001,10002,10003,10004]);
  assert.deepEqual(g.get('RawFish').map(x=>x.item.id),[20000,20001]);
  assert.equal(g.has('Loot'),false);
  assert(d.items.some(x=>x.id===40000));
  assert.equal(terms.active.item.id,10000);
  assert.equal(terms.active.geography.type,'local');
  assert(!items(terms).some(x=>x.item.id===30000));
});

test('measured farming can favor cheap common loot over an expensive rare item; sale star stays separate',()=>{
  const char={...luna,id:'luna',level:8,zone:'Zephras Isle'};
  const source=(farmId,chance,rare,extras={})=>({farmId,zone:'Zephras Isle',side:1,level:6,kind:'drop',verified:true,repeatable:true,
    edition:'forever',attemptBasis:'looted-corpse',n:1000,chance,rare,meanQuantity:1,source:'https://example.test/forever',...extras});
  const cheap=source('cheap',.5,false,{meanQuantity:2}), rare=source('rare',.001,true);
  const item=(id,s)=>({id,en:'Item '+id,vendor:1,rawCooking:4,sources:[s]});
  const entries=[item(1,cheap),item(2,rare)];
  const session=(farmId,extra={})=>({characterId:'luna',market:'alliance',level:8,zone:'Zephras Isle',attemptBasis:'looted-corpse',
    observedAt:'2026-12-11T23:00:00Z',mode:'observed',farmId,attempts:20,creaturesKilled:22,
    activitySeconds:1200,travelSeconds:300,recoverySeconds:300,operatingCopper:100,...extra});
  const snapshot={auctionCut:.05,items:entries,marketContext:{farmSessions:[session('cheap'),session('rare')]},
    observations:[[1,100],[2,10000]].map(([id,minimum])=>({id,market:'alliance',day:'2026-12-11',minimum}))};
  const r=E.rank(snapshot,char,now);
  assert.equal(r.best.item.id,2);assert.equal(r.bestFarm.item.id,1);
  assert.equal(r.bestFarm.farm.attemptsPerHour,40);
  assert.equal(r.bestFarm.farm.unitsPerHour,40);
  assert.equal(r.bestFarm.farm.materialCopperPerHour,3800);
  assert.equal(r.bestFarm.farm.afterCostsCopperPerHour,3600);
  assert.equal(r.bestFarm.farm.confirmedSalesCopperPerHour,null);
  assert.equal(r.farmByItem.get(1).evidence.chance,.5);
  assert.equal(r.farmByItem.get(2).farm.materialCopperPerHour,380);
  const noSession=E.rank({...snapshot,marketContext:{}},char,now);
  assert.equal(noSession.bestFarm,null);
  assert.equal(noSession.farmLead.item.id,1);
  assert.equal(noSession.farmByItem.get(1).farm,null);
  assert.equal(noSession.farmByItem.get(2).evidence.chance,.001);
  assert.equal(E.rank(snapshot,{...char,level:9},now).bestFarm,null);
  const noQty=E.rank({...snapshot,items:[item(1,{...cheap,meanQuantity:null}),entries[1]],
    marketContext:{farmSessions:[session('cheap')]}},char,now);
  assert.equal(noQty.bestFarm,null);
  const noCosts=E.rank({...snapshot,marketContext:{farmSessions:[
    session('cheap',{operatingCopper:undefined,elapsedSeconds:3600}),session('rare',{mode:'hypothetical'})]}},char,now);
  assert.equal(noCosts.bestFarm.item.id,1);
  assert.equal(noCosts.bestFarm.farm.afterCostsCopperPerHour,null);
  assert.equal(noCosts.bestFarm.farm.attemptsPerHour,20);
  assert.equal(noCosts.farmMetric,'materialCopperPerHour');
  assert.equal(E.dropEvidence({...cheap,edition:'classic'}),null);
  assert.equal(E.dropEvidence({...cheap,attemptBasis:'kill'}),null);
});
test('gathering requires a verified profession and a method-specific count',()=>{
  const source={farmId:'copper',zone:'Loch Modan',side:1,level:8,kind:'mining',skill:1,tool:'Mining Pick',verified:true,repeatable:true,
    edition:'forever',attemptBasis:'node',n:80,chance:1,meanQuantity:2,source:'https://example.test/forever'};
  const char={...luna,id:'luna',level:8,zone:'Loch Modan',professions:['Mining']};
  const items=[{id:2770,vendor:5,commercialProfession:'Mining',sources:[source]}];
  const observations=[{id:2770,market:'alliance',day:'2026-12-11',minimum:100}];
  const marketContext={farmSessions:[{characterId:'luna',farmId:'copper',market:'alliance',level:8,zone:'Loch Modan',attemptBasis:'node',mode:'observed',
    observedAt:'2026-12-11T23:00:00Z',elapsedSeconds:1800,attempts:15}]};
  const data={auctionCut:.05,items,observations,marketContext};
  assert.equal(E.rank(data,char,now).bestFarm,null);
  assert.equal(E.rank(data,{...char,skills:{Mining:{points:1,verifiedAt:'2026-12-11T14:00:00Z',source:'profile'}}},now).bestFarm,null);
  const qualified={...char,tools:['Mining Pick'],skills:{Mining:{points:1,verifiedAt:'2026-12-11T14:00:00Z',source:'profile'}}};
  assert.equal(E.rank(data,qualified,now).bestFarm.farm.unitsPerHour,60);
  marketContext.farmSessions[0].attemptBasis='cast';
  assert.equal(E.rank(data,qualified,now).bestFarm,null);
});

test('commercial materials remain even without a learned profession; high-price general loot is never starred',()=>{
 const char={...luna,id:'luna',level:8,zone:'Zephras Isle'};
 const hidden={id:2,en:'Robe',vendor:1,catalogLoot:{alliance:1},sources:[{zone:'Zephras Isle',side:1,level:1,kind:'drop',
   repeatable:true,verified:true,n:100,chance:1,edition:'forever',attemptBasis:'looted-corpse',source:'https://example.test/robe'}]};
 const data={auctionCut:.05,items:[hidden,{id:3,vendor:1,commercialProfession:'Skinning',catalogLoot:{alliance:1}},
   {id:4,vendor:1,rawCooking:1},{id:5,vendor:1,rawFishing:1}],
 observations:[[2,99999],[3,100],[4,80],[5,30]].map(([id,minimum])=>({id,minimum,market:'alliance',day:'2026-12-11'}))};
 const result=E.rank(data,char,now);
 assert.deepEqual(result.groups.map(([k])=>k),['Skinning','RawFood','RawFish']);
 assert.equal(result.best.item.id,3);
 assert.equal(result.insight.item.id,3);
 assert.equal(result.active,null);
 assert.equal(result.farmByItem.has(2),false);
 assert(data.items.includes(hidden));
});

test('quick hourly scenario uses observed rarity and incremental margin, never substitutes for timing',()=>{
  const entry={premium:319};
  const stats={scenarioAllowed:true,evidence:{chance:.1954,meanQuantity:null,sample:87}};
  const x=E.premiumPerHour(entry,stats);
  assert.equal(x.mode,'scenario');
  assert.equal(Math.round(x.copperPerHour),3740);
  assert.equal(x.quantityAssumed,true);
  assert.equal(E.premiumPerHour(entry,{...stats,scenarioAllowed:false}),null);
  assert.equal(E.premiumPerHour(entry,{...stats,evidence:{...stats.evidence,sample:null}}),null);
  assert.deepEqual(E.premiumPerHour(entry,{...stats,farm:{unitsPerHour:12}}),{mode:'observed',copperPerHour:3828});
  const uncommon=E.premiumPerHour({premium:800},{...stats,evidence:{chance:.01,meanQuantity:1,sample:100}});
  assert(x.copperPerHour>uncommon.copperPerHour);
});

test('a changed quote in the next saved capture can move within the same Auctionator day',()=>{
  const previousSavedAt='2026-12-12T04:03:13.332Z',savedAt='2026-12-12T06:51:05.281Z';
  const markets={
    alliance:{records:9,savedAt,quotes:[[6889,2536,199],[2,2536,55]],sameDay:{previousSavedAt,changed:[[6889,340]]}},
    horde:{records:4,savedAt:previousSavedAt,quotes:[[6889,2536,448]]}
  };
  const data=E.hydrate({}, {schema:1,savedAt,markets},{schema:1,rows:[]});
  const book=E.priceBook(data,'alliance',Date.parse('2026-12-12T06:52:00Z'));
  assert.deepEqual(book.get(6889).map(o=>o.minimum),[199,340]);
  assert.equal(book.get(2)[0].observedAt,undefined);
  assert.equal(data.marketSavedAt.horde,previousSavedAt);
});
