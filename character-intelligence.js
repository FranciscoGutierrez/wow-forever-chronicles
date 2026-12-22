(() => {
'use strict';
const U=window.ChronicleUI;if(!U)return;
const R=U.React,h=R.createElement;
const read=async(path,optional=false)=>{const r=await fetch(path,{cache:'no-cache'});if(optional&&r.status===404)return null;if(!r.ok)throw Error(path+': '+r.status);return r.json();};
const base='./data/characters/';
const registry=read(base+'registry.json');
const states=registry.then(async reg=>Object.fromEntries(await Promise.all(Object.keys(reg).map(async id=>[id,await read(base+id+'/current.json',true)]))));
window.CharacterIntelligence={registry,states};
const coin=n=>n==null?'—':Math.floor(n/10000)+'g '+Math.floor(n/100)%100+'s '+n%100+'c';
const date=s=>s.capturedAt?new Intl.DateTimeFormat(document.documentElement.lang==='es'?'es-MX':'en-US',{dateStyle:'medium',timeStyle:'short',timeZone:'America/Mexico_City'}).format(new Date(s.capturedAt)):s.observedDate||'—';
const textVal=v=>v==null?'—':String(v);
const metrics={
 Health:['Health','Vida',s=>s.resources?.Health],Mana:['Mana','Maná',s=>s.resources?.Mana],Armor:['Armor','Armadura',s=>s.resources?.Armor],
 Intellect:['Intellect','Intelecto',s=>s.attributes?.Intellect],Spirit:['Spirit','Espíritu',s=>s.attributes?.Spirit],
 Strength:['Strength','Fuerza',s=>s.attributes?.Strength],Agility:['Agility','Agilidad',s=>s.attributes?.Agility],Stamina:['Stamina','Aguante',s=>s.attributes?.Stamina],
 Gold:['Gold (copper)','Oro (cobre)',s=>s.progression?.goldCopper],Level:['Level','Nivel',s=>s.progression?.level],
 XP:['XP (%)','XP (%)',s=>s.progression?.xpRequired?100*s.progression.xp/s.progression.xpRequired:null],
 Ranged:['Ranged DPS','DPS a distancia',s=>s.combat?.rangedDps],Crit:['Spell crit (%)','Crítico mágico (%)',s=>s.combat?.spellCrit],
 SpellDamage:['Spell damage','Daño mágico',s=>s.combat?.spellDamage],NatureDamage:['Nature damage','Daño de naturaleza',s=>s.combat?.schoolDamage?.Nature],Healing:['Healing','Sanación',s=>s.combat?.healing],Melee:['Melee DPS','DPS cuerpo a cuerpo',s=>s.combat?.mainHandDps],Herbalism:['Herbalism','Herboristería',s=>s.skills?.Professions?.Herbalism?.skill],Alchemy:['Alchemy','Alquimia',s=>s.skills?.Professions?.Alchemy?.skill],Fishing:['Fishing','Pesca',s=>s.skills?.['Secondary Skills']?.Fishing?.skill],Tailoring:['Tailoring','Sastrería',s=>s.skills?.Professions?.Tailoring?.skill],Enchanting:['Enchanting','Encantamiento',s=>s.skills?.Professions?.Enchanting?.skill]
};
function App({id,snapshot,history,icons,benchmarks}){
 const [lang,L]=R.useState(document.documentElement.lang),[skin,S]=R.useState(document.documentElement.dataset.theme),[selected,P]=R.useState(history.length-1),[metric,M]=R.useState('Level');
 R.useEffect(()=>{const o=new MutationObserver(()=>{L(document.documentElement.lang);S(document.documentElement.dataset.theme)});o.observe(document.documentElement,{attributes:true,attributeFilter:['lang','data-theme']});return()=>o.disconnect()},[]);
 const es=lang==='es',t=(a,b)=>es?b:a, s=history[selected]||snapshot;
 const entries=(obj)=>Object.entries(obj||{});
 const table=(headers,rows)=>h('div',{style:{overflowX:'auto'}},h('table',{style:{width:'100%',borderCollapse:'collapse'}},h('thead',null,h('tr',null,headers.map((x,i)=>h('th',{key:i,scope:'col',style:{textAlign:'left',padding:6,borderBottom:'1px solid var(--rule)'}},x)))),h('tbody',null,rows.map((row,i)=>h('tr',{key:i},row.map((x,j)=>h('td',{key:j,style:{padding:6,borderBottom:'1px solid var(--rule)',verticalAlign:'top'}},x)))))));
 const options=Object.entries(metrics).map(([value,v])=>({value,label:v[es?1:0]}));
 const vals=history.map((x,i)=>({i,v:metrics[metric][2](x)})).filter(x=>Number.isFinite(x.v));
 const max=Math.max(1,...vals.map(x=>x.v));
 const chart=h('div',{style:{display:'grid',gap:8,margin:'12px 0'}},vals.length?vals.map(({i,v})=>h('div',{key:i,style:{display:'grid',gridTemplateColumns:'65px minmax(0,1fr) 80px',alignItems:'center',gap:8}},h('span',null,t('Lv. ','Nv. ')+history[i].progression.level),h('div',{style:{height:12,background:'var(--rule)',borderRadius:3}},h('div',{style:{height:12,width:100*v/max+'%',background:'var(--gold)',borderRadius:3}})),h('span',null,Number(v.toFixed(2))))):h('p',null,t('No observations','Sin observaciones')));
 const changes=[];for(let i=1;i<history.length;i++){const a=history[i-1],b=history[i];const events=[];if(a.progression.level!==b.progression.level)events.push(t('Level ','Nivel ')+a.progression.level+' → '+b.progression.level);
 if(a.equipment&&b.equipment)for(const [slot,item] of entries(b.equipment))if(Object.hasOwn(a.equipment,slot)&&(a.equipment[slot]?.itemId!==item?.itemId||a.equipment[slot]?.name!==item?.name))events.push(slot+': '+(a.equipment[slot]?.name||'—')+' → '+(item?.name||'—'));
 if(a.talents&&b.talents&&JSON.stringify(a.talents)!==JSON.stringify(b.talents))events.push(t('Talent allocation changed','Cambió la asignación de talentos'));
 if(a.location&&b.location&&JSON.stringify(a.location)!==JSON.stringify(b.location))events.push([b.location.zone,b.location.subzone].filter(Boolean).join(' · '));
 for(const [p,v] of entries(b.skills?.Professions))if(a.skills?.Professions?.[p]&&a.skills.Professions[p].skill!==v.skill)events.push(p+': '+a.skills.Professions[p].skill+' → '+v.skill);
 if(events.length)changes.push([date(b),events.join(' · ')]);
 }
 const keys=['Strength','Agility','Stamina','Intellect','Spirit'];
 const group=(benchmarks?.groups||[]).find(g=>g.level===s.progression.level&&g.race===(s.identity||snapshot.identity)?.race&&g.class===(s.identity||snapshot.identity)?.class&&g.faction===(s.identity||snapshot.identity)?.market);
 const med=group?.median||{};
 const delta=(v,b)=>Number.isFinite(v)&&Number.isFinite(b)&&b!==0?((v-b)/b*100):null;
 const deltaText=(v,b)=>{const d=delta(v,b);return d==null?'—':(d>0?'+':'')+d.toFixed(1)+'%';};
 const peerLegend=h('span',{style:{display:'inline-flex',alignItems:'center',gap:6}},h('i',{style:{width:24,borderTop:'2px dashed #5798d1'}}),t('Peer median','Mediana de comparables'));
 const benchmarkTable=group?h('section',{style:{margin:'1rem 0'}},h('h3',null,t('Level benchmark','Referencia por nivel')),h('p',{className:'sub'},group.race+' · '+group.class+' · '+t('Level ','Nivel ')+group.level+' · n = '+group.peers.length+' · '+t('Exploratory sample','Muestra exploratoria')),table([t('Attribute','Atributo'),t('Character','Personaje'),t('Median','Mediana'),t('Difference','Diferencia')],[...keys,'Health','Mana','Armor'].map(k=>{const v=s.attributes?.[k]??s.resources?.[k],b=med[k];return [metrics[k][es?1:0],textVal(v),textVal(b),deltaText(v,b)];})),h('details',{style:{marginTop:12}},h('summary',null,t('Sources and methodology','Fuentes y metodología')),h('p',{className:'sub'},t('Median of publicly listed same-race/class/level characters, including US and EU and different realm types. Convenience sample, not representative. Gear, buffs and specialization are not controlled. Not base stats or a gear score.','Mediana de personajes públicos de la misma raza, clase y nivel, de US y EU y distintos tipos de reino. Muestra de conveniencia, no representativa. No controla equipo, buffs ni especialización. No son atributos base ni gear score.')),h('p',{className:'sub'},t('Collected: ','Recopilado: ')+group.collectedDate),h('ul',null,group.peers.map(p=>h('li',{key:p.url},h('a',{href:p.url,target:'_blank',rel:'noopener noreferrer'},p.name),' · '+p.region.toUpperCase()+' · '+p.realm+' · '+p.lastChecked))))):h('p',{className:'sub'},t('No matching peer benchmark for this race, class and level yet.','Aún no hay referencia de comparables para esta raza, clase y nivel.'));

 const complete=x=>keys.every(k=>Number.isFinite(x?.attributes?.[k]));
 const ceiling=Math.max(10,Math.ceil(Math.max(0,...history.flatMap(x=>keys.map(k=>x.attributes?.[k]).filter(Number.isFinite)),...keys.map(k=>s.attributes?.[k]).filter(Number.isFinite),...keys.map(k=>med[k]).filter(Number.isFinite))/10)*10);
 const point=(i,v,r=100)=>{const a=-Math.PI/2+i*2*Math.PI/5;return [200+r*v/ceiling*Math.cos(a),150+r*v/ceiling*Math.sin(a)];};
 const poly=x=>keys.map((k,i)=>point(i,x.attributes[k]).map(v=>v.toFixed(2)).join(',')).join(' ');
 const lower=history.slice(0,selected).filter(x=>complete(x)&&x.progression.level<s.progression.level);
 const previousLevel=lower.length?Math.max(...lower.map(x=>x.progression.level)):null;
 const candidates=lower.filter(x=>x.progression.level===previousLevel);
 const prior=candidates.filter(x=>x.source?.buffed===false).at(-1)||candidates.at(-1);
 const hasPrevious=!!prior;
 const priorLabel=prior?t('Level ','Nivel ')+prior.progression.level+(prior.source?.buffed===false?t(' · no buffs',' · sin buffs'):t(' · buffs possible',' · posibles buffs')):'';
 const priorLegend=h('span',{style:{display:'inline-flex',alignItems:'center',gap:6}},h('i',{style:{width:24,borderTop:'2px dashed #5798d1'}}),priorLabel);
 const labels=[[200,26],[326,107],[282,252],[118,252],[74,107]];
 const radar=complete(s)?h('figure',{style:{margin:'1rem auto',maxWidth:440}},h('h3',null,t('Primary attributes','Atributos principales')),h('svg',{viewBox:'0 0 400 290',role:'img','aria-label':keys.map(k=>metrics[k][es?1:0]+': '+s.attributes[k]+(hasPrevious?' / '+prior.attributes[k]:'')).join(', '),style:{width:'100%',height:'auto',display:'block',overflow:'visible'}},
 ...[.25,.5,.75,1].map(q=>h('polygon',{key:q,points:keys.map((k,i)=>point(i,ceiling*q).map(v=>v.toFixed(2)).join(',')).join(' '),fill:'none',stroke:'currentColor',strokeOpacity:.22,strokeWidth:1})),
 ...keys.map((k,i)=>{const [x,y]=point(i,ceiling);return h('line',{key:k,x1:200,y1:150,x2:x,y2:y,stroke:'currentColor',strokeOpacity:.22})}),
 h('polygon',{points:poly(s),fill:'#c69b48',fillOpacity:.24,stroke:'#c69b48',strokeWidth:2.5,strokeLinejoin:'round'}),
 hasPrevious?h('polygon',{points:poly(prior),fill:'none',stroke:'#5798d1',strokeDasharray:'6 4',strokeWidth:2,strokeLinejoin:'round'}):null,
 ...keys.map((k,i)=>{const [x,y]=labels[i];return h('text',{key:k,x,y,textAnchor:'middle',fill:'currentColor',fontSize:12},h('tspan',{x,dy:0},metrics[k][es?1:0]),h('tspan',{x,dy:16,fontWeight:700},String(s.attributes[k])),hasPrevious?h('tspan',{fill:'#5798d1',fontWeight:400},' / '+prior.attributes[k]):null)})),
 h('figcaption',{className:'sub',style:{textAlign:'center'}},h('span',{style:{display:'inline-flex',alignItems:'center',gap:6}},h('i',{style:{width:24,borderTop:'2px solid #c69b48'}}),t('Character','Personaje')),hasPrevious?h(R.Fragment,null,' · ',priorLegend):null,h('br'),!hasPrevious?t('No earlier level with complete attributes. ','No hay nivel anterior con atributos completos. '):prior.progression.level!==s.progression.level-1?t('Nearest recorded lower level. ','Nivel inferior registrado más cercano. '):null,t('Shared scale: 0–','Escala común: 0–')+ceiling+' '+t('attribute points','puntos de atributo'))):h('p',null,t('Complete primary attributes not recorded.','Atributos principales incompletos.'));
 const profs=entries(s.skills?.Professions).concat(entries(s.skills?.['Secondary Skills']),entries(s.skills?.['Weapon Skills']));
 const resourceBars=h('section',{style:{margin:'1rem 0',display:'grid',gap:12}},h('h3',{style:{margin:0}},t('Vital resources','Recursos vitales')),...[['Health','Vida','#bd4b50'],['Mana','Maná','#487fca']].map(([key,esLabel,color])=>{const v=s.resources?.[key],b=med[key],historical=Math.max(1,...history.map(x=>x.resources?.[key]).filter(Number.isFinite),Number.isFinite(v)?v:0),scale=Math.max(historical,Number.isFinite(b)?b:0)*1.1;return h('div',{key},h('div',{style:{display:'flex',justifyContent:'space-between',gap:8,marginBottom:5}},h('strong',null,t(key,esLabel)),h('strong',null,textVal(v))),Number.isFinite(v)?h('div',{role:'img','aria-label':t(key,esLabel)+': '+v+(Number.isFinite(b)?'; '+t('peer median','mediana de comparables')+': '+b:''),style:{height:20,borderRadius:4,background:'var(--rule)',position:'relative'}},h('div',{style:{height:'100%',width:100*v/scale+'%',background:color,borderRadius:4}}),Number.isFinite(b)?h('span',{title:t('Peer median: ','Mediana: ')+b,style:{position:'absolute',left:100*b/scale+'%',top:-3,bottom:-3,width:3,background:'#e5c77a',boxShadow:'0 0 0 1px #222'}}):null):null,h('small',{className:'sub'},Number.isFinite(b)?t('Median: ','Mediana: ')+b+' · '+deltaText(v,b):t('Recorded maximum: ','Máximo registrado: ')+historical));}),h('p',{className:'sub',style:{margin:0}},t('Recorded capacity; gold marker = peer median when available. Not live health or mana remaining.','Capacidad registrada; marcador dorado = mediana de comparables cuando existe. No representa vida o maná restante en tiempo real.')));
 const xp=metrics.XP[2](s);
 const visualCard=(label,value,detail)=>h('div',{key:label,style:{padding:'12px 14px',border:'1px solid var(--rule)',borderRadius:6,minWidth:0}},h('small',{className:'sub'},label),h('div',{style:{fontSize:'1.55rem',fontWeight:650,lineHeight:1.3,overflowWrap:'anywhere'}},value),detail?h('small',{className:'sub'},detail):null);
 const grid=(...children)=>h('div',{style:{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,145px),1fr))',gap:10,margin:'12px 0'}},...children);
 const skillBars=(rows)=>h('div',{style:{display:'grid',gap:10}},...rows.map(([name,v])=>h('div',{key:name},h('div',{style:{display:'flex',justifyContent:'space-between',gap:8}},h('span',null,name),h('strong',null,v.skill+'/'+v.max)),h(U.Progress,{percent:v.max?Math.min(100,100*v.skill/v.max):0,showInfo:false,strokeColor:'var(--gold)',size:'small'}))));
 const primarySkills=entries(s.skills?.Professions);
 const secondary=entries(s.skills?.['Secondary Skills']).concat(entries(s.skills?.['Weapon Skills']));

 const financial=(()=>{
 const balance=s.progression?.goldCopper;
 if(!Number.isFinite(balance))return null;
 const records=history.slice(0,selected+1).filter(x=>Number.isFinite(x.progression?.goldCopper));
 const amounts=records.map(x=>x.progression.goldCopper);
 const previous=amounts.length>1?amounts[amounts.length-2]:null;
 const change=previous===null?null:balance-previous;
 const goal=[1,5,10,25,50,100,250,500,1000].map(x=>x*10000).find(x=>x>balance);
 const high=Math.max(balance,...amounts),ceiling=Math.max(10000,Math.ceil(high/10000)*10000);
 const px=i=>46+324*i/Math.max(1,records.length-1),py=v=>142-116*v/ceiling;
 const plot=records.length>1?h('svg',{viewBox:'0 0 390 176',role:'img','aria-label':t('Recorded gold balance over time','Saldo de oro registrado a lo largo del tiempo'),style:{width:'100%',height:'auto',display:'block',maxWidth:640,margin:'8px auto'}},
 ...[0,.5,1].map(q=>h('g',{key:q},h('line',{x1:46,x2:370,y1:py(ceiling*q),y2:py(ceiling*q),stroke:'currentColor',strokeOpacity:.16}),h('text',{x:40,y:py(ceiling*q)+4,textAnchor:'end',fontSize:10,fill:'currentColor'},(ceiling*q/10000)+'g'))),
 h('polyline',{points:amounts.map((v,i)=>px(i)+','+py(v)).join(' '),fill:'none',stroke:'var(--gold)',strokeWidth:2.5,strokeLinejoin:'round'}),
 ...records.map((x,i)=>h('circle',{key:i,cx:px(i),cy:py(amounts[i]),r:3,fill:'var(--gold)'},h('title',null,date(x)+' · '+coin(amounts[i])))),
 ...[0,records.length-1].map(i=>h('text',{key:i,x:px(i),y:160,textAnchor:i===0?'start':'end',fontSize:10,fill:'currentColor'},t('Lv. ','Nv. ')+records[i].progression.level))):null;
 return h('section',{style:{border:'1px solid var(--rule)',borderRadius:6,padding:14,margin:'16px 0'}},h('h3',{style:{margin:'0 0 8px'}},t('Financial Progress','Progreso económico')),h('strong',{style:{fontSize:'1.6rem',color:'var(--gold)'}},coin(balance)),change===null?null:h('p',{className:'sub',style:{margin:'4px 0'}},(change>0?'+':change<0?'−':'')+coin(Math.abs(change))+(previous>0?' ('+(change>0?'+':'')+(100*change/previous).toFixed(1)+'%)':'')+' · '+t('Since previous recorded balance','Desde el saldo anterior')),plot,h('p',{className:'sub'},t('Recorded peak: ','Máximo registrado: ')+coin(high)),goal?h(R.Fragment,null,h('div',{style:{display:'flex',justifyContent:'space-between',gap:8}},h('span',null,t('Next milestone','Siguiente meta')+' · '+goal/10000+'g'),h('strong',null,(100*balance/goal).toFixed(1)+'%')),h(U.Progress,{percent:Math.max(0,Math.min(100,100*balance/goal)),showInfo:false,strokeColor:'var(--gold)',size:'small'})):null,h('small',{className:'sub'},t('Recorded balances, not net profit.','Saldos registrados, no beneficio neto.')));
 })();
 const overview=h(R.Fragment,null,
 h('p',{className:'sub'},date(s)+' · '+(s.source?.partial?t('Partial record','Registro parcial'):s.source?.buffed===false?t('Exporter snapshot · no buffs','Exportación · sin buffs'):t('Exporter snapshot · buffs possible','Exportación · posibles buffs'))),
 h('div',{style:{border:'1px solid var(--rule)',borderRadius:6,padding:'14px',margin:'12px 0'}},
 h('div',{style:{display:'flex',justifyContent:'space-between',alignItems:'baseline',gap:8,flexWrap:'wrap'}},h('strong',{style:{fontSize:'1.6rem'}},t('Level ','Nivel ')+s.progression.level),h('span',{className:'sub'},Number.isFinite(xp)?xp.toFixed(1)+'% XP':'—')),
 Number.isFinite(xp)?h(R.Fragment,null,h(U.Progress,{percent:Math.max(0,Math.min(100,xp)),showInfo:false,strokeColor:'var(--gold)'}),h('small',{className:'sub'},s.progression.xp.toLocaleString()+' / '+s.progression.xpRequired.toLocaleString()+' XP'+(s.progression.restedXp!=null?' · '+t('Rested: ','Descansada: ')+s.progression.restedXp.toLocaleString():''))):null,
 h('p',{style:{margin:'10px 0 0'}},[s.location?.subzone,s.location?.zone].filter(Boolean).join(' · ')||t('Location not recorded','Ubicación sin registrar'))),
 grid(visualCard(t('Armor','Armadura'),textVal(s.resources?.Armor)),visualCard(t('Talent points','Puntos de talento'),s.talents?String(s.talents.reduce((a,b)=>a+b.points,0)):'—',s.talents?.filter(x=>x.points>0).map(x=>x.tree+' '+x.points).join(' · '))),
 resourceBars,
 financial,
 s.source?.note?h('p',{className:'sub'},id==='aurora'?t('Some fields may be missing; active buffs affect comparisons.','Pueden faltar campos; los buffs activos afectan las comparaciones.'):s.source.note):null,h('h3',null,t('Combat','Combate')),
 grid(visualCard(t('Spell Damage','Daño mágico'),textVal(s.combat?.spellDamage),s.combat?.schoolDamage?Object.entries(s.combat.schoolDamage).filter(([,v])=>v!==s.combat.spellDamage).map(([k,v])=>k+' '+v).join(' · '):undefined),id==='aurora'?visualCard(t('Healing','Sanación'),textVal(s.combat?.healing)):visualCard(t('Ranged DPS','DPS a distancia'),textVal(s.combat?.rangedDps)),visualCard(t('Spell crit','Crítico mágico'),s.combat?.spellCrit==null?'—':s.combat.spellCrit+'%'),visualCard(t('Mana regen','Regeneración de maná'),textVal(s.combat?.mp5Out),t('MP5 outside casting','MP5 fuera de casteo'))),
 id==='aurora'?grid(visualCard(t('Melee DPS','DPS físico'),textVal(s.combat?.mainHandDps)),visualCard(t('Spell hit','Golpe mágico'),s.combat?.spellHit==null?'—':s.combat.spellHit+'%'),visualCard(t('Mana regen in combat','Regeneración al castear'),textVal(s.combat?.mp5Casting))):null,primarySkills.length?h('section',null,h('h3',null,t('Professions','Profesiones')),skillBars(primarySkills)):null,
 secondary.length?h('details',{style:{margin:'14px 0'}},h('summary',null,t('Other skills','Otras habilidades')),skillBars(secondary)):null);
 const gear=s.equipment?table([t('Slot','Ranura'),t('Item','Objeto'),t('Details','Detalles')],entries(s.equipment).map(([slot,v])=>[slot,v?h('span',{style:{display:'inline-flex',alignItems:'center',gap:6}},window.WoWIcon?h(window.WoWIcon,{iconName:icons.items?.[v.itemId]?.[0],quality:icons.items?.[v.itemId]?.[1],size:24}):null,v.name):'—',v?'ilvl '+v.itemLevel+' · '+v.quality+' · '+v.tooltip.join(' · '):'—'])):h('p',null,t('Equipment not recorded','Equipo sin registrar'));
 const talents=s.talents?h(R.Fragment,null,h('p',{className:'sub'},t('Actual allocation, not the target build.','Asignación real, no la build objetivo.')), ...s.talents.map(tree=>h('div',{key:tree.tree},h('h3',null,tree.tree+' · '+tree.points+' pts'),...tree.nodes.map(n=>h('p',{key:n.name},n.name+' '+n.rank+'/'+n.maxRank))))):h('p',null,t('Talents not recorded','Talentos sin registrar'));
 return h(U.ConfigProvider,{theme:{algorithm:skin==='parchment'?U.theme.defaultAlgorithm:U.theme.darkAlgorithm}},h('section',{style:{margin:'1.2rem 0',padding:'1rem',border:'1px solid var(--rule)',borderRadius:5}},h('h2',null,t('Character Intelligence','Inteligencia de personaje')),h(U.Select,{'aria-label':t('Snapshot','Registro'),value:selected,onChange:P,style:{width:'100%',maxWidth:440},options:history.map((x,i)=>({value:i,label:t('Level ','Nivel ')+x.progression.level+' · '+date(x)+(x.source?.partial?' · '+t('partial','parcial'):'')}))}),h(U.Tabs,{items:[{key:'current',label:t('Overview','Perfil'),children:overview},{key:'attributes',label:t('Attributes','Atributos'),children:h(R.Fragment,null,resourceBars,radar,benchmarkTable,group?null:table([t('Attribute','Atributo'),t('Value','Valor')],keys.map(k=>[metrics[k][es?1:0],textVal(s.attributes?.[k])])) )},{key:'gear',label:t('Equipment','Equipo'),children:gear},{key:'talents',label:t('Current talents','Talentos actuales'),children:talents},{key:'history',label:t('Progress history','Histórico'),children:h(R.Fragment,null,h(U.Select,{'aria-label':t('Metric','Métrica'),value:metric,onChange:M,options,style:{width:220,maxWidth:'100%'}}),chart,h('p',{className:'sub'},t('Recorded observations only; missing values omitted.','Solo observaciones registradas; se omiten valores faltantes.')),table([t('Date','Fecha'),t('Change','Cambio')],changes))}]})));
}
Promise.all([registry,states,read('./data/wow-icon-map.json',true).catch(()=>null),read(base+'benchmarks.json',true).catch(()=>null)]).then(async([reg,all,icons,benchmarks])=>{
 for(const [id,s] of Object.entries(all)){
 if(!s)continue;const page=document.getElementById(id);if(!page)continue;
 for(const node of document.querySelectorAll('.card[href="#'+id+'"] .sub span, #'+id+' .reporthead .copy > span')){
 if(/^(Level|Nivel) \d+/.test(node.textContent))node.textContent=node.textContent.replace(/^(Level|Nivel) \d+/, '$1 '+Math.max(Number(page.dataset.observedLevel)||0,s.progression.level));
 }
 const history=await read(base+id+'/history.json',true)||[s];
 const host=document.createElement('div');host.id='character-intelligence-'+id;page.querySelector('.reporthead')?.after(host);if(!host.isConnected)page.append(host);
 U.createRoot(host).render(h(App,{id,snapshot:s,history,icons:icons||{},benchmarks}));
 }
}).catch(e=>console.warn('Character intelligence:',e));
})();