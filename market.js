(() => {
  'use strict';
  const mount = document.getElementById('market-intelligence-root');
  const ui = window.ChronicleUI;
  if (!mount || !ui) return;
  const {React,createRoot,ConfigProvider,Tag,Select,theme}=ui;
  const h=React.createElement, {useState,useEffect}=React;
  const roster={
    luna:['Luna Dreamshard','alliance',4,['Tailoring','Enchanting']],
    rowan:['Rowan Ravenshade','alliance',25,['Skinning','Herbalism']],
    aveline:['Aveline Ravenshade','alliance',25,[]],
    rosaline:['Rosaline Witherstorm','horde',25,['Skinning','Mining']],
    rayven:['Rayven Witherstorm','horde',25,['Skinning','Engineering']],
    aurora:['Aurora Dreamshard','alliance',null,[]]
  };
  const byHash=()=> {
    const v=new URLSearchParams(location.hash.split('?')[1]).get('hero');
    return v && Object.hasOwn(roster,v) ? v : 'luna';
  };
  const locale=()=>document.documentElement.lang==='es'?'es':'en';
  const coin=(n,lang)=>{
    const i=Math.abs(n),g=Math.floor(i/10000),s=Math.floor(i/100)%100,c=i%100;
    return (n<0?'−':'')+[g?g+'g':'',s?s+(lang==='es'?'p':'s'):'',c||!g&&!s?c+'c':''].filter(Boolean).join(' ');
  };
  const inputNum=(event,min,max)=>{
    const value=event.target.value;
    return value===''?'':Math.max(min,Math.min(max,Math.trunc(Number(value)||min)));
  };
  function History({item, observations, market, lang}){
    const t=(a,b)=>lang==='es'?b:a;
    // Plug in later published daily points without interpolating uncaptured days.
    const points=observations.filter(o=>o.id===item.id&&o.market===market).sort((a,b)=>a.day.localeCompare(b.day));
    const end=Date.parse(points.at(-1)?.day || '2026-12-11'), day=86400000;
    const p=points.filter(x=>Date.parse(x.day)>=end-6*day);
    const ceil=Math.max(10,Math.ceil(Math.max(item.vendor,...p.map(x=>x.minimum))/10)*10);
    const X=d=>53+((Date.parse(d)-(end-6*day))/day)*376/6;
    const Y=v=>123-v*93/ceil;
    const children=[h('title',{key:'title'},t('Auction snapshots and NPC price','Capturas de subasta y precio del vendedor'))];
    for(let i=0;i<4;i++){
      const y=30+i*31;
      children.push(h('line',{key:'line'+i,x1:53,x2:429,y1:y,y2:y,className:'mr-axis'}),h('text',{key:'tick'+i,x:45,y:y+3,textAnchor:'end'},Math.round(ceil*(3-i)/3)+'c'));
    }
    const base=Y(item.vendor);
    children.push(h('line',{key:'vendor',x1:53,x2:429,y1:base,y2:base,className:'mr-vendor-line'}));
    p.forEach((o,i)=>{
      const x=X(o.day),y=Y(o.minimum);
      if(i&&Date.parse(o.day)-Date.parse(p[i-1].day)===day)children.push(h('line',{key:'join'+o.day,x1:X(p[i-1].day),y1:Y(p[i-1].minimum),x2:x,y2:y,className:'mr-trend'}));
      children.push(h('circle',{key:'point'+o.day,cx:x,cy:y,r:4.7,className:'mr-point'},h('title',null,o.day+' · '+coin(o.minimum,lang))));
    });
    [6,4,2,0].forEach((k,i)=>{
      const date=new Date(end-k*day);
      children.push(h('text',{key:'date'+k,x:53+i*376/3,y:145,textAnchor:'middle'},new Intl.DateTimeFormat(lang==='es'?'es-MX':'en-US',{month:'short',day:'numeric',timeZone:'UTC'}).format(date)));
    });
    return h('section',{className:'mr-card','aria-labelledby':'mr-history'},
      h('h2',{id:'mr-history'},t('Price history','Histórico de precio')+' · '+(lang==='es'?item.es:item.en)),
      h('p',{className:'mr-note'},t('Copper per unit · seven days ending at the latest observation','Cobre por unidad · siete días hasta la última observación')),
      h('svg',{className:'mr-chart',viewBox:'0 0 475 154',role:'img','aria-label':p.map(o=>o.day+': '+coin(o.minimum,lang)).join(', ')+'; NPC '+coin(item.vendor,lang)},children),
      h('div',{className:'mr-legend'},h('span',null,'● '+t('Observed AH minimum','Mínimo AH observado')),h('span',null,'╌ '+t('NPC price reference','Referencia del vendedor NPC'))),
      h('p',{className:'mr-note'},p.length<2?t('One observed day. Blank days are not estimates.','Un día observado. Los espacios en blanco no son estimaciones.'):t('Gaps are days without observations.','Los espacios en blanco son días sin observaciones.')));
  }
  function App(){
    const [skin,Skin]=useState(document.documentElement.dataset.theme||'');
    const [lang,Lang]=useState(locale());
    const [data,Data]=useState(null);
    const [error,ErrorState]=useState(false);
    const [hero,Hero]=useState(byHash);
    const [market,Market]=useState(roster[byHash()][1]);
    const [itemId,Item]=useState(2589);
    const [mode,Mode]=useState('now');
    const [level,Level]=useState(roster[byHash()][2]??'');
    const [skill,Skill]=useState('');
    const [learned,Learned]=useState(false);
    const [quantity,Quantity]=useState(1);
    const t=(en,es)=>lang==='es'?es:en;
    const marketName=m=>m==='alliance'?t('PvE Alliance','PvE Alianza'):t('PvE Horde','PvE Horda');
    useEffect(()=>{
      const ob=new MutationObserver(()=>{Lang(locale());Skin(document.documentElement.dataset.theme||'')});
      ob.observe(document.documentElement,{attributes:true,attributeFilter:['lang','data-theme']});
      const redirect=()=>{if(location.hash.split('?')[0]==='#market-intelligence')chooseHero(byHash());};
      window.addEventListener('hashchange',redirect);
      fetch('./data/market-preview.json?v=1').then(r=>{if(!r.ok)throw new Error('snapshot');return r.json()}).then(Data).catch(()=>ErrorState(true));
      return ()=>{ob.disconnect();window.removeEventListener('hashchange',redirect)};
    },[]);
    function chooseHero(id){
      Hero(id);Market(roster[id][1]);Level(roster[id][2]??'');Skill('');Learned(false);Mode('now');
    }
    if(!data)return h('p',{role:'status'},error?t('Could not load the market snapshot.','No se pudo cargar la captura de mercado.'):t('Loading market snapshot…','Cargando captura de mercado…'));
    const char=roster[hero], faction=char[1];
    const rootStyle=getComputedStyle(document.documentElement);
    const getColor=(k,v)=>rootStyle.getPropertyValue(k).trim()||v;
    const displayed=data.items.find(x=>x.id===itemId)||data.items[0];
    const quote=(id,m)=>data.observations.filter(o=>o.id===id&&o.market===m).sort((a,b)=>b.day.localeCompare(a.day))[0]?.minimum??null;
    const net=n=>Math.round(n*(1-data.auctionCut));
    const sim=mode==='explore';
    const isTailor=char[3].includes('Tailoring');
    const cloth=quote(2589,faction),bag=quote(4238,faction), bagItem=data.items.find(x=>x.id===4238);
    const count=Number(quantity)||1, makeCost=cloth===null?null:6*cloth+3*data.coarseThread;
    const hypotReady=sim&&Number(skill)>=5&&learned&&Number(level)>=1;
    const hours=(Date.now()-Date.parse(data.savedAt))/3600000;
    const hoursLabel=hours>48?t('Old snapshot','Captura antigua'):t('Saved snapshot','Captura guardada');
    const rank=Number(level)>=35&&Number(skill)>=200?t('Artisan training thresholds met','Cumple los umbrales de Artesano'):Number(level)>=20&&Number(skill)>=125?t('Expert training thresholds met','Cumple los umbrales de Experto'):Number(level)>=10&&Number(skill)>=50?t('Journeyman training thresholds met','Cumple los umbrales de Oficial'):t('Apprentice-level scenario','Escenario de Aprendiz');
    const fields=[t('Item','Objeto'),t('NPC pays','Paga el NPC'),t('AH listed','AH anunciado'),t('AH net¹','AH neto¹'),t('Extra vs. NPC','Extra vs. NPC')];
    const marketOptions=['alliance','horde'].map(m=>({value:m,label:marketName(m)}));
    return h(ConfigProvider,{theme:{algorithm:[skin==='parchment'?theme.defaultAlgorithm:theme.darkAlgorithm,theme.compactAlgorithm],token:{colorPrimary:getColor('--accent','#e1bd82'),colorBgContainer:getColor('--panel','#1e3027')}}},
      h('div',{className:'mr-shell'},
        h('div',{className:'mr-hero'},h('div',null,h('div',{className:'label'},'Azeroth Market Intelligence'),h('h1',null,'Profit Radar'),h('p',null,t('See what the market offers, then check what your character can do.','Mira qué paga el mercado y después qué puede hacer tu personaje.'))),
          h('div',{className:'mr-stamp'},h(Tag,{color:hours>48?'orange':'green'},hoursLabel),h('div',null,new Intl.DateTimeFormat(lang==='es'?'es-MX':'en-US',{dateStyle:'medium',timeStyle:'short',timeZone:'America/Mexico_City'}).format(new Date(data.savedAt))),h('div',{className:'mr-note'},t('Auctionator · Mexico City time · not live prices','Auctionator · hora de CDMX · no son precios en tiempo real')))),
        h('div',{className:'mr-grid'},
          h('section',{className:'mr-card','aria-labelledby':'mr-market-heading'},
            h('div',{className:'mr-row'},h('h2',{id:'mr-market-heading'},t('Where should I sell?','¿Dónde conviene vender?')),h(Select,{'aria-label':t('Market','Mercado'),value:market,onChange:Market,options:marketOptions,className:'mr-select'})),
            h('p',{className:'mr-note'},t('Observed minimum per unit. If you already own the item, compare the extra over NPC.','Mínimo observado por unidad. Si ya tienes el objeto, compara cuánto extra te deja la subasta.')),
            h('table',{className:'mr-table'},h('thead',null,h('tr',null,fields.map(s=>h('th',{key:s,scope:'col'},s)))),
              h('tbody',null,data.items.map(i=>{
                const raw=quote(i.id,market), after=raw===null?null:net(raw), delta=after===null?null:after-i.vendor;
                const values=[coin(i.vendor,lang),raw===null?'—':coin(raw,lang),after===null?'—':'≈ '+coin(after,lang),delta===null?'—':'≈ '+(delta>0?'+':'')+coin(delta,lang)];
                return h('tr',{key:i.id},h('th',{scope:'row'},h('button',{type:'button',onClick:()=>Item(i.id),'aria-pressed':i.id===itemId,className:'mr-item'},lang==='es'?i.es:i.en)),
                  values.map((v,j)=>h('td',{key:j,'data-col':fields[j+1],className:j===3&&delta!==null?(delta>0?'mr-pos':delta<0?'mr-neg':''):' '},v)));
              }))),
            h('p',{className:'mr-note'},t('¹ If it sells at that price, using a 5% fee and rounding to copper. Lost deposits are not included.','¹ Si se vende a ese precio, con un 5% de comisión estimada y redondeo a cobre. No incluye depósitos perdidos.')),
            h('div',{className:'mr-market-stats'},['alliance','horde'].map(m=>h('span',{key:m},marketName(m)+' · '+new Intl.NumberFormat(lang==='es'?'es-MX':'en-US').format(data.counts[m])+' '+t('item/variant records','registros de objetos y variantes'))))),
          h('section',{className:'mr-card','aria-labelledby':'mr-char-heading'},
            h('div',{className:'mr-row'},h('h2',{id:'mr-char-heading'},t('Professions & Economy','Profesiones y economía')),h(Select,{'aria-label':t('Character','Personaje'),value:hero,options:Object.entries(roster).map(([value,v])=>({value,label:v[0]})),onChange:chooseHero,className:'mr-select'})),
            h('h3',null,char[0]),h('p',{className:'mr-note'},marketName(faction)+' · '+(char[2]===null?t('Level not verified','Nivel sin verificar'):t('Last known level: ','Último nivel conocido: ')+char[2])),
            h('div',{className:'mr-tags'},char[3].length?char[3].map(p=>h(Tag,{key:p},p)):h(Tag,null,t('Professions not verified','Profesiones sin verificar'))),
            h('div',{className:'mr-controls',role:'group','aria-label':t('View mode','Modo de vista')},['now','explore'].map(k=>h('button',{key:k,type:'button','aria-pressed':mode===k,onClick:()=>Mode(k)},k==='now'?t('Now','Ahora'):t('Explore','Explorar')))),
            sim?h('div',{className:'mr-sim'},
              h('p',{className:'mr-note'},t('Simulation using this snapshot. It never changes the character profile.','Simulación con esta captura. No cambia la ficha real.')),
              h('div',{className:'mr-inputs'},
                h('label',null,t('Character level','Nivel del personaje'),h('input',{type:'number',min:1,max:60,value:level,onChange:e=>Level(inputNum(e,1,60))})),
                isTailor?h('label',null,t('Tailoring skill','Habilidad de Sastrería'),h('input',{type:'number',min:0,max:300,value:skill,placeholder:'—',onChange:e=>Skill(inputNum(e,0,300))})):null),
              isTailor?h('label',{className:'mr-check'},h('input',{type:'checkbox',checked:learned,onChange:e=>Learned(e.target.checked)}),t('Assume Linen Bag recipe is learned','Suponer receta de Linen Bag aprendida')):null,
              isTailor&&level&&skill!==''?h('p',{className:'mr-note'},rank+' · '+t('Level alone does not unlock the bag.','El nivel por sí solo no desbloquea la bolsa.')):null):null,
            h('div',{className:'mr-call',role:'status'},
              isTailor?
                h(React.Fragment,null,
                  h('strong',null,hypotReady?t('Linen Bag · simulated','Linen Bag · simulación'):t('Linen Bag · not ranked','Linen Bag · sin clasificar')),
                  h('p',null,hypotReady?t('Scenario only: Tailoring 5+ and recipe assumed learned. Verify trainer availability in game.','Solo escenario: Sastrería 5+ y receta supuesta. Confirma acceso al instructor en el juego.'):t('Requires Tailoring 5 and the learned recipe. Current skill and recipe have not been verified.','Requiere Sastrería 5 y la receta aprendida. No tenemos confirmadas la habilidad ni la receta actuales.')))
                :h(React.Fragment,null,h('strong',null,t('No ranked opportunities yet','Aún no hay oportunidades clasificadas')),h('p',null,t('This preview does not have verified recipes, skill, or gathering yield for this character.','Esta vista previa no tiene recetas, habilidad o rendimiento de recolección verificados para este personaje.'))))),
          h(History,{item:displayed,observations:data.observations,market,lang}),
          h('section',{className:'mr-card','aria-labelledby':'mr-breakdown'},
            h('h2',{id:'mr-breakdown'},t('Crafting breakdown','Cómo sale la ganancia')),
            isTailor&&makeCost!==null&&bag!==null?h(React.Fragment,null,
              h('p',{className:'mr-note'},t('Linen Bag · makes one per craft. Uses the cloth price from the character’s faction, not the table filter.','Linen Bag · una bolsa por fabricación. Usa el precio de la facción del personaje, no el filtro de la tabla.')),
              h('label',{className:'mr-qty'},t('Bags to simulate','Bolsas a simular'),h('input',{type:'number',min:1,max:20,value:quantity,onChange:e=>Quantity(inputNum(e,1,20))})),
              h('dl',{className:'mr-calc'},
                [[t('Linen Cloth: 6 × ','Linen Cloth: 6 × ')+coin(cloth,lang),6*cloth],
                 [t('Coarse Thread: 3 × ','Coarse Thread: 3 × ')+coin(data.coarseThread,lang),3*data.coarseThread],
                 [t('Material cost','Costo de materiales'),makeCost],
                 [t('Margin if sold to NPC','Margen si vendes al NPC'),bagItem.vendor-makeCost],
                 [t('Margin if sold on AH at observed price','Margen si vendes en AH al precio observado'),net(bag)-makeCost]].map(([label,v])=>h('div',{key:label},h('dt',null,label),h('dd',null,'≈ '+coin(v*count,lang))))),
              h('p',{className:'mr-note'},t('Scenario assumes linen bolts are crafted from cloth. Single-bag estimate scaled by quantity; excludes training, time, market depth and lost deposits. Not realized profit.','Supone que haces las madejas con tela. Estimación por bolsa multiplicada por cantidad; no incluye entrenamiento, tiempo, disponibilidad a ese precio ni depósitos perdidos. No es ganancia realizada.')))
              :h('p',{className:'mr-note'},t('The preview only has a verified Tailoring example.','La vista previa solo tiene un ejemplo de Sastrería verificado.')))),
        h('p',{className:'mr-sources'},t('Sources: Auctionator snapshot; ','Fuentes: captura de Auctionator; '),h('a',{href:'https://wowfah.com/item/linen-cloth'},t('NPC prices and AH fee','precios NPC y comisión AH')),', ',h('a',{href:'https://wowfah.com/item/linen-bag'},t('bag and thread','bolsa e hilo')),', ',h('a',{href:'https://wowforever.ninja/professions/tailoring/3755-linen-bag/'},t('observed recipe requirement','requisito observado de la receta')),', ',h('a',{href:'https://umbralmarket.com/forever'},'Umbral Market (recipes / recetas)'),', ',h('a',{href:'https://azerothprime.com/en/forever/professions/tailoring'},t('training thresholds','rangos de entrenamiento')),'.')));
  }
  createRoot(mount).render(h(App));
  for(const k of Object.keys(roster)){
    const page=document.getElementById(k);
    if(!page?.classList.contains('page'))continue;
    const wrap=document.createElement('aside');wrap.className='mr-card mr-profile-link';
    const a=document.createElement('a');a.href='#market-intelligence?hero='+k;
    const en=document.createElement('span');en.lang='en';en.textContent='Professions & Economy →';
    const es=document.createElement('span');es.lang='es';es.textContent='Profesiones y economía →';
    a.append(en,es);wrap.append(a);page.append(wrap);
  }
})();

