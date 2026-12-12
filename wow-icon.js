/* Display original World of Warcraft art directly from Blizzard's render CDN.
 * No assets are copied into this repository. Decorative beside the item label.
 * Example: h(WoWIcon,{iconName:'trade_tailoring',size:20})
 */
(() => {
  'use strict';
  const React=window.ChronicleUI?.React;
  if(!React)return;
  const h=React.createElement;
  window.WoWIcon=function WoWIcon({iconName,size=24,quality}){
    const px=[20,24,32,40].includes(size)?size:24;
    if(typeof iconName!=='string'||!/^[a-z0-9_]+$/.test(iconName))
      return h('span',{className:'wow-icon',style:{width:px,height:px},'aria-hidden':true});
    return h('img',{key:iconName,className:'wow-icon'+(Number.isInteger(quality)&&quality>=0&&quality<=7?' wow-quality-'+quality:''),
      width:px,height:px,alt:'',loading:'lazy',decoding:'async',referrerPolicy:'no-referrer',
      src:'https://render.worldofwarcraft.com/icons/56/'+iconName+'.jpg',
      onError:e=>{e.currentTarget.classList.add('wow-icon-missing');}});
  };
})();
