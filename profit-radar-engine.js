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
  function hydrate(preview,source,catalog,sourceData={},context={},icons={}){
    const zonesByItem=sourceData.sources||{};
    const localOverrides=new Map();
    for(const s of context.verified||[]){
      if(!localOverrides.has(s.id))localOverrides.set(s.id,[]);
      localOverrides.get(s.id).push({...s,verified:true});
    }
    if(source?.schema!==1||catalog?.schema!==1||!Number.isFinite(parseTime(source.savedAt)))throw Error('Invalid coverage data');
    const items=new Map((preview.items||[]).map(i=>[i.id,i]));
    for(const [id,name,vendor,alliance,horde,starterZones] of catalog.rows){
      if(!positiveInt(id)||typeof name!=='string'||!name||!isCopper(vendor))continue;
      const evidence={alliance:positiveInt(alliance)?alliance:null,horde:positiveInt(horde)?horde:null};
      const curated=items.get(id);
      if(curated)items.set(id,{...curated,catalogLoot:evidence,starterZones});
      else items.set(id,{id,en:name,es:name,vendor,catalogLoot:evidence,starterZones});
    }
    const counts={}, marketSavedAt={};
    const observations=[];
    const epoch=Date.UTC(2020,0,1);
    const dayString=d=>Number.isInteger(d)&&d>=0&&d<40000?new Date(epoch+d*DAY).toISOString().slice(0,10):null;
    for(const market of ['alliance','horde']){
      const entry=source.markets?.[market];
      if(!entry||!isCopper(entry.records)||!Array.isArray(entry.quotes))throw Error('Invalid market coverage');
      if(new Set(entry.quotes.map(row=>row[0])).size!==entry.quotes.length||entry.records<entry.quotes.length)throw Error('Duplicate base IDs in market coverage');
      counts[market]=entry.records;
      marketSavedAt[market]=Number.isFinite(parseTime(entry.savedAt))?entry.savedAt:source.savedAt;
      const priorCapture=entry.sameDay?.previousSavedAt, current=marketSavedAt[market];
      const replacements=Number.isFinite(parseTime(priorCapture))&&parseTime(priorCapture)<parseTime(current)&&Array.isArray(entry.sameDay?.changed)
        ?new Map(entry.sameDay.changed):new Map();
      for(const [id,day,copper,previousDay,previousCopper,prior=[]] of entry.quotes){
        if(!positiveInt(id))throw Error('Invalid base ID');
        if(replacements.has(id)){
          const before=replacements.get(id);
          if(positiveInt(before)&&before!==copper)observations.push({id,market,observedAt:priorCapture,minimum:before});
          observations.push({id,market,observedAt:current,minimum:copper});
        }else observations.push({id,market,day:dayString(day),minimum:copper});
        if(Number.isInteger(day)&&Number.isInteger(previousDay)&&previousDay<day&&positiveInt(previousCopper)){
          observations.push({id,market,day:dayString(previousDay),minimum:previousCopper});
        }
        for(const [older,amount] of prior){
          if(Number.isInteger(older)&&older<day&&positiveInt(amount))observations.push({id,market,day:dayString(older),minimum:amount});
        }
      }
    }
    for(const [id,item] of items){
      const evidence=(zonesByItem[id]||[]).map(([zone,side,level,kind,repeatable,rare])=>({zone,side,level,kind,repeatable:!!repeatable,rare:!!rare,verified:false}));
      const icon=icons.items?.[id];
      items.set(id,{...item,sources:[...evidence,...(localOverrides.get(id)||[])],
        verifiedStackSize:context.materials?.[id]?.stack??icon?.[2]??item.verifiedStackSize,
        iconName:icon?.[0],quality:icon?.[1]});
    }
    const scans=Array.isArray(source.scans)?source.scans:preview.scans;
    const scannedMarkets=new Map((scans||[]).map(s=>[s.id,s.market]));
    const knownPrices=new Set(observations.map(o=>o.market+':'+o.id));
    for(const o of source.scanObservations||[]){
      if(!o||scannedMarkets.get(o.scanId)!==o.market||!knownPrices.has(o.market+':'+o.id)||
        !positiveInt(o.minimum)||!Number.isFinite(parseTime(o.observedAt)))continue;
      observations.push({id:o.id,market:o.market,minimum:o.minimum,observedAt:o.observedAt,
        scanId:o.scanId,listedUnits:isCopper(o.listedUnits)?o.listedUnits:undefined});
    }
    return {...preview,savedAt:source.savedAt,items:[...items.values()],observations,scans,counts,marketSavedAt,marketContext:context,professionIcons:icons.professions||{}};
  }
  function priceConfidence(series){
    if(!series.length)return {status:'low',days:0};
    const latest=series[0];
    const day=at=>Math.floor((at-6*HOUR)/DAY);
    const previous=new Map();
    for(const o of series.slice(1)){
      const key=day(o.at);
      if(day(latest.at)!==key&&latest.at-o.at<=90*DAY&&!previous.has(key))previous.set(key,o.minimum);
    }
    const values=[...previous.values()];
    if(values.length<20)return {status:'low',days:values.length};
    return {status:latest.minimum>Math.max(...values)?'above-range':latest.minimum<Math.min(...values)?'below-range':'in-range',days:values.length};
  }
  const keyFor=zone=>typeof zone==='string'?zone.trim().toLowerCase():'';
  function geography(sources,character,context){
    const known=keyFor(character.zone||character.startingZone);
    const configured=[...Object.entries(context?.zones||{})].find(([zone])=>keyFor(zone)===known)?.[1]||[];
    const nearby=new Set([...(character.nearbyZones||[]),...configured].map(keyFor));
    const faction=character.market==='alliance'?1:character.market==='horde'?2:0;
    const usable=(sources||[]).filter(s=>!!(s.side&faction)&&positiveInt(s.level)&&Number.isInteger(character.level)&&character.level>=s.level);
    const candidates=usable.map(source=>{
      const zone=keyFor(source.zone);
      const type=!known||!zone?'unknown':zone===known?'local':nearby.has(zone)?'nearby':'remote';
      return {source,type};
    });
    const order={local:3,nearby:2,remote:1,unknown:0};
    return candidates.sort((a,b)=>order[b.type]-order[a.type]||Number(!!b.source.verified)-Number(!!a.source.verified)||
      Number(!!b.source.repeatable)-Number(!!a.source.repeatable)||(b.source.chance||0)-(a.source.chance||0))[0]||{type:'unknown',source:null};
  }
  function recipeComparisons(data,character,book,now){
    if(!unit(data.auctionCut))return [];
    const items=new Map((data.items||[]).map(i=>[i.id,i]));
    const materials=data.marketContext?.materials||{};
    const quote=id=>{const last=book.get(id)?.[0];return last&&now-last.at<=FRESH?last.minimum:null;};
    const cost=(id,qty,heldOnly=false)=>{
      const p=quote(id), vendor=items.get(id)?.vendor, buy=materials[id]?.vendorBuy;
      if(isCopper(buy)&&!heldOnly)return buy*qty; // available only if a vendor stocks it
      if(p==null)return null;
      return Math.max(isCopper(vendor)?vendor*qty:0,afterCut(p*qty,data.auctionCut));
    };
    return (data.marketContext?.recipes||[]).filter(r=>character.professions.includes(r.profession)).map(r=>{
      const market=quote(r.id), npc=materials[r.id]?.vendorSell??items.get(r.id)?.vendor;
      const net=market==null?null:afterCut(market*r.out,data.auctionCut);
      const destination=isCopper(npc)&&npc*r.out>=(net??0)?'npc':'ah';
      const output=destination==='npc'?npc*r.out:net;
      const inputs=r.chainInputs||r.inputs, costs=inputs.map(([id,q])=>cost(id,q));
      const alt=r.chainInputs?r.inputs.map(([id,q])=>cost(id,q)):null;
      const altCopper=alt&&!alt.includes(null)&&output!=null?output-alt.reduce((a,b)=>a+b,0):null;
      const skill=knownSkill(character,r.profession);
      // Not craftingNetProfit: unknown deposits, training, tools and recipe mastery.
      return {key:r.key,destination,copper:costs.includes(null)||output==null?null:output-costs.reduce((a,b)=>a+b,0),
        altCopper,skill:r.skill,tool:r.tool,source:r.source,requirementsConfirmed:skill!=null&&skill>=r.skill&&
          character.knownRecipes?.includes(r.spellId)===true&&(!r.tool||character.tools?.includes(r.tool)===true)};
    });
  }
  const attemptBases={drop:'looted-corpse',skinning:'skin',mining:'node',herbalism:'node',fishing:'cast',craft:'craft'};
  const gatheringProfessions={skinning:'Skinning',mining:'Mining',herbalism:'Herbalism',fishing:'Fishing'};
  function farmMethod(source){
    return source.kind==='gather'
      ? Object.keys(gatheringProfessions).find(k=>gatheringProfessions[k]===source.profession) : source.kind;
  }
  function dropEvidence(source){
    const kind=farmMethod(source);
    if(source.edition!=='forever'||source.verified!==true||!attemptBases[kind]||
      typeof source.source!=='string'||!/^https:\/\//.test(source.source)||
      source.attemptBasis!==attemptBases[kind]||!unit(source.chance)||source.chance<=0)return null;
    const sample=positiveInt(source.n)?source.n:null;
    const meanQuantity=Number.isFinite(source.meanQuantity)&&source.meanQuantity>=1?source.meanQuantity:null;
    return {kind,basis:source.attemptBasis,chance:source.chance,sample,meanQuantity,
      confidence:sample===null?'sample-unreported':'observed-sample',source:source.source,
      actor:source.actor||null,zone:source.zone,minLevel:source.minLevel??source.level,maxLevel:source.maxLevel??source.level};
  }
  function farmAccess(source,character,context){
    const geo=geography([source],character,context);
    if(!['local','nearby'].includes(geo.type)||source.repeatable!==true)return null;
    const method=farmMethod(source);
    if(method==='drop')return geo;
    const profession=gatheringProfessions[method]||source.profession;
    const skill=knownSkill(character,profession);
    if(!character.professions.includes(profession)||skill==null||!isCopper(source.skill)||skill<source.skill)return null;
    if(source.tool&&!character.tools?.includes(source.tool))return null;
    if(method==='craft'&&(!positiveInt(source.spellId)||!character.knownRecipes?.includes(source.spellId)||
      (source.station&&!character.stations?.includes(source.station))))return null;
    return geo;
  }
  function farmEstimate({entry,source,evidence,character,context,cut,now}){
    if(!entry.latest||!Number.isFinite(entry.latest.at)||entry.latest.at>now||now-entry.latest.at>FRESH||
      evidence.sample==null||evidence.meanQuantity==null||typeof character.id!=='string'||!source.farmId)return null;
    const registered=(context.farmSessions||[]).filter(s=>s.characterId===character.id&&s.farmId===source.farmId&&
      s.market===character.market&&s.level===character.level&&keyFor(s.zone)===keyFor(source.zone)&&
      s.attemptBasis===evidence.basis&&s.mode==='observed'&&Number.isFinite(parseTime(s.observedAt))&&parseTime(s.observedAt)<=now);
    let count=0,seconds=0,cost=0,completeCosts=true,used=0;
    for(const s of registered){
      const parts=[s.activitySeconds,s.travelSeconds,s.recoverySeconds,s.otherSeconds??0];
      // Explicit wall-clock duration includes travel/recovery; do not add the parts twice.
      const elapsed=Number.isFinite(s.elapsedSeconds)&&s.elapsedSeconds>0?s.elapsedSeconds:
        parts.every(n=>Number.isFinite(n)&&n>=0)?parts.reduce((a,b)=>a+b,0):0;
      if(!Number.isInteger(s.attempts)||s.attempts<0||elapsed<=0)continue;
      if(s.creaturesKilled!=null&&(!Number.isInteger(s.creaturesKilled)||s.creaturesKilled<s.attempts))continue;
      if(evidence.kind==='craft'&&(!isCopper(s.operatingCopper)||s.includesInputOpportunityCost!==true))continue;
      count+=s.attempts;seconds+=elapsed;used++;
      if(isCopper(s.operatingCopper))cost+=s.operatingCopper;else completeCosts=false;
    }
    const netUnit=afterCut(entry.latest.minimum,cut);
    if(!used||count<=0||netUnit==null)return null;
    const attemptsPerHour=count*3600/seconds;
    const unitsPerHour=attemptsPerHour*evidence.chance*evidence.meanQuantity;
    const npc=entry.item.vendor;
    const destination=isCopper(npc)&&npc>=netUnit?'npc':'ah';
    const materialCopperPerHour=unitsPerHour*(destination==='npc'?npc:netUnit);
    return {attemptsPerHour,unitsPerHour,materialCopperPerHour,destination,
      afterCostsCopperPerHour:completeCosts?materialCopperPerHour-cost*3600/seconds:null,
      confirmedSalesCopperPerHour:null,sessions:used,seconds};
  }
  function premiumPerHour(entry,stats){
    const premium=entry?.premium;
    if(!Number.isFinite(premium)||premium<=0||!stats?.scenarioAllowed)return null;
    if (Number.isFinite(stats.farm?.unitsPerHour))return {mode:'observed',copperPerHour:premium*stats.farm.unitsPerHour};
    const evidence=stats.evidence;
    if(!evidence?.sample||!unit(evidence.chance)||evidence.chance<=0)return null;
    const attemptsPerHour=60, meanQuantity=evidence.meanQuantity??1;
    return {mode:'scenario',copperPerHour:attemptsPerHour*evidence.chance*meanQuantity*premium,
      attemptsPerHour,meanQuantity,quantityAssumed:evidence.meanQuantity==null};
  }
  function rank(data,character,now){
    const book=priceBook(data,character.market,now);
    const routesById=new Map(),materialProfessions=new Map();
    for(const route of data.routes||[]){
      if(route.kind==='gather'&&route.profession&&!materialProfessions.has(route.id))materialProfessions.set(route.id,route.profession);
      if(routeEligibility(route,character)!=='ineligible'&&!routesById.has(route.id))routesById.set(route.id,route);
    }
    const unique=new Set((data.observations||[]).filter(o=>o.market===character.market&&positiveInt(o.id)).map(o=>o.id));
    let current=0,eligible=0,staleCount=0;
    for(const series of book.values())if(now-series[0].at<=FRESH)current++;
    const items=[],farmItems=[];
    for(const item of data.items||[]){
      const route=routesById.get(item.id);
      const eligibility=route?routeEligibility(route,character):null;
      const surplus=character.professions.includes(item.surplus)?item.surplus:null;
      const hasLevel=Number.isInteger(character.level);
      const rawFood=positiveInt(item.rawCooking),rawFish=positiveInt(item.rawFishing);
      const cooking=hasLevel&&rawFood&&character.level>=item.rawCooking;
      const fishing=hasLevel&&rawFish&&character.level>=item.rawFishing;
      const geo=geography(item.sources,character,data.marketContext);
      const lootLevel=item.catalogLoot?.[character.market];
      const catalogLoot=hasLevel&&positiveInt(lootLevel)&&character.level>=lootLevel;
      if(!route&&!surplus&&!cooking&&!fishing&&!catalogLoot&&!geo.source)continue;
      const series=book.get(item.id)||[];
      if(!series.length)continue;
      const latest=series[0];
      if(now-latest.at>FRESH){staleCount++;continue;}
      const premium=ahPremium(latest.minimum,item.vendor,data.auctionCut);
      if(!premium)continue;
      eligible++;
      const notes=popularity(item,series,data.scans,character.market,now);
      // Market groups describe the item, not abilities the character learned.
      // Fish can be a cooking reagent too, but still belongs in exactly one group.
      const group=rawFish?'RawFish':rawFood?'RawFood':
        item.commercialProfession||item.surplus||materialProfessions.get(item.id)||route?.profession||'Loot';
      // Retain the source data and coverage; keep general loot out of every recommendation.
      if(group==='Loot')continue;
      const potentialReason=eligibility==='potential'&&!surplus&&!cooking&&!fishing?'skill':
        !route&&!surplus&&!cooking&&!fishing&&catalogLoot?'loot':null;
      const entry={item,group,premium:premium.copper,latest,previous:series[1]||null,popularity:notes,
        geography:geo,priceConfidence:priceConfidence(series),potential:potentialReason!==null,potentialReason};
      farmItems.push(entry);
      if(premium.copper>0)items.push(entry);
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
    const context=data.marketContext||{};
    const measured=[],candidates=[],dropStats=[];
    for(const entry of farmItems){
      for(const s of entry.item.sources||[]){
        const evidence=dropEvidence(s);
        if(!evidence)continue;
        const observed=geography([s],character,context);
        if(!observed.source)continue;
        const geo=farmAccess(s,character,context);
        const scenarioAllowed=!!geo&&!['above-range','below-range'].includes(entry.priceConfidence.status);
        dropStats.push({...entry,geography:observed,evidence,farm:null,scenarioAllowed});
        if(!geo)continue;
        const farm=farmEstimate({entry,source:s,evidence,character,context,cut:data.auctionCut,now});
        const candidate={...entry,geography:geo,evidence,farm,scenarioAllowed};
        // Outlier quotes still appear in the sell table, but aren't a sound farm basis.
        if(!['above-range','below-range'].includes(entry.priceConfidence.status)){
          if(farm)measured.push(candidate);
          if(!s.rare&&(!farm||(farm.afterCostsCopperPerHour??farm.materialCopperPerHour)>0))candidates.push(candidate);
        }
      }
    }
    const fullCosts=measured.length>0&&measured.every(x=>x.farm.afterCostsCopperPerHour!==null);
    const metric=fullCosts?'afterCostsCopperPerHour':'materialCopperPerHour';
    measured.sort((a,b)=>b.farm[metric]-a.farm[metric]||b.farm.seconds-a.farm.seconds||compare(a,b));
    // Without a measured hour this is a local lead, not a performance ranking.
    candidates.sort((a,b)=>Number(b.geography.type==='local')-Number(a.geography.type==='local')||
      (b.evidence.sample??0)-(a.evidence.sample??0)||a.item.id-b.item.id);
    const bestFarm=measured[0]&&measured[0].farm[metric]>0?measured[0]:null;
    const farmLead=candidates[0]||null;
    const distance={local:3,nearby:2,remote:1,unknown:0};
    dropStats.sort((a,b)=>distance[b.geography.type]-distance[a.geography.type]||
      (b.evidence.sample??0)-(a.evidence.sample??0));
    const farmByItem=new Map();
    for(const x of [bestFarm||farmLead,...measured,...dropStats])if(x&&!farmByItem.has(x.item.id))farmByItem.set(x.item.id,x);
    return {groups:[...groups],best,insight,active:bestFarm||farmLead,bestFarm,farmLead,farmMetric:metric,farmByItem,crafts:recipeComparisons(data,character,book,now),staleCount,coverage:{records:isCopper(data.counts?.[character.market])?data.counts[character.market]:null,analyzed:unique.size,current,eligible}};
  }
  globalThis.ProfitRadarEngine=Object.freeze({rank,hydrate,dropEvidence,farmEstimate,premiumPerHour,geography,priceConfidence,recipeComparisons,knownSkill,observationTime,priceBook,popularity,ahPremium,gatheringRevenue,craftingNetProfit,disenchantingExpectedProfit});
})();
