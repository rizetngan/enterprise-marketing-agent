'use strict';
/* Responsive graph presentation: preserve all six dimensions without horizontal panning on phones. */
function v3MobileGraph(){
 const selected=S.v3Dimension||'ads',hub=metrics(S.start,S.end);
 const cards=V3_DIMENSIONS.map(d=>{
  const info=v3DimensionData(d.id),chips=info.chips.slice(0,2).map(chip=>'<button class="cc-v3-mobile-chip" data-action="v3OpenObject" data-val="'+v3Esc(chip.action)+'">'+v3Esc(chip.label)+'</button>').join('');
  return '<div class="cc-v3-mobile-node '+(info.alert?'is-alert ':'')+(selected===d.id?'is-selected':'')+'" role="button" tabindex="0" data-action="v3SelectDimension" data-val="'+d.id+'" aria-pressed="'+(selected===d.id)+'"><span class="cc-v3-mobile-node-index">'+d.no+' / '+v3Esc(d.sub)+'</span><strong>'+v3Esc(info.name)+'</strong><b>'+v3Esc(info.metric)+'</b><div class="cc-v3-mobile-chips">'+chips+'</div></div>';
 }).join('');
 return '<div class="cc-v3-mobile-network"><div class="cc-v3-mobile-hub"><span>BUSINESS PERFORMANCE / 42D</span><strong>经营表现</strong><div><b>'+N(hub.roi,2)+'</b><small>ROI</small></div><p>花费 '+v3Esc(money(hub.sp))+'　·　归因成交 '+v3Esc(money(hub.gmv))+'</p></div><div class="cc-v3-mobile-connector"><span>06 DIMENSIONS</span></div><div class="cc-v3-mobile-grid">'+cards+'</div></div>';
}
const v3GraphDesktop=v3Graph;
v3Graph=function(){return innerWidth<=760?v3MobileGraph():v3GraphDesktop();};
const v3MobileBreakpoint=matchMedia('(max-width:760px)');
v3MobileBreakpoint.addEventListener('change',()=>{if(S.view==='home')draw();});
draw();

document.addEventListener('keydown',e=>{
 const node=e.target.closest('.cc-v3-mobile-node[role="button"]');
 if(!node||e.target.closest('.cc-v3-mobile-chip'))return;
 if(e.key==='Enter'||e.key===' '){e.preventDefault();act(node.dataset.action,node.dataset.val);}
});
