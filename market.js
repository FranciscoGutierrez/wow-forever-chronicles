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
  function assumedSkill(level){
    if(level===null||level<5)return 0;
    return level<10?1:level<20?25:level<30?75:level<40?125:level<50?175:225;
  }
  function CurrentPlan({data, char, lang, expired, topIds, quote}){
    const t=(a,b)=>lang==='es'?b:a;
    const level=char[2], assumed=assumedSkill(level);
    const name=i=>t(i.en,i.es);
    const info=id=>data.items.find(o=>o.id===id);
    const auction=id=>{const q=quote(id);return q===null?null:Math.round(q*(1-data.auctionCut));};
    const fit=r=>level!==null&&level>=r.minLevel&&(!r.profession||char[3].includes(r.profession))&&(!r.skill||assumed>=r.skill);
    const routes=expired?[]:(data.routes||[]).filter(r=>topIds.has(r.id)&&fit(r)).map(r=>{
      const it=info(r.id);
      return {...r,it,extra:auction(r.id)-it.vendor};
    }).filter(r=>r.extra>0).sort((a,b)=>b.extra-a.extra||a.id-b.id).slice(0,5);
    const transforms=expired?[]:(data.transforms||[]).filter(o=>char[3].includes(o.profession)&&assumed>=o.skill&&quote(o.id)>0&&o.inputs.every(([id])=>quote(id)>0)).map(o=>{
      const gain=auction(o.id)-o.inputs.reduce((a,[id,n])=>a+Math.max(info(id).vendor,auction(id))*n,0);
      return {...o,gain};
    }).filter(o=>o.gain>0);
    if(!routes.length&&!transforms.length)return null;
    return h('div',{className:'mr-current'},
      routes.length?h('div',{className:'mr-section'},h('h3',null,t('On your route, if eligible','En tu ruta, si cumples los requisitos')),
        routes.map(r=>h('details',{className:'mr-op',key:r.id},h('summary',null,name(r.it)+' · ≈ +'+coin(r.extra,lang)+' '+t('vs. NPC / unit','vs. NPC por unidad')),
          h('p',null,t(r.en,r.es)),
          r.profession?h('p',{className:'mr-note'},r.profession+(r.skill!==undefined?' '+r.skill+'+':'')):null,
          h('a',{href:r.it.source},t('Item source','Ficha del objeto'))))):null,
      transforms.length?h('div',{className:'mr-section'},h('h3',null,t('Compare a transformation','Compara una transformación')),
        transforms.map(o=>h('details',{className:'mr-op',key:o.id},
          h('summary',null,t(o.en,o.es)+' · ≈ +'+coin(o.gain,lang)+' '+t('vs. raw sale if sold','vs. vender en bruto si se vende')),
          h('p',null,o.profession+' '+o.skill+'+ · ',h('a',{href:o.source},t('Recipe and requirements','Receta y requisitos')))))):null);
  }

  function ProfitHelp({lang}){
    const [hover,Hover]=useState(false),[pin,Pin]=useState(false);
    const es=lang==='es', open=hover||pin;
    const desc=es?'Ganancia = extra frente al NPC si se vende. Incluye la comisión del 5% de la subasta; no incluye depósitos perdidos.':'Profit = extra over the NPC if it sells. Includes the 5% AH cut; excludes lost deposits.';
    return h('span',{
      style:{position:'relative',display:'inline-flex',marginBlockStart:'.12rem'},
      onPointerEnter:e=>{if(e.pointerType==='mouse')Hover(true)},
      onPointerLeave:()=>Hover(false),
      onKeyDown:e=>{if(e.key==='Escape'&&open){e.stopPropagation();Pin(false);Hover(false)}}
    },
    h('button',{type:'button',className:'mr-item',
      'aria-label':es?'Cómo se calcula la ganancia':'How profit is calculated',
      'aria-expanded':open,'aria-describedby':open?'mr-profit-tooltip':undefined,
      onClick:()=>{if(pin){Pin(false);Hover(false)}else Pin(true)},onBlur:()=>{Pin(false);Hover(false)},
      style:{padding:'0',inlineSize:'2rem',blockSize:'2rem',borderRadius:'50%',color:'var(--gold)',fontWeight:650}
    },'i'),
    open?h('span',{id:'mr-profit-tooltip',role:'tooltip',style:{
      position:'absolute',zIndex:10,insetInlineEnd:0,top:'100%',
      width:'min(15rem, 70vw)',padding:'.55rem .7rem',border:'1px solid var(--rule)',
      borderRadius:'6px',background:'var(--ink)',color:'var(--paper)',
      boxShadow:'0 6px 16px #0005',fontSize:'.77rem',lineHeight:1.45,textAlign:'start'
    }},desc):null);
  }
  function App(){
    const [skin,Skin]=useState(document.documentElement.dataset.theme||'');
    const [lang,Lang]=useState(locale());
    const [data,Data]=useState(null);
    const [error,ErrorState]=useState(false);
    const [hero,Hero]=useState(byHash);
    const t=(en,es)=>lang==='es'?es:en;
    const marketName=m=>m==='alliance'?t('PvE Alliance','PvE Alianza'):t('PvE Horde','PvE Horda');
    useEffect(()=>{
      const ob=new MutationObserver(()=>{Lang(locale());Skin(document.documentElement.dataset.theme||'')});
      ob.observe(document.documentElement,{attributes:true,attributeFilter:['lang','data-theme']});
      const redirect=()=>{if(location.hash.split('?')[0]==='#market-intelligence')chooseHero(byHash());};
      window.addEventListener('hashchange',redirect);
      fetch('./data/market-preview.json?v=5').then(r=>{if(!r.ok)throw new Error('snapshot');return r.json()}).then(Data).catch(()=>ErrorState(true));
      return ()=>{ob.disconnect();window.removeEventListener('hashchange',redirect)};
    },[]);
    function chooseHero(id){
      Hero(id);
    }
    if(!data)return h('p',{role:'status'},error?t('Could not load the market snapshot.','No se pudo cargar la captura de mercado.'):t('Loading market snapshot…','Cargando captura de mercado…'));
    const char=roster[hero], faction=char[1], market=faction;
    const rootStyle=getComputedStyle(document.documentElement);
    const getColor=(k,v)=>rootStyle.getPropertyValue(k).trim()||v;
    const prices=new Map();
    for(const o of data.observations){
      if(o.market!==market||!Number.isFinite(o.minimum)||o.minimum<=0)continue;
      const at=Date.parse(o.observedAt||o.day);
      if(!Number.isFinite(at))continue;
      if(!prices.has(o.id))prices.set(o.id,new Map());
      prices.get(o.id).set(at,o.minimum);
    }
    for(const [id,points] of prices)prices.set(id,[...points].sort((a,b)=>b[0]-a[0]).slice(0,2).map(([,copper])=>copper));
    const quote=id=>prices.get(id)?.[0]??null;
    const marketPrice=id=>{
      const [latest,previous]=prices.get(id)||[];
      const delta=previous===undefined?null:latest-previous;
      const symbol=delta===null?'—':delta>0?'↑':delta<0?'↓':'→';
      const label=delta===null?t('No previous measurement','Sin medición anterior'):
        (delta>0?t('Price rose','Subió el precio'):delta<0?t('Price fell','Bajó el precio'):t('No price change','Sin cambio de precio'))+
        t(' · Previous: ',' · Anterior: ')+coin(previous,lang);
      return h('span',{style:{whiteSpace:'nowrap'}},coin(latest,lang),' ',
        h('span',{role:'img','aria-label':label,title:label,className:delta>0?'mr-pos':delta<0?'mr-neg':'mr-note'},symbol));
    };
    const net=n=>Math.round(n*(1-data.auctionCut));
    const relevant=(data.routes||[]).filter(r=>char[2]!==null&&char[2]>=r.minLevel&&(!r.profession||char[3].includes(r.profession))&&(!r.skill||assumedSkill(char[2])>=r.skill))
      .filter(r=>quote(r.id)>0).sort((a,b)=>{
        const points=r=>net(quote(r.id))-data.items.find(i=>i.id===r.id).vendor;
        return points(b)-points(a);
      });
    const score=i=>{const m=quote(i.id);return m===null?null:net(m)-i.vendor;};
    const scoped=new Set([...relevant.map(r=>r.id),...data.items.filter(i=>(i.surplus&&char[3].includes(i.surplus))||((i.rawCooking||i.rawFishing)&&char[2]!==null&&char[2]>=(i.rawCooking||i.rawFishing))).map(i=>i.id)]);
    const fresh=(Date.now()-Date.parse(data.savedAt))/3600000<=48;
    const positive=data.items.filter(i=>scoped.has(i.id)&&score(i)>0).sort((a,b)=>score(b)-score(a)||a.id-b.id);
    const labels={Fishing:'Pesca',Cooking:'Cocina',Enchanting:'Encantamiento',Tailoring:'Sastrería',Mining:'Minería',Skinning:'Desuello',Herbalism:'Herboristería',Engineering:'Ingeniería',Loot:'Botín'};
    const routeProfessions=new Map(relevant.map(r=>[r.id,r.profession]));
    const professionOf=i=>i.rawFishing?'Fishing':i.rawCooking?'Cooking':(char[3].includes(i.surplus)?i.surplus:routeProfessions.get(i.id))||'Loot';
    const byProfession=new Map([...new Set([...char[3],'Cooking','Fishing','Loot'])].map(key=>[key,[]]));
    positive.forEach(i=>{
      const key=professionOf(i);
      if(!byProfession.has(key))byProfession.set(key,[]);
      const group=byProfession.get(key);
      if(group.length<5)group.push({i,rank:group.length+1});
    });
    const groups=fresh?[...byProfession].filter(([,items])=>items.length):[];
    const ranked=[...byProfession.values()].flatMap(items=>items.map(({i})=>i));
    const topIds=new Set(fresh?ranked.map(i=>i.id):[]);
    const best=fresh?positive[0]:null;
    const hours=(Date.now()-Date.parse(data.savedAt))/3600000;
    const hoursLabel=hours>48?t('Old snapshot','Captura antigua'):t('Saved snapshot','Captura guardada');
    const fields=[t('Item','Objeto'),t('NPC pays','Paga el NPC'),t('AH listed','AH anunciado'),t('Profit','Ganancia')];
    return h(ConfigProvider,{theme:{algorithm:[skin==='parchment'?theme.defaultAlgorithm:theme.darkAlgorithm,theme.compactAlgorithm],token:{colorPrimary:getColor('--accent','#e1bd82'),colorBgContainer:getColor('--panel','#1e3027')}}},
      h('div',{className:'mr-shell'},
        h('div',{className:'mr-hero'},h('div',null,h('div',{className:'label'},'Azeroth Market Intelligence'),h('h1',null,'Profit Radar'),h('p',null,t('See what the market offers, then check what your character can do.','Mira qué paga el mercado y después qué puede hacer tu personaje.'))),
          h('div',{className:'mr-stamp'},h(Tag,{color:hours>48?'orange':'green'},hoursLabel),h('div',null,new Intl.DateTimeFormat(lang==='es'?'es-MX':'en-US',{dateStyle:'medium',timeStyle:'short',timeZone:'America/Mexico_City'}).format(new Date(data.savedAt))),h('div',{className:'mr-note'},t('Auctionator · Mexico City time · not live prices','Auctionator · hora de CDMX · no son precios en tiempo real')))),
        h('div',{className:'mr-grid mr-dashboard-layout'},
          h('section',{className:'mr-card','aria-labelledby':'mr-char-heading'},
            h('div',{className:'mr-row'},h('h2',{id:'mr-char-heading'},t('Professions & Economy','Profesiones y economía')),h(Select,{'aria-label':t('Character','Personaje'),value:hero,options:Object.entries(roster).map(([value,v])=>({value,label:v[0]})),onChange:chooseHero,className:'mr-select'})),
            h('h3',null,char[0]),h('p',{className:'mr-note'},marketName(faction)+' · '+(char[2]===null?t('Level not verified','Nivel sin verificar'):t('Last known level: ','Último nivel conocido: ')+char[2])),
            h('div',{className:'mr-tags'},char[3].length?char[3].map(p=>h(Tag,{key:p},p)):h(Tag,null,t('Professions not verified','Profesiones sin verificar'))),
            char[3].length?h('p',{className:'mr-note'},assumedSkill(char[2])?t('Planning estimate: ','Referencia por nivel: ')+assumedSkill(char[2])+' '+t('skill points per profession. Not confirmed.','puntos por profesión. No es habilidad confirmada.'):t('No profession skill assumed at this level.','No doy por aprendida ninguna habilidad de profesión a este nivel.')):null,
            h('div',{className:'mr-call'},h('strong',null,t('Best options for this character now','Mejor oportunidad ahora')),
              h('p',null,best?[h('strong',{key:'material'},t(best.en,best.es)),' · +'+coin(score(best),lang)+t(' per unit vs. NPC if sold',' por unidad frente al NPC si se vende')]:
                fresh?t('No positive margins found.','No hay márgenes positivos verificados.'):t('Refresh the scan to see the best option.','Actualiza la captura para ver la mejor opción.'))),
            h(CurrentPlan,{key:hero,data,char,lang,expired:hours>48,topIds,quote})),
          h('section',{className:'mr-card','aria-labelledby':'mr-market-heading'},
            h('div',{className:'mr-row'},h('h2',{id:'mr-market-heading'},t('What should I sell?','¿Qué conviene vender?')),h(ProfitHelp,{lang})),
            h('p',{className:'mr-note'},t('Up to five materials per profession, ranked by extra per unit over NPC. Only positive margins.','Hasta cinco materiales por profesión, ordenados por ganancia extra frente al NPC por unidad. Solo márgenes positivos.')),
            groups.length?h('div',{className:'mr-market-scroll'},h('table',{className:'mr-table'},h('thead',null,h('tr',null,fields.map(s=>h('th',{key:s,scope:'col'},s)))),
              groups.map(([key,items])=>h('tbody',{key},
                h('tr',{key:'group-'+key,style:{background:'var(--ink)'}},h('th',{scope:'rowgroup',colSpan:fields.length,style:{color:'var(--gold)',fontSize:'.75rem',textAlign:'start',paddingInline:'.4rem'}},lang==='es'?labels[key]:key)),
                items.map(({i,rank})=>{
                  const values=[coin(i.vendor,lang),marketPrice(i.id),'≈ +'+coin(score(i),lang)];
                  return h('tr',{key:i.id},h('th',{scope:'row'},rank+'. '+t(i.en,i.es)),
                    values.map((v,k)=>h('td',{key:k,'data-col':fields[k+1],className:k===2?'mr-pos':undefined},v)));
                })
              )))):h('p',{className:'mr-note'},fresh?t('No positive sale candidate verified for this character’s context.','No hay ventas con margen positivo verificadas para el contexto de este personaje.'):t('Update the snapshot to rank current opportunities.','Actualiza la captura para ordenar oportunidades actuales.')))),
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
