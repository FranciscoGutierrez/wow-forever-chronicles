(() => {
  'use strict';
  const mount = document.getElementById('market-intelligence-root');
  const ui = window.ChronicleUI;
  const engine=window.ProfitRadarEngine;
  if (!mount || !ui || !engine) return;
  const {React,createRoot,ConfigProvider,Tag,Select,theme}=ui;
  const h=React.createElement, {useState,useEffect}=React;
  const roster={
    luna:['Luna Dreamshard','alliance',4,['Tailoring','Enchanting'],'Zephras Isle'],
    rowan:['Rowan Ravenshade','alliance',25,['Skinning','Herbalism']],
    aveline:['Aveline Ravenshade','alliance',25,[]],
    rosaline:['Rosaline Witherstorm','horde',25,['Skinning','Mining']],
    rayven:['Rayven Witherstorm','horde',25,['Skinning','Engineering']],
    aurora:['Aurora Dreamshard','alliance',null,[]]
  };
  const marketHash='#market-intelligence';
  const storageKey='profit-radar-character';
  const validHero=id=>typeof id==='string'&&Object.hasOwn(roster,id);
  const byHash=()=>{
    const [page,query]=location.hash.split('?');
    const id=page===marketHash?new URLSearchParams(query).get('hero'):null;
    if(validHero(id))return id;
    try{const saved=localStorage.getItem(storageKey);if(validHero(saved))return saved;}catch{}
    return 'luna';
  };
  const locale=()=>document.documentElement.lang==='es'?'es':'en';
  const coin=(n,lang)=>{
    const i=Math.abs(n),g=Math.floor(i/10000),s=Math.floor(i/100)%100,c=i%100;
    return (n<0?'−':'')+[g?g+'g':'',s?s+(lang==='es'?'p':'s'):'',c||!g&&!s?c+'c':''].filter(Boolean).join(' ');
  };
  function RadarHelp({id, label, desc, compact=false}){
    const [hover,Hover]=useState(false),[pin,Pin]=useState(false);
    const open=hover||pin;
    return h('span',{
      style:{position:'relative',display:'inline-flex',marginBlockStart:'.12rem'},
      onPointerEnter:e=>{if(e.pointerType==='mouse')Hover(true)},
      onPointerLeave:()=>Hover(false),
      onKeyDown:e=>{if(e.key==='Escape'&&open){e.stopPropagation();Pin(false);Hover(false)}}
    },
    h('button',{type:'button',className:'mr-item',
      'aria-label':label,
      'aria-expanded':open,'aria-describedby':open?id:undefined,
      onClick:()=>{if(pin){Pin(false);Hover(false)}else Pin(true)},onBlur:()=>{Pin(false);Hover(false)},
      style:{padding:'0',inlineSize:compact?'1.22rem':'2rem',blockSize:compact?'1.22rem':'2rem',borderRadius:'50%',color:'var(--gold)',fontWeight:650}
    },'i'),
    open?h('span',{id,role:'tooltip',style:{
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
      const redirect=()=>{if(location.hash.split('?')[0]===marketHash)chooseHero(byHash());};
      window.addEventListener('hashchange',redirect);
      redirect();
      const read=path=>fetch(path).then(r=>{if(!r.ok)throw new Error('snapshot');return r.json()});
      Promise.all([read('./data/market-preview.json?v=5'),read('./data/auctionator-coverage.json?v=1'),read('./data/market-catalog.json?v=1')])
        .then(([preview,snapshot,catalog])=>Data(engine.hydrate(preview,snapshot,catalog))).catch(()=>ErrorState(true));
      return ()=>{ob.disconnect();window.removeEventListener('hashchange',redirect)};
    },[]);
    function chooseHero(id){
      if(!validHero(id))return;
      Hero(id);
      try{localStorage.setItem(storageKey,id);}catch{}
      const hash=marketHash+'?hero='+id;
      if(location.hash.split('?')[0]===marketHash&&location.hash!==hash){
        try{history.replaceState(history.state,'',hash);}catch{}
      }
    }
    if(!data)return h('p',{role:'status'},error?t('Could not load the market snapshot.','No se pudo cargar la captura de mercado.'):t('Loading market snapshot…','Cargando captura de mercado…'));
    const [name,faction,level,professions,startingZone]=roster[hero];
    const character={name,market:faction,level,professions,startingZone,skills:data.characterSkills?.[hero]};
    const rootStyle=getComputedStyle(document.documentElement);
    const getColor=(k,v)=>rootStyle.getPropertyValue(k).trim()||v;
    const {groups,best,insight,staleCount,coverage}=engine.rank(data,character,Date.now());
    const fmt=new Intl.NumberFormat(lang==='es'?'es-MX':'en-US');
    const coverageValues=[
      [coverage.records,t('Auctionator records','Registros de Auctionator'),t('Cached price keys, including variants; not individual auctions or sales.','Claves de precio, incluidas variantes; no son subastas individuales ni ventas.')],
      [coverage.analyzed,t('Unique items analyzed','Objetos únicos analizados'),t('One entry per base item ID.','Una entrada por ID de objeto base.')],
      [coverage.current,t('Fresh prices','Precios vigentes'),t('Base price observed within 48 hours.','Precio base observado en las últimas 48 horas.')],
      [coverage.eligible,t('Character-eligible items','Objetos elegibles'),t('Fresh price, NPC value and compatible source or profession, before filtering by profit.','Precio vigente, valor NPC y fuente o profesión compatible, antes de filtrar por ganancia.')],
    ];
    const count=n=>n===null?'—':fmt.format(n);
    const coverageTip=h('dl',{className:'mr-coverage-detail'},coverageValues.map(([n,label,meaning])=>
      h('div',{key:label},h('dt',null,label+' · '+count(n)),h('dd',null,meaning))));
    const profitTip=t(
      'Profit = extra over NPC if sold. Includes the 5% AH cut; excludes lost deposits. Popularity estimates presence in AH scans, not demand or sales. Potential means a gathering requirement or loot source is unverified.',
      'Ganancia = extra frente al NPC si se vende. Incluye el 5% de comisión; no incluye depósitos perdidos. Popularidad estima presencia en capturas, no demanda ni ventas. Potencial indica que un requisito de recolección o una fuente de botín falta por confirmar.');
    const labels={Fishing:'Pesca',Cooking:'Cocina',Enchanting:'Encantamiento',Tailoring:'Sastrería',Mining:'Minería',Skinning:'Desuello',Herbalism:'Herboristería',Engineering:'Ingeniería',Loot:'Botín'};
    const groupName=key=>key==='RawFish'?t('Raw fish','Pescado crudo'):t(key,labels[key]||key);
    const popLabel=label=>t(label,({High:'Alta',Medium:'Media',Low:'Baja',Unknown:'Sin datos'})[label]);
    const marketPrice=entry=>{
      const {latest,previous}=entry;
      const delta=previous?latest.minimum-previous.minimum:null;
      const symbol=delta===null?'—':delta>0?'↑':delta<0?'↓':'→';
      const label=delta===null?t('No previous measurement','Sin medición anterior'):
        (delta>0?t('Price rose','Subió el precio'):delta<0?t('Price fell','Bajó el precio'):t('No price change','Sin cambio de precio'))+
        t(' · Previous: ',' · Anterior: ')+coin(previous.minimum,lang);
      const availability=t('Listing observed, not live','Anuncio observado, no en vivo');
      const when=latest.observedAt?new Intl.DateTimeFormat(lang==='es'?'es-MX':'en-US',{dateStyle:'medium',timeStyle:'short',timeZone:'America/Mexico_City'}).format(new Date(latest.at)):latest.day;
      return h('span',{className:'mr-price',title:availability+' · '+when},coin(latest.minimum,lang),' ',
        h('span',{role:'img','aria-label':label,title:label,className:delta>0?'mr-pos':delta<0?'mr-neg':'mr-note'},symbol));
    };
    const popular=entry=>{
      const pop=entry.popularity;
      const title=pop.label==='Unknown'?t('Not enough comparable scans','Faltan capturas comparables'):
        t('Estimated from scanned listings; not confirmed sales','Estimación de anuncios observados; no ventas confirmadas')+' · '+pop.days+t(' days',' días');
      return h('span',{className:pop.label==='Unknown'?'mr-note mr-pop':'mr-pop',title},popLabel(pop.label));
    };
    const profit=entry=>{
      const n=entry.item.verifiedStackSize;
      const stack=Number.isSafeInteger(n)&&n>1?engine.ahPremium(entry.latest.minimum*n,entry.item.vendor*n,data.auctionCut):null;
      const label=stack?t('Estimated for a stack of ','Estimado para un stack de ')+n+': +'+coin(stack.copper,lang):undefined;
      return h('span',{className:'mr-price',title:label},'≈ +'+coin(entry.premium,lang));
    };
    const hours=(Date.now()-Date.parse(data.savedAt))/3600000;
    const stamp=Number.isFinite(hours);
    const stampText=stamp?new Intl.DateTimeFormat(lang==='es'?'es-MX':'en-US',{dateStyle:'medium',timeStyle:'short',timeZone:'America/Mexico_City'}).format(new Date(data.savedAt)):null;
    const fields=[t('Item','Objeto'),t('NPC pays','Paga el NPC'),t('AH listed','AH anunciado'),t('Profit','Ganancia'),t('Popularity','Popularidad')];
    return h(ConfigProvider,{theme:{algorithm:[skin==='parchment'?theme.defaultAlgorithm:theme.darkAlgorithm,theme.compactAlgorithm],token:{colorPrimary:getColor('--accent','#e1bd82'),colorBgContainer:getColor('--panel','#1e3027')}}},
      h('div',{className:'mr-shell'},
        h('div',{className:'mr-hero'},h('div',null,h('div',{className:'label'},'Azeroth Market Intelligence'),h('h1',null,'Profit Radar'),h('p',null,t('See what the market offers, then check what your character can do.','Mira qué paga el mercado y después qué puede hacer tu personaje.'))),
          h('div',{className:'mr-stamp mr-note'},
            stamp?h('div',{className:'mr-stamp-time',title:t('Saved Auctionator snapshot, not live prices','Captura guardada de Auctionator, no son precios en tiempo real')},
              'Auctionator · ',h('time',{dateTime:data.savedAt},stampText),' CDMX',
              hours>48?h('span',{className:'mr-neg'},t(' · Old',' · Antigua')):null):null,
            h('div',{className:'mr-coverage','aria-label':t('Market coverage','Cobertura del mercado')},
              h('div',{className:'mr-coverage-line'},
                h('span',null,marketName(faction)),
                h('span',null,count(coverage.analyzed)+t(' analyzed',' analizados')),
                h('span',null,count(coverage.eligible)+t(' eligible',' elegibles')),
                h(RadarHelp,{id:'mr-coverage-tooltip',label:t('How market coverage is counted','Cómo se mide la cobertura'),desc:coverageTip,compact:true}))))),
        h('div',{className:'mr-grid mr-dashboard-layout'},
          h('section',{className:'mr-card','aria-labelledby':'mr-char-heading'},
            h('div',{className:'mr-row'},h('h2',{id:'mr-char-heading'},t('Professions & Economy','Profesiones y economía')),h(Select,{'aria-label':t('Character','Personaje'),value:hero,options:Object.entries(roster).map(([value,v])=>({value,label:v[0]})),onChange:chooseHero,className:'mr-select'})),
            h('h3',null,name),h('p',{className:'mr-note'},marketName(faction)+' · '+(level===null?t('Level not verified','Nivel sin verificar'):t('Last known level: ','Último nivel conocido: ')+level)),
            h('div',{className:'mr-tags'},professions.length?professions.map(p=>{
              const skill=engine.knownSkill(character,p);
              return h(Tag,{key:p},groupName(p)+(skill===null?'':' '+skill));
            }):h(Tag,null,t('Professions not verified','Profesiones sin verificar'))),
            professions.some(p=>engine.knownSkill(character,p)===null)?h('p',{className:'mr-note'},t('Some skill levels are unverified.','Hay habilidades sin verificar.')):null,
            h('div',{className:'mr-call'},h('strong',null,t('Best options for this character now','Mejor oportunidad ahora')),
              h('p',null,insight?[
                t('List if owned: ','Si lo tienes, pon en subasta: '),h('strong',{key:'material'},t(insight.item.en,insight.item.es)),
                ' · +'+coin(insight.premium,lang)+t('/unit vs. NPC if sold','/unidad frente al NPC si se vende')]:
                staleCount?t('Refresh stale item prices.','Actualiza los precios vencidos.'):t('No recent positive margins.','No hay márgenes positivos recientes.')))),
          h('section',{className:'mr-card','aria-labelledby':'mr-market-heading'},
            h('div',{className:'mr-row'},h('h2',{id:'mr-market-heading'},t('What should I sell?','¿Qué conviene vender?')),h(RadarHelp,{id:'mr-profit-tooltip',label:t('How profit is calculated','Cómo se calcula la ganancia'),desc:profitTip})),
            h('p',{className:'mr-note'},t('Up to five materials per category, ranked by extra per unit over NPC. Recent positive margins only.','Hasta cinco materiales por categoría, ordenados por ganancia extra frente al NPC por unidad. Solo márgenes positivos recientes.')),
            groups.length?h('div',{className:'mr-market-scroll'},h('table',{className:'mr-table'},h('thead',null,h('tr',null,fields.map(s=>h('th',{key:s,scope:'col'},s)))),
              groups.map(([key,items])=>h('tbody',{key},
                h('tr',{key:'group-'+key,className:'mr-group'},h('th',{scope:'rowgroup',colSpan:fields.length},groupName(key))),
                items.map((entry,k)=>{
                  const {item,potential}=entry;
                  const values=[coin(item.vendor,lang),marketPrice(entry),profit(entry),popular(entry)];
                  return h('tr',{key:item.id},h('th',{scope:'row'},(k+1)+'. '+t(item.en,item.es),
                    item.id===best?.item.id?h('span',{role:'img','aria-label':t('Best profit','Mayor ganancia'),title:t('Best profit','Mayor ganancia'),className:'mr-star'},'★'):null,
                    potential?h('small',{className:'mr-note mr-potential',title:entry.potentialReason==='loot'?t('Level from community loot data; check in game','Nivel según un catálogo comunitario; verifica en el juego'):t('Gathering requirement is unverified','Requisito de recolección sin verificar')},t('Potential','Potencial')):null),
                    values.map((v,n)=>h('td',{key:n,'data-col':fields[n+1],className:n===2?'mr-pos':undefined},v)));
                })
              )))):h('p',{className:'mr-note'},staleCount?t('Refresh the scan to get recent item prices.','Actualiza la captura para obtener precios recientes por objeto.'):t('No recent positive sale candidates for this character.','No hay ventas recientes con margen positivo para este personaje.')))),
        h('p',{className:'mr-sources'},t('Sources: Auctionator snapshot; ','Fuentes: captura de Auctionator; '),h('a',{href:'https://gblaku.github.io/wow-forever-kb/'},t('WoW Forever Armory item catalog','catálogo de WoW Forever Armory')),', ',h('a',{href:'https://wowfah.com/item/linen-cloth'},t('NPC prices and AH fee','precios NPC y comisión AH')),', ',h('a',{href:'https://wowfah.com/item/linen-bag'},t('bag and thread','bolsa e hilo')),', ',h('a',{href:'https://wowforever.ninja/professions/tailoring/3755-linen-bag/'},t('observed recipe requirement','requisito observado de la receta')),', ',h('a',{href:'https://umbralmarket.com/forever'},'Umbral Market (recipes / recetas)'),', ',h('a',{href:'https://azerothprime.com/en/forever/professions/tailoring'},t('training thresholds','rangos de entrenamiento')),'.')));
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
