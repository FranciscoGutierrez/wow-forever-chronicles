(function(root){
'use strict';
const BASE='https://forever-ah.com/v1', CACHE='chronicles-exchange-live-v1', HOUR=3600000;
const IDS={'strange-dust':10940,'light-leather':2318,'medium-leather':2319,'wool-cloth':2592,'briarthorn':2450,'swiftthistle':2452,'earthroot':2449,'mageroyal':785,'silverleaf':765,'copper-ore':2770,'peacebloom':2447};
const time=x=>typeof x==='string'&&Number.isFinite(Date.parse(x));
const positive=x=>Number.isSafeInteger(x)&&x>0;
function read(storage){try{const x=JSON.parse(storage.getItem(CACHE));if(x?.version===1&&x.items&&typeof x.items==='object')return x;}catch{}return {version:1,items:{},attempt:0};}
function save(storage,x){try{storage.setItem(CACHE,JSON.stringify(x));}catch{}}
function pickHouse(raw){const list=Array.isArray(raw)?raw:raw.houses||raw.rows||[];const h=list.find(x=>x.region==='us'&&x.house_id===114&&x.house_type==='real'&&x.ruleset_id===2);if(!h||!positive(h.house_key))throw Error('Horde US Normal house unavailable');return h.house_key;}
function auctions(raw,house){
 if(!time(raw.as_of)||!Array.isArray(raw.rows)||!Number.isSafeInteger(raw.total_auctions)||raw.total_auctions<0)throw Error('Invalid auction snapshot');
 if(raw.rows.some(r=>r.house_key!==house||r.house_id!==114))throw Error('Wrong house');
 const rows=raw.rows.filter(r=>positive(r.unit_buyout)&&positive(r.quantity)&&positive(r.count));
 const buy=rows.length?Math.min(...rows.map(r=>r.unit_buyout)):null;
 const qty=buy===null?null:rows.filter(r=>r.unit_buyout===buy).reduce((s,r)=>s+r.quantity*r.count,0);
 return {at:raw.as_of,buy,qty,partial:raw.rows.reduce((s,r)=>s+(positive(r.count)?r.count:0),0)<raw.total_auctions};
}
function stats(raw,house){if(raw.house_key!==house||!time(raw.computed_at)||!raw.stats||typeof raw.stats!=='object')throw Error('Invalid statistics');
 const s=raw.stats;return {marketAt:raw.computed_at,market:positive(s.market_value)?s.market_value:null,sold:Number.isFinite(s.sold_per_day)&&s.sold_per_day>=0?Math.round(s.sold_per_day):null,turnover:null};}
function history(raw,house,itemId,now){if(raw.house?.house_key!==house||raw.house?.house_id!==114||raw.item?.item_id!==itemId||raw.resolution!=='day'||!Array.isArray(raw.points))throw Error('Invalid history');
 const today=new Date(now).toISOString().slice(0,10),map=new Map();
 for(const p of raw.points)if(time(p.ts)&&positive(p.median_unit)&&p.ts.slice(0,10)<today)map.set(p.ts.slice(0,10),{day:p.ts.slice(0,10),median:p.median_unit});
 return {history:[...map.values()].sort((a,b)=>a.day.localeCompare(b.day)),historyDay:today,vendor:Number.isSafeInteger(raw.item.sell_price)&&raw.item.sell_price>=0?raw.item.sell_price:null};}
function overlay(item,live){if(!live||!time(live.at)||Date.parse(live.at)<Date.parse(item.at))return item;return {...item,market:null,marketAt:null,sold:null,turnover:null,history:[],...live,live:true};}
async function refresh({items,previous,emit,signal,fetcher=fetch,now=Date.now,delay=1100}){
 let last=0;const cache={...previous,items:{...previous.items},attempt:now()},errors=[];
 const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 async function get(path){if(signal?.aborted)throw Error('Aborted');const wait=last+delay-now();if(wait>0)await sleep(wait);if(signal?.aborted)throw Error('Aborted');last=now();const r=await fetcher(BASE+path,{signal,cache:'no-store'});if(!r.ok){const e=Error('HTTP '+r.status);e.status=r.status;if(r.status===429){const header=r.headers?.get('Retry-After'),seconds=Number(header);e.retry=header?(Number.isFinite(seconds)?seconds*1000:Math.max(0,Date.parse(header)-now())||HOUR):HOUR;}throw e;}return r.json();}
 const targets=items.filter(i=>IDS[i.slug]);let done=0;
 function publish(){emit({...cache,items:{...cache.items}},{done,total:targets.length,errors:[...errors]});}
 try{
 const house=pickHouse(await get('/houses'));
 for(const i of targets){
 if(signal?.aborted)break;
 const itemId=IDS[i.slug],path='/houses/'+house+'/items/'+itemId,prev=cache.items[i.slug]||{},next={...prev};
 try{Object.assign(next,auctions(await get(path+'/auctions?limit=1000'),house));cache.items[i.slug]={...next};}catch(e){errors.push(i.slug+' auctions');if(e.status===429)throw e;}
 try{Object.assign(next,stats(await get(path+'/stats'),house));cache.items[i.slug]={...next};}catch(e){errors.push(i.slug+' stats');if(e.status===429)throw e;}
 const today=new Date(now()).toISOString().slice(0,10);
 if(next.historyDay!==today){try{const from=new Date(now()-30*86400000).toISOString().slice(0,10)+'T00:00:00Z',to=today+'T00:00:00Z';Object.assign(next,history(await get(path+'/history?from='+encodeURIComponent(from)+'&to='+encodeURIComponent(to)+'&resolution=day'),house,itemId,now()));cache.items[i.slug]={...next};}catch(e){errors.push(i.slug+' history');if(e.status===429)throw e;}}
 done++;publish();
 }
 }catch(e){errors.push(e.message);if(e.status===429)cache.retryAt=now()+Math.max(60000,e.retry||HOUR);}
 if(!signal?.aborted){cache.finished=now();cache.errors=errors.length;publish();}
 return cache;
}
const api={IDS,CACHE,HOUR,read,save,pickHouse,auctions,stats,history,overlay,refresh};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.ForeverAHFeed=api;
})(typeof window!=='undefined'?window:globalThis);
