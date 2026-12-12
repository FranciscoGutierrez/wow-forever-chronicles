/* Pure market rules. Prices and costs are integer copper unless noted. */
(() => {
  'use strict';
  const HOUR=3600000, DAY=24*HOUR, FRESH=2*DAY, WINDOW=14*DAY;
  const isCopper=n=>Number.isSafeInteger(n)&&n>=0;
  const positiveInt=n=>Number.isSafeInteger(n)&&n>0;
  const unit=n=>Number.isFinite(n)&&n>=0&&n<=1;
  const parseTime=s=>typeof s==='string'&&/T.+(?:Z|[+-]\d{2}:\d{2})$/.test(s)?Date.parse(s):NaN;
  function observationTime(o){
    if(o.observedAt!=null)return parseTime(o.observedAt);
    if(typeof o.day!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(o.day))return NaN;
    const utc=Date.parse(o.day+'T00:00:00Z');
    if(!Number.isFinite(utc)||new Date(utc).toISOString().slice(0,10)!==o.day)return NaN;
    return utc+6*HOUR; // start of realm day; no later time inferred
  }
  function priceBook(data,market,now){
    const prices=new Map();
    for(const o of data.observations||[]){
      if(o.market!==market||!positiveInt(o.minimum))continue;
      const at=observationTime(o);
      if(!Number.isFinite(at)||at>now)continue;
      const entries=prices.get(o.id)||new Map();
      // Same item/faction/time is one measurement, even if the input repeats it.
      entries.set(at,{...o,at});prices.set(o.id,entries);
    }
    for(const [id,points] of prices)prices.set(id,[...points.values()].sort((a,b)=>b.at-a.at));
    return prices;
  }
  function popularity(item,observations,scans,market,now){
    const coverage=new Map();
    for(const s of scans||[]){
      const at=parseTime(s.observedAt);
      if(s.market!==market||typeof s.id!=='string'||!s.id||!Number.isFinite(at)||at>now||now-at>WINDOW)continue;
      if(s.coverage!=='all-items'&&!(s.coverage==='tracked-items'&&Array.isArray(s.trackedItemIds)&&s.trackedItemIds.includes(item.id)))continue;
      coverage.set(s.id,{id:s.id,day:Math.floor((at-6*HOUR)/DAY)});
    }
    const hits=new Map();
    for(const o of observations){
      const scan=coverage.get(o.scanId);
      if(!scan||Math.floor((o.at-6*HOUR)/DAY)!==scan.day)continue;
      const same=hits.get(scan.id);
      const volume=isCopper(o.listedUnits)?o.listedUnits:null;
      hits.set(scan.id,Math.max(same??0,volume??0));
    }
    const days=new Set([...coverage.values()].map(s=>s.day));
    if(days.size<3)return {label:'Unknown',days:days.size};
    let totalVolume=0, present=0;
    for(const day of days){
      const snapshots=[...coverage.values()].filter(s=>s.day===day);
      const coveredHits=snapshots.filter(s=>hits.has(s.id));
      present+=coveredHits.length/snapshots.length;
      totalVolume+=coveredHits.reduce((sum,s)=>sum+hits.get(s.id),0)/snapshots.length;
    }
    const frequency=present/days.size;
    const meanListed=totalVolume/days.size;
    const recipeHint=isCopper(item.verifiedRecipeUseCount)&&item.verifiedRecipeUseCount>0?.05:0;
    const score=Math.min(1,frequency*.8+Math.min(meanListed/40,1)*.15+recipeHint);
    return {label:score>=.65?'High':score>=.32?'Medium':'Low',days:days.size,frequency};
  }
  function knownSkill(character,profession){
    const skill=character.skills?.[profession];
    return isCopper(skill?.points)&&typeof skill.source==='string'&&skill.source.trim()&&Number.isFinite(parseTime(skill.verifiedAt))?skill.points:null;
  }
  function routeEligibility(route,character){
    if(!Number.isInteger(character.level)||character.level<route.minLevel)return 'ineligible';
    if(route.kind!=='gather'&&!route.profession)return 'loot';
    if(!route.profession||!character.professions.includes(route.profession))return 'ineligible';
    const skill=knownSkill(character,route.profession);
    if(skill==null||!isCopper(route.skill))return 'potential';
    return skill>=route.skill?'verified-skill':'ineligible';
  }
  const afterCut=(price,cut)=>isCopper(price)&&unit(cut)?Math.round(price*(1-cut)):null;
  function ahPremium(price,vendor,cut){
    const net=afterCut(price,cut);
    return net==null||!isCopper(vendor)?null:{kind:'ah-premium-over-npc',copper:net-vendor};
  }
  function gatheringRevenue({price,quantity,cut}){
    const net=positiveInt(quantity)?afterCut(price*quantity,cut):null;
    return net==null||!isCopper(price)?null:{kind:'gathering-revenue',copper:net};
  }
  function costBasis(input,cut){
    if(!positiveInt(input?.quantity))return null;
    if(input.source==='purchase'&&isCopper(input.purchaseUnit))return input.purchaseUnit*input.quantity;
    if(input.source!=='owned'||!isCopper(input.vendorUnit)||!isCopper(input.ahUnit)||!isCopper(input.expectedLostDeposit))return null;
    const ah=afterCut(input.ahUnit*input.quantity,cut);
    return ah==null?null:Math.max(input.vendorUnit*input.quantity,ah-input.expectedLostDeposit);
  }
  function eligibleProcess(requirements,cut,lostDeposit){
    return requirements?.recipeOrSpellVerified===true&&requirements?.skillVerified===true&&requirements?.toolsAndStationVerified===true&&unit(cut)&&isCopper(lostDeposit);
  }
  function craftingNetProfit({requirements,inputs,outputPrice,outputQuantity,cut,expectedLostDeposit,otherCopperCosts}){
    if(!eligibleProcess(requirements,cut,expectedLostDeposit)||!inputs?.length||!isCopper(outputPrice)||!positiveInt(outputQuantity)||!isCopper(otherCopperCosts))return null;
    const costs=inputs.map(i=>costBasis(i,cut)), net=afterCut(outputPrice*outputQuantity,cut);
    if(net==null||costs.includes(null))return null;
    return {kind:'crafting-net-profit',copper:net-costs.reduce((sum,n)=>sum+n,0)-expectedLostDeposit-otherCopperCosts};
  }
  function disenchantingExpectedProfit({requirements,input,outcomes,cut,expectedLostDeposit,otherCopperCosts}){
    if(!eligibleProcess(requirements,cut,expectedLostDeposit)||!outcomes?.length||!isCopper(otherCopperCosts))return null;
    if(outcomes.some(o=>!unit(o.probability)||!Array.isArray(o.items))||Math.abs(outcomes.reduce((sum,o)=>sum+o.probability,0)-1)>1e-8)return null;
    const cost=costBasis(input,cut);
    if(cost==null)return null;
    let revenue=0;
    for(const o of outcomes){
      let value=0;
      for(const item of o.items){
        if(!isCopper(item.price)||!positiveInt(item.quantity))return null;
        const net=afterCut(item.price*item.quantity,cut);
        if(net==null)return null;
        value+=net;
      }
      revenue+=o.probability*value;
    }
    return {kind:'disenchanting-expected-profit',copper:revenue-cost-expectedLostDeposit-otherCopperCosts};
  }
  function hydrate(preview,source,catalog){
    if(source?.schema!==1||catalog?.schema!==1||!Number.isFinite(parseTime(source.savedAt)))throw Error('Invalid coverage data');
    const items=new Map((preview.items||[]).map(i=>[i.id,i]));
    for(const [id,name,vendor,alliance,horde,starterZones] of catalog.rows){
      if(!positiveInt(id)||typeof name!=='string'||!name||!isCopper(vendor))continue;
      const evidence={alliance:positiveInt(alliance)?alliance:null,horde:positiveInt(horde)?horde:null};
      const curated=items.get(id);
      if(curated)items.set(id,{...curated,catalogLoot:evidence,starterZones});
      else items.set(id,{id,en:name,es:name,vendor,catalogLoot:evidence,starterZones});
    }
    const counts={};
    const observations=[];
    const epoch=Date.UTC(2020,0,1);
    const dayString=d=>Number.isInteger(d)&&d>=0&&d<40000?new Date(epoch+d*DAY).toISOString().slice(0,10):null;
    for(const market of ['alliance','horde']){
      const entry=source.markets?.[market];
      if(!entry||!isCopper(entry.records)||!Array.isArray(entry.quotes))throw Error('Invalid market coverage');
      if(new Set(entry.quotes.map(row=>row[0])).size!==entry.quotes.length||entry.records<entry.quotes.length)throw Error('Duplicate base IDs in market coverage');
      counts[market]=entry.records;
      for(const [id,day,copper,previousDay,previousCopper] of entry.quotes){
        if(!positiveInt(id))throw Error('Invalid base ID');
        observations.push({id,market,day:dayString(day),minimum:copper});
        if(Number.isInteger(day)&&Number.isInteger(previousDay)&&previousDay<day&&positiveInt(previousCopper)){
          observations.push({id,market,day:dayString(previousDay),minimum:previousCopper});
        }
      }
    }
    return {...preview,savedAt:source.savedAt,items:[...items.values()],observations,counts};
  }
  function rank(data,character,now){
    const book=priceBook(data,character.market,now);
    const routesById=new Map();
    for(const route of data.routes||[]){
      if(routeEligibility(route,character)!=='ineligible'&&!routesById.has(route.id))routesById.set(route.id,route);
    }
    const unique=new Set((data.observations||[]).filter(o=>o.market===character.market&&positiveInt(o.id)).map(o=>o.id));
    let current=0,eligible=0,staleCount=0;
    for(const series of book.values())if(now-series[0].at<=FRESH)current++;
    const items=[];
    for(const item of data.items||[]){
      const route=routesById.get(item.id);
      const eligibility=route?routeEligibility(route,character):null;
      const surplus=character.professions.includes(item.surplus)?item.surplus:null;
      const hasLevel=Number.isInteger(character.level);
      const cooking=hasLevel&&item.rawCooking>0&&character.level>=item.rawCooking;
      const fishing=hasLevel&&item.rawFishing>0&&character.level>=item.rawFishing;
      const lootLevel=hasLevel&&character.level<=5&&character.startingZone
        ? item.starterZones?.[character.market]?.[character.startingZone] : item.catalogLoot?.[character.market];
      const catalogLoot=hasLevel&&positiveInt(lootLevel)&&character.level>=lootLevel;
      if(!route&&!surplus&&!cooking&&!fishing&&!catalogLoot)continue;
      const series=book.get(item.id)||[];
      if(!series.length)continue;
      const latest=series[0];
      if(now-latest.at>FRESH){staleCount++;continue;}
      const premium=ahPremium(latest.minimum,item.vendor,data.auctionCut);
      if(!premium)continue;
      eligible++;
      if(premium.copper<=0)continue;
      const notes=popularity(item,series,data.scans,character.market,now);
      const group=cooking?(character.professions.includes('Cooking')?'Cooking':'Loot'):
        fishing?(character.professions.includes('Fishing')?'Fishing':'RawFish'):
        surplus||route?.profession||'Loot';
      const potentialReason=eligibility==='potential'&&!surplus&&!cooking&&!fishing?'skill':
        !route&&!surplus&&!cooking&&!fishing&&catalogLoot?'loot':null;
      items.push({item,group,premium:premium.copper,latest,previous:series[1]||null,popularity:notes,potential:potentialReason!==null,potentialReason});
    }
    const compare=(a,b)=>b.premium-a.premium||a.item.id-b.item.id;
    items.sort(compare);
    const groups=new Map();
    for(const x of items){
      if(!groups.has(x.group))groups.set(x.group,[]);
      const entries=groups.get(x.group);
      if(entries.length<5)entries.push(x);
    }
    const visible=[...groups.values()].flat();
    const popValue={High:3,Medium:2,Low:1,Unknown:0};
    // Do not re-order the table by proxies. In a close call (within 10%),
    // prefer a non-potential route, then only compare popularity if both have it.
    const best=items[0]||null;
    let insight=best;
    if(best){
      const near=visible.filter(x=>x.premium>=best.premium*.9);
      const base=near.some(x=>!x.potential)?near.filter(x=>!x.potential):near;
      insight=base.sort(compare)[0];
      if(insight.popularity.label!=='Unknown'){
        insight=base.filter(x=>x.popularity.label!=='Unknown').sort((a,b)=>popValue[b.popularity.label]-popValue[a.popularity.label]||compare(a,b))[0];
      }
    }
    return {groups:[...groups],best,insight,staleCount,coverage:{records:isCopper(data.counts?.[character.market])?data.counts[character.market]:null,analyzed:unique.size,current,eligible}};
  }
  globalThis.ProfitRadarEngine=Object.freeze({rank,hydrate,knownSkill,observationTime,priceBook,popularity,ahPremium,gatheringRevenue,craftingNetProfit,disenchantingExpectedProfit});
})();
