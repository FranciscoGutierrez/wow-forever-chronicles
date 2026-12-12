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

  function CurrentPlan({data, char, hero, lang, expired, onItem}){
    const t=(a,b)=>lang==='es'?b:a;
    const [bagId,BagId]=useState(0),[amount,Amount]=useState('');
    const [ah,AH]=useState(false),[ready,Ready]=useState({}),[actual,Actual]=useState({});
    const m=char[1], level=char[2];
    const name=i=>lang==='es'?i.es:i.en;
    const info=id=>data.items.find(o=>o.id===id);
    const quote=id=>data.observations.filter(x=>x.market===m&&x.id===id).sort((a,b)=>b.day.localeCompare(a.day))[0]?.minimum??null;
    const auction=id=>{const q=quote(id);return q===null?null:Math.round(q*(1-data.auctionCut));};
    const positiveItems=data.items.filter(i=>auction(i.id)!==null&&auction(i.id)>i.vendor)
      .sort((a,b)=>(auction(b.id)-b.vendor)-(auction(a.id)-a.vendor));
    const classStock=positiveItems.filter(i=>i.surplus&&char[3].includes(i.surplus));
    const rawStock=positiveItems.filter(i=>i.rawCooking&&level!==null&&level>=i.rawCooking);
    const cashOf=id=>{const i=info(id);return Math.max(i.vendor,ah&&!expired?auction(id)??0:0);};
    const action=id=>{const i=info(id);const v=auction(id);return ah&&!expired&&v!==null&&v>i.vendor?t('AH','Subasta'):t('NPC','Vendedor');};
    const fit=r=>level!==null&&level>=r.minLevel&&(!r.profession||char[3].includes(r.profession));
    const rows=(data.routes||[]).filter(fit).map(r=>{
      const it=info(r.id);const a=auction(r.id);
      const qualifies=!r.profession||((r.skill===undefined||actual[r.profession]!==undefined&&actual[r.profession]!==''&&+actual[r.profession]>=r.skill)&&ready[r.id]===true);
      const extra=a===null?null:a-it.vendor;
      return {...r,it,a,extra,qualifies};
    }).filter(r=>r.extra!==null&&r.extra>0&&quote(r.id)>0).sort((a,b)=>b.extra-a.extra||a.id-b.id);
    const queried=positiveItems.find(i=>i.id===Number(bagId)),q=Math.min(200,Math.max(0,Number(amount)||0));
    const supp=(data.transforms||[]).filter(o=>char[3].includes(o.profession)).map(o=>{
      const before=o.inputs.reduce((a,[id,n])=>a+cashOf(id)*n,0);
      const gain=cashOf(o.id)-before;
      return {...o,before,gain,it:info(o.id),qualifies:ah&&ready['craft'+o.id]===true&&actual[o.profession]!==undefined&&actual[o.profession]!==''&&Number(actual[o.profession])>=o.skill};
    }).filter(o=>!expired&&quote(o.id)>0&&o.inputs.every(([id])=>quote(id)>0)
      && auction(o.id)>o.inputs.reduce((a,[id,n])=>a+Math.max(info(id).vendor,auction(id))*n,0));
    const yes=r=>h('label',{className:'mr-check'},h('input',{type:'checkbox',checked:ready[r.id]===true,onChange:e=>Ready({...ready,[r.id]:e.target.checked})}),t('I have access and the tool; I can gather this','Tengo acceso y herramienta; puedo recolectarlo'));
    const priced=r=>h('p',{className:'mr-note'},t('NPC ','NPC ')+coin(r.it.vendor,lang)+' · '+t('AH listed ','AH anunciado ')+coin(quote(r.id),lang)+' · '+t('AH net ≈ ','AH neto ≈ ')+coin(r.a,lang),' · ',h('a',{href:r.it.source},t('Item source','Ficha del objeto')));
    const simple=hero==='luna'&&level===4;
    const readyRows=(!expired&&ah?rows.filter(r=>r.qualifies):[]).slice(0,5);
    const otherRows=rows.filter(r=>!readyRows.some(a=>a.id===r.id)).slice(0,5);
    return h('div',{className:'mr-current'},
      h('div',{className:'mr-call'},h('strong',null,t('Best options for this character now','Mejores opciones para este personaje ahora')),
        h('p',null,expired?t('The scan is older than 48 hours. Refresh before following auction prices.','El escaneo tiene más de 48 horas. Actualízalo antes de usar los precios de subasta.'):
          simple?t('Keep leveling; do not buy crafting materials for profit yet. Only sell spare loot you already own.','Sigue subiendo de nivel; no compres materiales para fabricar por ganancia. Si tienes botín que no necesitas, revisa dónde venderlo.'):
          level===null?t('No verified level. Add bag quantities below to compare selling options without assuming a farming route.','No tengo un nivel verificado. Compara lo que ya tienes en las bolsas sin asumir una ruta de farmeo.'):
          t('The list uses your known level, professions and faction. Verify travel, tools and skills before going out of your way.','La lista usa tu nivel, profesiones y facción conocidos. Confirma acceso, herramientas y habilidad antes de desviarte.'))),
      !expired&&classStock.length?h('div',{className:'mr-section'},
        h('h3',null,t('Sell these if you already have a surplus','Qué vender si ya te sobra')),
        classStock.map(i=>h('details',{key:i.id,className:'mr-op'},
          h('summary',null,name(i)+' · ≈ +'+coin(auction(i.id)-i.vendor,lang)+' '+t('vs. NPC / unit','vs. NPC por unidad')),
          h('p',{className:'mr-note'},t('NPC ','NPC ')+coin(i.vendor,lang)+' · '+t('AH listed ','AH anunciado ')+coin(quote(i.id),lang)+' · '+t('AH net ≈ ','AH neto ≈ ')+coin(auction(i.id),lang)),
          h('p',null,t('Sell on the AH if accessible and after checking the current price. This does not estimate profit from buying or disenchanting gear.','Véndelo en subasta si tienes acceso y el precio sigue parecido. Esto no estima ganancia por comprar o desencantar equipo.')),
          h('a',{href:i.source},t('Item source','Ficha del objeto'))))):null,
      !expired&&rawStock.length?h('details',{className:'mr-section'},
        h('summary',null,t('Raw cooking ingredients','Ingredientes crudos de Cocina')),
        h('p',{className:'mr-note'},t('Sell surplus drops as-is. No Cooking or recipe required.','Vende lo que te sobre tal cual. No necesitas Cocina ni receta.')),
        rawStock.map(i=>h('details',{key:i.id,className:'mr-op'},
          h('summary',null,name(i)+' · ≈ +'+coin(auction(i.id)-i.vendor,lang)+' '+t('vs. NPC / unit','vs. NPC por unidad')),
          h('p',{className:'mr-note'},t('NPC ','NPC ')+coin(i.vendor,lang)+' · '+t('AH listed ','AH anunciado ')+coin(quote(i.id),lang)+' · '+t('AH net ≈ ','AH neto ≈ ')+coin(auction(i.id),lang)),
          hero==='luna'&&i.id===6889?h('p',null,t('On Zephras Isle, check for Galestrider drops during quests. If doing Restocking the Larders, set aside 3 eggs.','En Zephras Isle, guarda los huevos de Galestrider que te caigan al hacer misiones. Reserva 3 si vas a hacer Restocking the Larders.')):null,
          h('a',{href:i.source},t('Item source','Ficha del objeto'))))):null,
      h('details',{className:'mr-section'},
        h('summary',null,t('My access, skills and bag','Mi acceso, habilidades y bolsas')),
        h('label',{className:'mr-check'},h('input',{type:'checkbox',checked:ah,onChange:e=>AH(e.target.checked)}),t('I can post to this faction’s auction house','Puedo publicar en la subasta de mi facción')),
        h('div',{className:'mr-inputs'},char[3].filter(p=>['Herbalism','Mining','Engineering'].includes(p)).map(p=>h('label',{key:p},p+' · '+t('current skill','habilidad actual'),h('input',{type:'number',min:0,max:300,placeholder:'—',value:actual[p]??'',onChange:e=>Actual({...actual,[p]:inputNum(e,0,300)})})))),
        h('div',{className:'mr-bag'},h('label',null,t('Spare item','Objeto que te sobra'),h('select',{value:bagId,onChange:e=>BagId(+e.target.value)},
          h('option',{value:0},t('Choose an item','Elige un objeto')),positiveItems.map(i=>h('option',{key:i.id,value:i.id},name(i))))),
          h('label',null,t('Owned units','Unidades que tienes'),h('input',{type:'number',min:0,max:200,value:amount,onChange:e=>Amount(inputNum(e,0,200))}))),
        queried&&q>0&&ah&&!expired?h('div',{role:'status',className:'mr-revenue'},h('strong',null,action(queried.id)+': ≈ '+coin(cashOf(queried.id)*q,lang)+' / '+q),
          h('p',{className:'mr-note'},t('Estimated proceeds, not profit. No inventory is uploaded.','Ingreso estimado, no ganancia. No se sube tu inventario.'))):null),
      readyRows.length?h('div',{className:'mr-section'},h('h3',null,t('Ready to try','Listas para probar')),
        ...readyRows.map((r,k)=>h('details',{className:'mr-op',key:r.id},h('summary',null,(k+1)+'. '+name(r.it)+' · ≈ +'+coin(r.extra,lang)+' '+t('vs. NPC / unit','vs. NPC por unidad')),priced(r),h('p',null,t(r.en,r.es)),h('button',{type:'button',className:'mr-item',onClick:()=>onItem(r.id)},t('See history','Ver histórico')),r.profession?yes(r):null))):null,
      !expired&&otherRows.length?h('div',{className:'mr-section'},h('h3',null,t('On your route, if eligible','En tu ruta, si cumples los requisitos')),
        ...otherRows.map(r=>h('details',{className:'mr-op',key:r.id},h('summary',null,name(r.it)+' · ≈ +'+coin(r.extra,lang)+' '+t('vs. NPC / unit','vs. NPC por unidad')),priced(r),
          h('p',null,t(r.en,r.es)),r.profession?h('p',{className:'mr-note'},r.profession+(r.skill!==undefined?' '+r.skill+'+':'')):null,
          r.profession?yes(r):null,h('button',{type:'button',className:'mr-item',onClick:()=>onItem(r.id)},t('See history','Ver histórico'))))):null,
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
    const [itemId,Item]=useState(null);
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
      fetch('./data/market-preview.json?v=4').then(r=>{if(!r.ok)throw new Error('snapshot');return r.json()}).then(Data).catch(()=>ErrorState(true));
      return ()=>{ob.disconnect();window.removeEventListener('hashchange',redirect)};
    },[]);
    function chooseHero(id){
      Hero(id);Item(null);Level(roster[id][2]??'');Skill('');Learned(false);Mode('now');
    }
    if(!data)return h('p',{role:'status'},error?t('Could not load the market snapshot.','No se pudo cargar la captura de mercado.'):t('Loading market snapshot…','Cargando captura de mercado…'));
    const char=roster[hero], faction=char[1], market=faction;
    const rootStyle=getComputedStyle(document.documentElement);
    const getColor=(k,v)=>rootStyle.getPropertyValue(k).trim()||v;
    const quote=(id,m)=>data.observations.filter(o=>o.id===id&&o.market===m).sort((a,b)=>b.day.localeCompare(a.day))[0]?.minimum??null;
    const net=n=>Math.round(n*(1-data.auctionCut));
    const relevant=(data.routes||[]).filter(r=>char[2]!==null&&char[2]>=r.minLevel&&(!r.profession||char[3].includes(r.profession)))
      .filter(r=>quote(r.id,market)>0).sort((a,b)=>{
        const points=r=>net(quote(r.id,market))-data.items.find(i=>i.id===r.id).vendor;
        return points(b)-points(a);
      });
    const score=i=>{const m=quote(i.id,market);return m===null?null:net(m)-i.vendor;};
    const scoped=new Set([...relevant.map(r=>r.id),...data.items.filter(i=>(i.surplus&&char[3].includes(i.surplus))||(i.rawCooking&&char[2]!==null&&char[2]>=i.rawCooking)).map(i=>i.id)]);
    const sellRows=data.items.filter(i=>scoped.has(i.id)&&score(i)>0).sort((a,b)=>score(b)-score(a));
    const displayed=sellRows.find(x=>x.id===itemId)||sellRows[0];
    const sim=mode==='explore';
    const isTailor=char[3].includes('Tailoring');
    const cloth=quote(2589,faction),bag=quote(4238,faction), bagItem=data.items.find(x=>x.id===4238);
    const count=Number(quantity)||1, makeCost=cloth===null?null:6*cloth+3*data.coarseThread;
    const hypotReady=sim&&Number(skill)>=5&&learned&&Number(level)>=1;
    const hours=(Date.now()-Date.parse(data.savedAt))/3600000;
    const hoursLabel=hours>48?t('Old snapshot','Captura antigua'):t('Saved snapshot','Captura guardada');
    const rank=Number(level)>=35&&Number(skill)>=200?t('Artisan training thresholds met','Cumple los umbrales de Artesano'):Number(level)>=20&&Number(skill)>=125?t('Expert training thresholds met','Cumple los umbrales de Experto'):Number(level)>=10&&Number(skill)>=50?t('Journeyman training thresholds met','Cumple los umbrales de Oficial'):t('Apprentice-level scenario','Escenario de Aprendiz');
    const fields=[t('Item','Objeto'),t('NPC pays','Paga el NPC'),t('AH listed','AH anunciado'),t('Profit','Ganancia')];
    return h(ConfigProvider,{theme:{algorithm:[skin==='parchment'?theme.defaultAlgorithm:theme.darkAlgorithm,theme.compactAlgorithm],token:{colorPrimary:getColor('--accent','#e1bd82'),colorBgContainer:getColor('--panel','#1e3027')}}},
      h('div',{className:'mr-shell'},
        h('div',{className:'mr-hero'},h('div',null,h('div',{className:'label'},'Azeroth Market Intelligence'),h('h1',null,'Profit Radar'),h('p',null,t('See what the market offers, then check what your character can do.','Mira qué paga el mercado y después qué puede hacer tu personaje.'))),
          h('div',{className:'mr-stamp'},h(Tag,{color:hours>48?'orange':'green'},hoursLabel),h('div',null,new Intl.DateTimeFormat(lang==='es'?'es-MX':'en-US',{dateStyle:'medium',timeStyle:'short',timeZone:'America/Mexico_City'}).format(new Date(data.savedAt))),h('div',{className:'mr-note'},t('Auctionator · Mexico City time · not live prices','Auctionator · hora de CDMX · no son precios en tiempo real')))),
        h('div',{className:'mr-grid'},
          h('section',{className:'mr-card','aria-labelledby':'mr-market-heading'},
            h('div',{className:'mr-row'},h('h2',{id:'mr-market-heading'},t('What should I sell?','¿Qué conviene vender?')),h(ProfitHelp,{lang})),
            h('p',{className:'mr-note'},t('Observed minimum per unit. If you already own the item, compare the extra over NPC.','Mínimo observado por unidad. Si ya tienes el objeto, compara cuánto extra te deja la subasta.')),
            sellRows.length?h('div',{className:'mr-market-scroll'},h('table',{className:'mr-table'},h('thead',null,h('tr',null,fields.map(s=>h('th',{key:s,scope:'col'},s)))),
              h('tbody',null,sellRows.map(i=>{
                const raw=quote(i.id,market), after=raw===null?null:net(raw), delta=after===null?null:after-i.vendor;
                const values=[coin(i.vendor,lang),raw===null?'—':coin(raw,lang),delta===null?'—':'≈ '+(delta>0?'+':'')+coin(delta,lang)];
                return h('tr',{key:i.id},h('th',{scope:'row'},h('button',{type:'button',onClick:()=>Item(i.id),'aria-pressed':i.id===displayed?.id,className:'mr-item'},lang==='es'?i.es:i.en)),
                  values.map((v,j)=>h('td',{key:j,'data-col':fields[j+1],className:j===2&&delta!==null?(delta>0?'mr-pos':delta<0?'mr-neg':''):' '},v)));
              })))):h('p',{className:'mr-note'},t('No positive sale candidate verified for this character’s context.','No hay ventas con margen positivo verificadas para el contexto de este personaje.'))),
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
            !sim?h(CurrentPlan,{key:hero,data,char,hero,lang,expired:hours>48,onItem:Item}):h('div',{className:'mr-call',role:'status'},
              h('strong',null,hypotReady?t('Linen Bag · simulated','Linen Bag · simulación'):t('Exploration example, not a recommendation','Ejemplo de exploración, no recomendación')),
              h('p',null,isTailor?t('Linen Bag requires Tailoring 5 and the learned recipe. The threshold does not confirm that you know it.','Linen Bag requiere Sastrería 5 y receta aprendida. Alcanzar el umbral no confirma que ya la sepas.'):t('No verified crafting scenario for this character yet.','Aún no hay un escenario de fabricación verificado para este personaje.')))),
          displayed?h(History,{item:displayed,observations:data.observations,market,lang}):null,
          h('section',{className:'mr-card','aria-labelledby':'mr-breakdown'},
            h('h2',{id:'mr-breakdown'},t('Crafting breakdown','Cómo sale la ganancia')),
            hypotReady&&isTailor&&makeCost!==null&&bag!==null&&Math.max(bagItem.vendor-makeCost,net(bag)-makeCost)>0?h(React.Fragment,null,
              h('p',{className:'mr-note'},t('Linen Bag · makes one per craft. Uses the cloth price from the character’s faction.','Linen Bag · una bolsa por fabricación. Usa el precio de la facción del personaje.')),
              h('label',{className:'mr-qty'},t('Bags to simulate','Bolsas a simular'),h('input',{type:'number',min:1,max:20,value:quantity,onChange:e=>Quantity(inputNum(e,1,20))})),
              h('dl',{className:'mr-calc'},
                [[t('Linen Cloth: 6 × ','Linen Cloth: 6 × ')+coin(cloth,lang),6*cloth],
                 [t('Coarse Thread: 3 × ','Coarse Thread: 3 × ')+coin(data.coarseThread,lang),3*data.coarseThread],
                 [t('Material cost','Costo de materiales'),makeCost],
                 [t('Margin if sold to NPC','Margen si vendes al NPC'),bagItem.vendor-makeCost],
                 [t('Margin if sold on AH at observed price','Margen si vendes en AH al precio observado'),net(bag)-makeCost]].filter(([,v],i)=>i<3||v>0).map(([label,v])=>h('div',{key:label},h('dt',null,label),h('dd',null,'≈ '+coin(v*count,lang))))),
              h('p',{className:'mr-note'},t('Scenario assumes linen bolts are crafted from cloth. Single-bag estimate scaled by quantity; excludes training, time, market depth and lost deposits. Not realized profit.','Supone que haces las madejas con tela. Estimación por bolsa multiplicada por cantidad; no incluye entrenamiento, tiempo, disponibilidad a ese precio ni depósitos perdidos. No es ganancia realizada.')))
              :h('p',{className:'mr-note'},t('In Now, see the NPC and AH breakdown next to each candidate. The example in Explore shows only positive estimates after you confirm the simulated requirements.','En Ahora, abre cada candidato para ver la comparación de vendedor y subasta. En Explorar, el ejemplo solo muestra estimaciones positivas al confirmar los requisitos simulados.')))),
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
