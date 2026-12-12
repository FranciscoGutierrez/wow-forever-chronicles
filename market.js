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
  function assumedSkill(level){
    if(level===null||level<5)return 0;
    return level<10?1:level<20?25:level<30?75:level<40?125:level<50?175:225;
  }
  function CurrentPlan({data, char, hero, lang, expired, topIds, actual, Actual}){
    const t=(a,b)=>lang==='es'?b:a;
    const [bagId,BagId]=useState(0),[amount,Amount]=useState('');
    const [ah,AH]=useState(false),[ready,Ready]=useState({});
    const m=char[1], level=char[2], assumed=assumedSkill(level);
    const knownSkill=p=>actual[p]!==undefined&&actual[p]!==''?Number(actual[p]):assumed;
    const name=i=>lang==='es'?i.es:i.en;
    const info=id=>data.items.find(o=>o.id===id);
    const quote=id=>data.observations.filter(x=>x.market===m&&x.id===id).sort((a,b)=>b.day.localeCompare(a.day))[0]?.minimum??null;
    const auction=id=>{const q=quote(id);return q===null?null:Math.round(q*(1-data.auctionCut));};
    const positiveItems=data.items.filter(i=>auction(i.id)!==null&&auction(i.id)>i.vendor)
      .sort((a,b)=>(auction(b.id)-b.vendor)-(auction(a.id)-a.vendor));
    const rawGroups=[['rawCooking',t('Raw cooking ingredients','Ingredientes crudos de Cocina')],['rawFishing',t('Raw fish','Pescado crudo')]].map(([k,title])=>({k,title,items:positiveItems.filter(i=>topIds.has(i.id)&&i[k]&&level!==null&&level>=i[k])})).filter(g=>g.items.length);
    const cashOf=id=>{const i=info(id);return Math.max(i.vendor,ah&&!expired?auction(id)??0:0);};
    const action=id=>{const i=info(id);const v=auction(id);return ah&&!expired&&v!==null&&v>i.vendor?t('AH','Subasta'):t('NPC','Vendedor');};
    const fit=r=>level!==null&&level>=r.minLevel&&(!r.profession||char[3].includes(r.profession))&&(!r.skill||knownSkill(r.profession)>=r.skill);
    const rows=(data.routes||[]).filter(fit).map(r=>{
      const it=info(r.id);const a=auction(r.id);
      const qualifies=!r.profession||((r.skill===undefined||knownSkill(r.profession)>=r.skill)&&ready[r.id]===true);
      const extra=a===null?null:a-it.vendor;
      return {...r,it,a,extra,qualifies};
    }).filter(r=>topIds.has(r.id)&&r.extra!==null&&r.extra>0&&quote(r.id)>0).sort((a,b)=>b.extra-a.extra||a.id-b.id);
    const queried=positiveItems.find(i=>i.id===Number(bagId)),q=Math.min(200,Math.max(0,Number(amount)||0));
    const supp=(data.transforms||[]).filter(o=>char[3].includes(o.profession)).map(o=>{
      const before=o.inputs.reduce((a,[id,n])=>a+cashOf(id)*n,0);
      const gain=cashOf(o.id)-before;
      return {...o,before,gain,it:info(o.id),qualifies:ah&&ready['craft'+o.id]===true&&knownSkill(o.profession)>=o.skill};
    }).filter(o=>!expired&&knownSkill(o.profession)>=o.skill&&quote(o.id)>0&&o.inputs.every(([id])=>quote(id)>0)
      && auction(o.id)>o.inputs.reduce((a,[id,n])=>a+Math.max(info(id).vendor,auction(id))*n,0));
    const yes=r=>h('label',{className:'mr-check'},h('input',{type:'checkbox',checked:ready[r.id]===true,onChange:e=>Ready({...ready,[r.id]:e.target.checked})}),t('I have access and the tool; I can gather this','Tengo acceso y herramienta; puedo recolectarlo'));
    const priced=r=>h('p',{className:'mr-note'},t('NPC ','NPC ')+coin(r.it.vendor,lang)+' · '+t('AH listed ','AH anunciado ')+coin(quote(r.id),lang)+' · '+t('AH net ≈ ','AH neto ≈ ')+coin(r.a,lang),' · ',h('a',{href:r.it.source},t('Item source','Ficha del objeto')));
    const readyRows=(!expired&&ah?rows.filter(r=>r.qualifies):[]).slice(0,5);
    const otherRows=rows.filter(r=>!readyRows.some(a=>a.id===r.id)).slice(0,5);
    return h('div',{className:'mr-current'},
      !expired?rawGroups.map(g=>h('details',{key:g.k,className:'mr-section'},
        h('summary',null,g.title),
        h('p',{className:'mr-note'},g.k==='rawFishing'?t('Sell the fish raw if you already have it. Fishing skill is not assumed.','Vende el pescado crudo si ya lo tienes. No doy por aprendida Pesca.'):t('Sell surplus drops as-is. No Cooking or recipe required.','Vende lo que te sobre tal cual. No necesitas Cocina ni receta.')),
        g.items.map(i=>h('details',{key:i.id,className:'mr-op'},
          h('summary',null,name(i)+' · ≈ +'+coin(auction(i.id)-i.vendor,lang)+' '+t('vs. NPC / unit','vs. NPC por unidad')),
          h('p',{className:'mr-note'},t('NPC ','NPC ')+coin(i.vendor,lang)+' · '+t('AH listed ','AH anunciado ')+coin(quote(i.id),lang)+' · '+t('AH net ≈ ','AH neto ≈ ')+coin(auction(i.id),lang)),
          hero==='luna'&&i.id===6889?h('p',null,t('On Zephras Isle, check for Galestrider drops during quests. If doing Restocking the Larders, set aside 3 eggs.','En Zephras Isle, guarda los huevos de Galestrider que te caigan al hacer misiones. Reserva 3 si vas a hacer Restocking the Larders.')):null,
          h('a',{href:i.source},t('Item source','Ficha del objeto')))))):null,
      h('details',{className:'mr-section'},
        h('summary',null,t('My access, skills and bag','Mi acceso, habilidades y bolsas')),
        h('p',{className:'mr-note'},t('Blank skill fields use a level-based estimate. Correct them if you know the real number.','Si dejas una habilidad en blanco, se usa una estimación por nivel. Corrígela si sabes el valor real.')),
        h('label',{className:'mr-check'},h('input',{type:'checkbox',checked:ah,onChange:e=>AH(e.target.checked)}),t('I can post to this faction’s auction house','Puedo publicar en la subasta de mi facción')),
        h('div',{className:'mr-inputs'},char[3].filter(p=>['Herbalism','Mining','Engineering'].includes(p)).map(p=>h('label',{key:p},p+' · '+t('current skill','habilidad actual'),h('input',{type:'number',min:0,max:300,placeholder:String(assumed),value:actual[p]??'',onChange:e=>Actual({...actual,[p]:inputNum(e,0,300)})})))),
        h('div',{className:'mr-bag'},h('label',null,t('Spare item','Objeto que te sobra'),h('select',{value:bagId,onChange:e=>BagId(+e.target.value)},
          h('option',{value:0},t('Choose an item','Elige un objeto')),positiveItems.map(i=>h('option',{key:i.id,value:i.id},name(i))))),
          h('label',null,t('Owned units','Unidades que tienes'),h('input',{type:'number',min:0,max:200,value:amount,onChange:e=>Amount(inputNum(e,0,200))}))),
        queried&&q>0&&ah&&!expired?h('div',{role:'status',className:'mr-revenue'},h('strong',null,action(queried.id)+': ≈ '+coin(cashOf(queried.id)*q,lang)+' / '+q),
          h('p',{className:'mr-note'},t('Estimated proceeds, not profit. No inventory is uploaded.','Ingreso estimado, no ganancia. No se sube tu inventario.'))):null),
      readyRows.length?h('div',{className:'mr-section'},h('h3',null,t('Ready to try','Listas para probar')),
        ...readyRows.map((r,k)=>h('details',{className:'mr-op',key:r.id},h('summary',null,(k+1)+'. '+name(r.it)+' · ≈ +'+coin(r.extra,lang)+' '+t('vs. NPC / unit','vs. NPC por unidad')),priced(r),h('p',null,t(r.en,r.es)),r.profession?yes(r):null))):null,
      !expired&&otherRows.length?h('div',{className:'mr-section'},h('h3',null,t('On your route, if eligible','En tu ruta, si cumples los requisitos')),
        ...otherRows.map(r=>h('details',{className:'mr-op',key:r.id},h('summary',null,name(r.it)+' · ≈ +'+coin(r.extra,lang)+' '+t('vs. NPC / unit','vs. NPC por unidad')),priced(r),
          h('p',null,t(r.en,r.es)),r.profession?h('p',{className:'mr-note'},r.profession+(r.skill!==undefined?' '+r.skill+'+':'')):null,
          r.profession?yes(r):null))):null,
      supp.length?h('div',{className:'mr-section'},h('h3',null,t('Compare a transformation','Compara una transformación')),
        supp.map(o=>h('details',{className:'mr-op',key:o.id},h('summary',null,t(o.en,o.es)+' · '+(o.qualifies&&o.gain>0?'≈ +'+coin(o.gain,lang)+' '+t('vs. raw sale','vs. vender en bruto'):t('Check requirements','Verifica requisitos'))),
          h('p',null,o.profession+' '+o.skill+'+ · ',h('a',{href:o.source},t('Recipe and requirements','Receta y requisitos'))),
          h('label',{className:'mr-check'},h('input',{type:'checkbox',checked:ready['craft'+o.id]===true,onChange:e=>Ready({...ready,['craft'+o.id]:e.target.checked})}),t('I know the recipe and have the material and station','Sé la receta y tengo el material y acceso a la estación')),
          ah?h('p',{className:'mr-note'},t('Raw sale ≈ ','Venta en bruto ≈ ')+coin(o.before,lang)+' · '+t('After transformation ≈ ','Tras transformar ≈ ')+coin(cashOf(o.id),lang)+' · '+t('Difference ≈ ','Diferencia ≈ ')+coin(o.gain,lang)):null,
          null))):null,
      h('p',{className:'mr-note'},t('Ranked by estimated extra per unit among priced candidates, not by gold per hour. No sale or yield is guaranteed.','Orden por extra estimado por unidad entre los candidatos con precio, no por oro/hora. No se garantiza venta ni rendimiento.')));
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
    const [actual,Actual]=useState({});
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
      Hero(id);Actual({});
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
    const relevant=(data.routes||[]).filter(r=>char[2]!==null&&char[2]>=r.minLevel&&(!r.profession||char[3].includes(r.profession))&&(!r.skill||(actual[r.profession]!==undefined&&actual[r.profession]!==''?Number(actual[r.profession]):assumedSkill(char[2]))>=r.skill))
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
            h(CurrentPlan,{key:hero,data,char,hero,lang,expired:hours>48,topIds,actual,Actual})),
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
