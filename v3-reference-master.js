'use strict';

/* V3 Reference Master: rebuilt from the approved 1672×941 command-centre artwork. */
const V3M_ICON={
 ads:'<path d="M12 3a9 9 0 1 0 9 9"/><path d="M12 7a5 5 0 1 0 5 5"/><circle cx="12" cy="12" r="1.6"/><path d="m15.5 8.5 5-5"/>',
 spend:'<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v4c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 10v4c0 1.7 3.1 3 7 3 1.2 0 2.3-.1 3.3-.4M5 14v4c0 1.7 3.1 3 7 3 1.6 0 3.1-.3 4.5-.8"/>',
 revenue:'<path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2M9 13h6"/>',
 funnel:'<path d="M3 5h18l-7 8v5l-4 2v-7L3 5Z"/>',
 adsGroup:'<path d="M3 10 21 4v12L3 10Z"/><path d="M7 12v6h5l2-4M18 18l2 3"/>',
 product:'<path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
 channel:'<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/>',
 trade:'<path d="M4 5h16M6 5l2 7h8l2-7M12 12v8m-4-4 4 4 4-4"/>',
 inventory:'<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="M3 12v7l9 4 9-4v-7"/>',
 service:'<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20c0-3.2 2.7-5.5 6-5.5s6 2.3 6 5.5M15 15c3.5-.2 6 1.8 6 4.5"/>',
 search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18"/>',
 reset:'<path d="M4 11a8 8 0 1 1 2 6"/><path d="M4 5v6h6"/>',
 arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
 chevron:'<path d="m9 18 6-6-6-6"/>',
 graph:'<circle cx="5" cy="6" r="2"/><circle cx="19" cy="5" r="2"/><circle cx="12" cy="19" r="2"/><path d="m7 6 10-1M6 8l5 9m7-10-5 10"/>',
 layers:'<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/>',
 book:'<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22V5.5Z"/><path d="M4 6v16m4-15h8"/>'
};
const V3M_RELATIONS={
 'ads-hub':{status:'经营指标汇总',title:'投放表现 → 经营结果',detail:'ROI 由当前筛选范围内的归因成交额与投放花费计算。它是经营结果指标，不代表单一素材的因果贡献。',source:'经营数据 · 当前分析区间'},
 'product-hub':{status:'经营指标汇总',title:'商品表现 → 经营结果',detail:'商品 SKU、权益版本与归因成交按商品维度汇总。版本变化本身不能直接证明转化变化原因。',source:'商品目录 · 权益版本记录 · 经营数据'},
 'channel-hub':{status:'待验证关联',title:'渠道来源 → 经营结果',detail:'内容曝光、货架访客与私域触达来自不同平台口径。当前没有统一用户级链路，不能直接拼接为成交归因。',source:'多平台来源数据'},
 'inventory-hub':{status:'待验证关联',title:'库存履约 → 经营结果',detail:'库存覆盖与到货时间可以解释供给风险，但需要结合缺货事件与成熟订单继续核验。',source:'库存快照 · 交易记录'},
 'service-hub':{status:'待验证关联',title:'用户服务 → 经营结果',detail:'客服咨询与 CRM 触达是服务信号，尚不能直接等同于订单转化或复购。',source:'客服记录 · 企微 CRM 触达记录'},
 'trade-hub':{status:'已核实关联',title:'交易记录 → 经营结果',detail:'访客、支付订单与成交额来自同一交易样本，支付转化率按支付订单 / 访客计算。',source:'交易记录 · 当前分析区间'},
 'ads-product':{status:'已核实关联',title:'投放计划 → 商品权益',detail:'主要增投组下的进阶音频口播对应英语同步训练套装。素材仍承诺进阶音频，而第 29 天起的商品权益仅列基础练习。',source:'投放计划 · 素材库 · 商品权益记录'},
 'product-trade':{status:'已核实关联',title:'商品 SKU → 支付记录',detail:'交易记录按 SKU 归集，可以核对同一商品在所选区间内的访客、支付与成交额。',source:'交易记录 · 商品目录'},
 'channel-service':{status:'待验证关联',title:'渠道触达 → 用户服务',detail:'企微 CRM 触达记录与客服咨询记录保留各自来源，尚未建立逐用户的直接关联。',source:'企微 CRM 触达记录 · 客服记录'},
 'ads-channel':{status:'待验证关联',title:'投放计划 → 渠道来源',detail:'广告计划和渠道来源样本的统计口径不同，需要通过平台活动、素材投放日志与来源记录进一步核验。',source:'投放日志 · 渠道来源数据'}
};
const V3M_EDGE_RELATIONS=['ads-hub','product-hub','channel-hub','inventory-hub','service-hub','trade-hub','ads-product','product-trade','channel-service','ads-channel'];
function v3MHasApprovedReview(){
 const c=typeof xs==='function'?xs():null;
 const channel=!!(c&&(c.run?.review==='approved'&&c.run?.result?.eligible||c.saved?.some(x=>x.review==='approved'&&x.result?.eligible)));
 const campaign=(S.records||[]).some(x=>x.status==='approved');
 const current=!!(S.watchRunId&&typeof findRecord==='function'&&findRecord(S.watchRunId)?.status==='approved');
 return channel||campaign||current;
}
function v3MIcon(name,size=20){return '<svg class="v3m-icon" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">'+(V3M_ICON[name]||V3M_ICON.graph)+'</g></svg>';}
function v3MSpark(values,color='#759b78'){
 const nums=values.filter(Number.isFinite);if(nums.length<2)return '';
 const lo=Math.min(...nums),hi=Math.max(...nums),span=Math.max(.0001,hi-lo),pts=nums.map((v,i)=>[3+i*94/(nums.length-1),30-(v-lo)/span*24]);
 const line=pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' ');
 return '<svg class="v3m-spark" viewBox="0 0 100 34" aria-hidden="true"><path d="'+line+' L97 33 L3 33 Z" fill="'+color+'" opacity=".14"/><path d="'+line+'" fill="none" stroke="'+color+'" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M3 33H97" stroke="#d8ddcf" stroke-width=".7"/></svg>';
}
function v3MKpiData(){
 const c=metrics(S.start,S.end),p=metrics(...bounds());
 const daily=Array.from({length:42},(_,i)=>metrics(i+1,i+1));
 return [
  {id:'roi',label:'投放 ROI',value:N(c.roi,2),delta:change(c.roi,p.roi),icon:'ads',spark:daily.map(x=>x.roi),tone:'bad'},
  {id:'sp',label:'投放花费',value:money(c.sp),delta:change(c.sp,p.sp),icon:'spend',spark:daily.map(x=>x.sp),tone:'up'},
  {id:'gmv',label:'归因成交额',value:money(c.gmv),delta:change(c.gmv,p.gmv),icon:'revenue',spark:daily.map(x=>x.gmv),tone:'bad'},
  {id:'cvr',label:'支付转化率',value:Number.isFinite(c.cvr)?N(c.cvr*100,2)+'%':'无法计算',delta:change(c.cvr,p.cvr),icon:'funnel',spark:daily.map(x=>x.cvr*100),tone:'bad'}
 ];
}
function v3MKpis(){
 return '<section class="v3m-kpis" aria-label="经营关键指标">'+v3MKpiData().map(k=>{
  const down=Number.isFinite(k.delta)&&k.delta<0,cls=down?'is-down':'is-up',arrow=down?'↓':'↑';
  return '<article class="v3m-kpi"><div class="v3m-kpi-icon">'+v3MIcon(k.icon,23)+'</div><div class="v3m-kpi-copy"><span>'+k.label+'</span><div class="v3m-kpi-value"><strong>'+v3Esc(k.value)+'</strong><small class="'+cls+'">'+arrow+' '+pct(k.delta,1)+'</small></div></div>'+v3MSpark(k.spark)+'</article>';
 }).join('')+'</section>';
}
function v3MHeader(){
 const rangeOpen=!!S.v3RangeOpen,opts=[['1:28','第 1—28 天','基准期'],['29:35','第 29—35 天','异常期'],['1:35','第 1—35 天','完整历史'],['36:42','第 36—42 天','处置观察']];
 const approved=v3MHasApprovedReview(),currentRange=opts.find(x=>x[0]===S.start+':'+S.end),rangeLabel=currentRange?currentRange[1]+'（'+currentRange[2]+'）':'第 '+S.start+'—'+S.end+' 天';
 return '<header class="v3m-header"><div class="v3m-heading"><h1>经营指挥台</h1><span class="v3m-english">BUSINESS COMMAND CENTER</span><i></i><span class="v3m-brandline">企业营销 Agent</span><span class="v3m-context">经营全景 · 异常洞察 · 调查处置 · 决策闭环</span></div><div class="v3m-header-tools"><div class="v3m-range-wrap"><button class="v3m-range-button" data-action="v3MasterRangeMenu" aria-expanded="'+rangeOpen+'">'+v3MIcon('calendar',17)+'<span>'+rangeLabel+'</span><b>⌄</b></button>'+(rangeOpen?'<div class="v3m-range-menu" role="menu">'+opts.map(([val,label,sub])=>'<button role="menuitem" data-action="v3MasterRange" data-val="'+val+'" '+(val==='36:42'&&!approved?'disabled':'')+'><span><b>'+label+'</b><small>'+sub+'</small></span><i>'+(S.start+':'+S.end===val?'✓':'')+'</i></button>').join('')+'</div>':'')+'</div>'+v3MArchitecture()+'</div></header>';
}
function v3MArchitecture(){return '<img class="v3m-architecture" src="preview/v3-tuscan-header.webp" alt="" aria-hidden="true">';}
function v3MVersionLabel(value){const n=Number(String(value||'').replace(/^V/i,''));return Number.isFinite(n)&&n>0?'第 '+n+' 版':'未记录';}
function v3MDayLabel(value){return '第 '+Number(value)+' 天';}
function v3MDimensionSummary(id){
 const c=metrics(S.start,S.end),p=metrics(...bounds());
 if(id==='ads')return {meta:D.plans.length+' 个计划 · '+D.materials.length+' 个素材',badge:'3 异常',state:'alert'};
 if(id==='product')return {meta:D.skus.length+' 个商品 · '+D.versions.length+' 条权益版本',badge:'1 异常',state:'alert'};
 if(id==='channel')return {meta:ChannelData.configs.length+' 个渠道 · 42 天样本',badge:'4 来源',state:'normal'};
 if(id==='trade')return {meta:N(c.uv)+' 访客 · '+N(c.paid)+' 支付',badge:pct(change(c.cvr,p.cvr)),state:'alert'};
 if(id==='inventory')return {meta:D.skus.length+' 个商品 · 库存天数',badge:'1 异常',state:'alert'};
 return {meta:N(D.tickets.reduce((a,r)=>a+r.count,0))+' 次咨询 · CRM 触达',badge:'服务信号',state:'normal'};
}
function v3MDimensions(){
 const selected=S.v3Dimension||'all';
 return '<aside class="v3m-dimensions"><header><strong>业务维度概览</strong><span>ⓘ</span></header><div class="v3m-dimension-list">'+V3_DIMENSIONS.map(d=>{
  const q=v3MDimensionSummary(d.id),on=selected===d.id;
  return '<button class="v3m-dimension '+(on?'is-selected':'')+'" data-action="v3SelectDimension" data-val="'+d.id+'" aria-pressed="'+on+'"><span class="v3m-dimension-icon">'+v3MIcon(({ads:'adsGroup',product:'product',channel:'channel',trade:'trade',inventory:'inventory',service:'service'})[d.id],23)+'</span><span class="v3m-dimension-copy"><strong>'+d.name+'</strong><small>'+q.meta+'</small></span><span class="v3m-dimension-tail">'+(q.state==='alert'?'<em>'+q.badge+'</em>':'<small>'+q.badge+'</small>')+'<span class="v3m-dim-open" data-action="v3MasterOpenDimension" data-val="'+d.id+'" role="button" tabindex="0" aria-label="打开'+d.name+'分析">'+v3MIcon('chevron',15)+'</span></span></button>';
 }).join('')+'</div></aside>';
}
function v3MNode(x,y,w,label,key,status='normal'){
 const selected=(S.v3SelectedObject||'product|sku|SKU-042')===key,dim=key.split('|')[0];
 const measured=Array.from(String(label)).reduce((sum,ch)=>sum+(/[A-Z0-9]/.test(ch)?7.2:/[\u2e80-\u9fff\uf900-\ufaff]/.test(ch)?12:5.8),0);
 const nodeW=Math.max(w,Math.ceil(measured+26));
 const nodeX=Math.min(x,754-nodeW);
 return '<g class="v3m-node '+(status==='alert'?'is-alert':'')+(selected?' is-selected':'')+'" data-dim="'+dim+'" role="button" tabindex="0" data-action="v3MasterSelectObject" data-val="'+key+'" aria-label="'+v3Esc(label)+'"><rect x="'+nodeX+'" y="'+y+'" width="'+nodeW+'" height="27" rx="13.5"/><circle cx="'+(nodeX+10)+'" cy="'+(y+13.5)+'" r="2.4"/><text x="'+(nodeX+nodeW/2+5)+'" y="'+(y+17.2)+'" text-anchor="middle">'+v3Esc(label)+'</text></g>';
}
function v3MGroupPill(x,y,w,label,icon){
 const dim=icon==='adsGroup'?'ads':icon;
 return '<g class="v3m-group-pill" data-dim="'+dim+'"><rect x="'+x+'" y="'+y+'" width="'+w+'" height="30" rx="15"/><g class="v3m-group-icon" transform="translate('+(x+12)+' '+(y+7)+') scale(.67)">'+(V3M_ICON[icon]||V3M_ICON.graph)+'</g><text x="'+(x+34)+'" y="'+(y+20)+'">'+v3Esc(label)+'</text></g>';
}
function v3MGraph(){
 const c=metrics(S.start,S.end),delta=change(c.roi,metrics(...bounds()).roi);
 const plan=D.plans.find(x=>x.id==='P01'),mat=D.materials.find(x=>x.id==='M01'),sku=D.skus.find(x=>x[0]==='SKU-042');
 const base='<defs><marker id="v3m-arrow-green" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 8 4 0 8" fill="#648c69"/></marker><marker id="v3m-arrow-amber" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 8 4 0 8" fill="#df9135"/></marker></defs>';
 const clusters='<g class="v3m-cluster-halos"><ellipse class="ads" cx="175" cy="105" rx="112" ry="70"/><ellipse class="product" cx="585" cy="105" rx="112" ry="70"/><ellipse class="channel" cx="90" cy="250" rx="88" ry="78"/><ellipse class="inventory" cx="670" cy="250" rx="88" ry="78"/><ellipse class="service" cx="180" cy="390" rx="112" ry="62"/><ellipse class="trade" cx="580" cy="390" rx="112" ry="62"/></g>';
 // Draw the visible line and interactive hit target from the same relationship data.
 const prior=metrics(...bounds());
 const links=[
  ['ads-hub','ads','M270 139 C305 161 320 178 332 202',302,146,'投放花费 '+pct(change(c.sp,prior.sp),1)],
  ['product-hub','product','M490 139 C455 161 440 178 428 202',458,146,'商品经营表现'],
  ['channel-hub','channel','M179 250 C230 250 280 250 309 250',239,237,'渠道来源'],
  ['inventory-hub','inventory','M581 250 C530 250 480 250 451 250',521,237,'履约风险待核'],
  ['service-hub','service','M270 352 C301 328 317 309 333 291',298,348,'服务信号待核'],
  ['trade-hub','trade','M490 352 C459 328 443 309 427 291',461,348,'支付转化 '+pct(change(c.cvr,prior.cvr),1)],
  ['ads-product','ads','M274 80 C345 31 415 31 486 80',380,36,'计划 · 素材 · 商品'],
  ['product-trade','trade','M555 151 C508 206 508 298 552 348'],
  ['channel-service','service','M151 299 C119 315 102 331 115 349'],
  ['ads-channel','channel','M90 204 C55 178 55 159 103 146']
 ];
 const pending=key=>V3M_RELATIONS[key].status==='待验证关联';
 const edges='<g class="v3m-edges">'+links.map(([key,dim,d])=>'<path class="'+(pending(key)?'is-pending':'is-confirmed')+'" data-dim="'+dim+'" marker-end="url(#v3m-arrow-'+(pending(key)?'amber':'green')+')" d="'+d+'"/>').join('')+'</g>';
 const edgeLabels='<g class="v3m-edge-labels">'+links.filter(l=>l[5]).map(([key,dim,d,x,y,label])=>'<text class="'+(pending(key)?'is-pending':'is-confirmed')+'" data-dim="'+dim+'" x="'+x+'" y="'+y+'">'+v3Esc(label)+'</text>').join('')+'</g>';
 const edgeHits='<g class="v3m-edge-hits">'+links.map(([key,dim,d])=>'<path class="v3m-edge-hit" role="button" tabindex="0" aria-label="'+v3Esc(V3M_RELATIONS[key].title)+'" data-action="v3MasterSelectRelation" data-val="'+key+'" d="'+d+'"/>').join('')+'</g>';
 const stockSnapshot=D.inventory.find(x=>x.sku==='SKU-118'&&x.day===S.end);
 const nodes=[
  v3MGroupPill(119,18,112,'投放链路','adsGroup'),
  v3MGroupPill(530,18,112,'商品体系','product'),
  v3MGroupPill(33,174,112,'渠道来源','channel'),
  v3MGroupPill(614,174,112,'库存履约','inventory'),
  v3MGroupPill(124,319,112,'用户服务','service'),
  v3MGroupPill(524,319,112,'交易转化','trade'),
  v3MNode(92,70,86,'主要增投组','ads|plan|P01'),
  v3MNode(190,70,86,'正常对照组','ads|plan|P02'),
  v3MNode(110,111,99,'进阶音频口播','ads|material|M01','alert'),
  v3MNode(221,111,83,'语法口播','ads|material|M16'),
  v3MNode(490,70,98,'英语同步训练','product|sku|SKU-042','alert'),
  v3MNode(600,70,84,'听力精练','product|sku|SKU-209'),
  v3MNode(535,111,98,'阅读理解分级','product|sku|SKU-315'),
  v3MNode(16,218,76,'小红书','channel|source|red'),
  v3MNode(102,218,66,'淘宝','channel|source|tao'),
  v3MNode(16,257,66,'京东','channel|source|jd'),
  v3MNode(91,257,91,'企微 / CRM','channel|source|crm'),
  v3MNode(600,218,86,'词汇闯关卡','inventory|SKU-118','alert'),
  v3MNode(694,218,56,(stockSnapshot?N(ratio(stockSnapshot.units,stockSnapshot.rate),1)+' 天':'无库存快照'),'inventory|SKU-118','alert'),
  v3MNode(645,257,92,(stockSnapshot?'第 '+stockSnapshot.eta+' 天到货':'待核到货'),'inventory|SKU-118'),
  v3MNode(105,365,82,'音频咨询','service|tickets|SKU-209'),
  v3MNode(197,365,75,'CRM 触达','service|source|crm'),
  v3MNode(143,405,99,'会员激活','service|cohort|SKU-042'),
  v3MNode(505,365,75,'访客','trade|visitors'),
  v3MNode(589,365,75,'加购','trade|carts'),
  v3MNode(548,405,75,'支付','trade|paid','alert')
 ].join('');
 const hub='<g class="v3m-hub"><circle class="v3m-hub-disc" cx="380" cy="250" r="68"/><path d="M365 218v8m8-16v16m8-22v22" stroke="#e3ead8" stroke-width="2.2" stroke-linecap="round"/><text class="v3m-hub-label" x="380" y="250">经营结果</text><text class="v3m-hub-value" x="380" y="281">'+N(c.roi,2)+' <tspan>ROI</tspan></text><rect x="338" y="291" width="84" height="19" rx="9.5" fill="#f5e8d5"/><text class="v3m-hub-delta" x="380" y="304">'+(delta<0?'↓ ':'↑ ')+pct(delta,1)+'</text></g>';
 return '<svg class="v3m-graph-svg" data-focus="'+(S.v3GraphScope==='dimension'&&S.v3Dimension&&S.v3Dimension!=='all'?S.v3Dimension:'all')+'" viewBox="0 0 760 470" role="group" aria-label="六大业务维度经营关系网络">'+base+clusters+'<circle class="v3m-hub-halo" cx="380" cy="250" r="82"/>'+edges+edgeLabels+edgeHits+hub+nodes+'</svg>';
}
function v3MMetricView(){
 const k=v3MKpiData(),labels=[['ads','投放链路','计划花费 · 素材 ROI'],['product','商品体系','SKU · 权益版本'],['channel','渠道来源','四源数据口径'],['trade','交易转化','访客 · 加购 · 支付'],['inventory','库存履约','可售 · 到货'],['service','用户服务','咨询 · 触达']];
 return '<div class="v3m-metric-view"><div class="v3m-metric-hub"><span>BUSINESS PERFORMANCE</span><b>'+N(metrics(S.start,S.end).roi,2)+' ROI</b><small>'+money(metrics(S.start,S.end).sp)+' 花费 · '+money(metrics(S.start,S.end).gmv)+' 归因成交</small></div><div class="v3m-metric-grid">'+labels.map((d,i)=>'<button data-action="v3SelectDimension" data-val="'+d[0]+'"><span>0'+(i+1)+'</span><b>'+d[1]+'</b><small>'+d[2]+'</small><strong>'+v3Esc(v3MDimensionSummary(d[0]).meta)+'</strong></button>').join('')+'</div></div>';
}
function v3MMobileGraph(){
 const c=metrics(S.start,S.end);
 const cards=V3_DIMENSIONS.map((d,i)=>{
  const q=v3MDimensionSummary(d.id),on=(S.v3Dimension||'all')===d.id;
  return '<button class="v3m-mobile-dimension '+(on?'is-selected':'')+'" data-action="v3SelectDimension" data-val="'+d.id+'" aria-pressed="'+on+'"><span class="v3m-mobile-dim-top"><i>'+v3MIcon(({ads:'adsGroup',product:'product',channel:'channel',trade:'trade',inventory:'inventory',service:'service'})[d.id],19)+'</i><b>0'+(i+1)+'</b></span><strong>'+d.name+'</strong><small>'+q.meta+'</small><em class="'+(q.state==='alert'?'is-alert':'')+'">'+q.badge+'</em></button>';
 }).join('');
 return '<div class="v3m-mobile-network"><div class="v3m-mobile-hub"><span>BUSINESS PERFORMANCE</span><b>'+N(c.roi,2)+' ROI</b><small>'+money(c.sp)+' 花费 · '+money(c.gmv)+' 归因成交</small><i>经营结果</i></div><div class="v3m-mobile-connectors"><span></span><i></i><span></span></div><div class="v3m-mobile-grid">'+cards+'</div></div>';
}

function v3MGraphCard(){
 const mode=S.v3GraphMode||'network',zoom=(S.v3Zoom||100)/100,scope=S.v3GraphScope||'all',canFocus=S.v3Dimension&&S.v3Dimension!=='all';
 return '<section class="v3m-graph-card"><header class="v3m-graph-head"><div><h2>经营关系地图</h2><small>多维关联 · 异常路径</small></div><div class="v3m-graph-controls"><button class="'+(mode==='network'?'is-active':'')+'" data-action="v3MasterGraphMode" data-val="network" aria-pressed="'+(mode==='network')+'">'+v3MIcon('graph',15)+'关系网络</button><button class="'+(mode==='metrics'?'is-active':'')+'" data-action="v3MasterGraphMode" data-val="metrics" aria-pressed="'+(mode==='metrics')+'">'+v3MIcon('layers',15)+'指标拆解</button><button class="v3m-graph-scope" data-action="v3MasterGraphScope" data-val="'+(scope==='dimension'?'all':'dimension')+'" '+(!canFocus?'disabled':'')+'>'+ (scope==='dimension'?'全部关系':'仅当前维度') +'</button><button data-action="v3MasterZoom" data-val="-">−</button><span>'+(S.v3Zoom||100)+'%</span><button data-action="v3MasterZoom" data-val="+">＋</button></div></header><div class="v3m-graph-stage" style="--v3m-zoom:'+zoom+'">'+(mode==='metrics'?v3MMetricView():(innerWidth<=760?v3MMobileGraph():v3MGraph()))+'</div><footer class="v3m-graph-legend"><span><i class="dot business"></i>业务对象</span><span><i class="dot key"></i>关键对象</span><span><i class="dot anomaly"></i>异常对象</span><span><i class="line confirmed"></i>已核实关联</span><span><i class="line pending"></i>待验证关联</span><span><i class="halo"></i>业务分组</span></footer></section>';
}
function v3MDimensionInfo(){
 const id=S.v3Dimension||'all',d=V3_DIMENSIONS.find(x=>x.id===id)||V3_DIMENSIONS[0],q=v3MDimensionSummary(d.id),c=metrics(S.start,S.end),pre=metrics(...bounds());
 let metricsList=[],facts=[],insight='',relations=[],evidence=[],action='打开分析',target=id;
 if(id==='ads'){
  const rows=ads(S.start,S.end),sp=sum(rows,'sp'),gmv=sum(rows,'gmv');
  metricsList=[['投放花费',money(sp)],['归因成交',money(gmv)],['ROI',N(ratio(gmv,sp),2)]];
  facts=[['投放计划',D.plans.length+' 个'],['投放素材',D.materials.length+' 个'],['分析区间',rangeName(S.start,S.end)],['异常线索',q.badge]];
  insight='计划、素材与商品权益需要在同一 SKU 和时间窗下核对。ROI 是经营结果指标，不能单独证明某条素材的因果贡献。';
  relations=[{label:'主要增投组',key:'ads|plan|P01',kind:'投放计划'},{label:'进阶音频口播',key:'ads|material|M01',kind:'投放素材'},{label:name(D.skus,'SKU-042'),key:'product|sku|SKU-042',kind:'商品对象'}];
  evidence=rows.slice(0,3).map(x=>({id:x.key,title:asset(x.id)+' · '+money(x.sp),source:'投放日志',detail:v3MDayLabel(x.day)+' · '+v3MVersionLabel(x.version)+' · 归因成交 '+money(x.gmv)}));
  action='查看投放分析';target='roi';
 }else if(id==='product'){
  const versions=D.versions.slice().sort((a,b)=>b.day-a.day),sku=D.skus[0]?.[0]||'SKU-042';
  metricsList=[['商品 SKU',D.skus.length+' 个'],['权益版本',D.versions.length+' 条'],['支付订单',N(c.paid)]];
  facts=[['商品范围',S.sku==='all'?'全部商品':name(D.skus,S.sku)],['最新版本',v3MVersionLabel(versions[0]?.version)],['归因成交',money(c.gmv)],['分析区间',rangeName(S.start,S.end)]];
  insight='商品事实、权益版本和素材承诺需要按 SKU 对齐。版本变化是核验线索，不能直接视为转化变化的唯一原因。';
  relations=[{label:name(D.skus,'SKU-042'),key:'product|sku|SKU-042',kind:'商品对象'},{label:name(D.skus,'SKU-209'),key:'product|sku|SKU-209',kind:'商品对象'},{label:'进阶音频口播',key:'ads|material|M01',kind:'投放素材'}];
  evidence=versions.slice(0,3).map(x=>({id:x.id,title:name(D.skus,x.sku)+' · '+v3MVersionLabel(x.version)+' 商品权益版本',source:'商品版本',detail:x.note}));
  action='查看商品分析';target='product';
 }else if(id==='channel'){
  const rows=ChannelData.rows.filter(x=>x.day>=S.start&&x.day<=S.end),crm=rows.filter(x=>x.source==='crm');
  metricsList=[['渠道来源',ChannelData.configs.length+' 个'],['样本记录',rows.length+' 条'],['CRM 触达',N(sum(crm,'sent'))]];
  facts=[['当前渠道',S.c==='all'?'全部渠道':name(D.chans,S.c)],['商品范围',S.sku==='all'?'全部商品':name(D.skus,S.sku)],['分析区间',rangeName(S.start,S.end)],['统计口径','平台独立统计']];
  insight='内容曝光、货架访客与企微 CRM 触达来自不同平台口径。当前数据不具备统一用户级关联键，因此只做分源对照，不拼接成交归因。';
  relations=[{label:'小红书',key:'channel|source|red',kind:'内容渠道'},{label:'淘宝',key:'channel|source|tao',kind:'货架渠道'},{label:'京东',key:'channel|source|jd',kind:'货架渠道'},{label:'企微 / CRM',key:'channel|source|crm',kind:'私域渠道'}];
  evidence=rows.slice(0,4).map(x=>({id:x.key,title:x.source+' · '+v3MDayLabel(x.day)+' · '+name(D.skus,x.sku),source:'渠道样本',detail:'触达 '+N(x.sent||x.reach||x.visitors)+' · 服务咨询 '+N(x.service)+' · 活动内首购 '+N(x.paid)}));
  action='查看渠道分析';target='channels';
 }else if(id==='trade'){
  const rows=tx(S.start,S.end),paid=sum(rows,'paid'),uv=sum(rows,'uv'),carts=sum(rows,'carts');
  metricsList=[['访客',N(uv)],['支付订单',N(paid)],['支付转化率',uv?pct(paid/uv):'暂无数据']];
  facts=[['加购',N(carts)],['前期转化',pct(pre.cvr)],['当前区间',rangeName(S.start,S.end)],['渠道范围',S.c==='all'?'全部渠道':name(D.chans,S.c)]];
  insight='支付转化变化需要结合访客结构、商品权益、渠道活动和服务咨询分别核对，不能把同期变化直接解释为单一原因。';
  relations=[{label:name(D.skus,'SKU-042'),key:'product|sku|SKU-042',kind:'商品对象'},{label:'渠道来源',key:'channel|source|tao',kind:'渠道对象'},{label:'主要增投组',key:'ads|plan|P01',kind:'投放计划'}];
  evidence=rows.slice(0,4).map(x=>({id:x.key,title:name(D.skus,x.sku)+' · '+v3MDayLabel(x.day)+' 交易记录',source:'交易记录',detail:'访客 '+N(x.uv)+' · 支付 '+N(x.paid)+' · 成交 '+money(x.gmv)}));
  action='查看支付转化';target='cvr';
 }else if(id==='inventory'){
  const rows=D.inventory.filter(x=>x.day===S.end),cover=rows.length?rows.reduce((a,x)=>a+ratio(x.units,x.rate),0)/rows.length:0;
  metricsList=[['可售库存',N(sum(rows,'units'))],['日均覆盖',N(cover,1)+' 天'],['SKU 记录',rows.length+' 个']];
  facts=[['观察日期','D'+S.end],['预计到货',rows.length?N(rows.filter(x=>x.eta<=S.end+7).length)+' 个 SKU':'无记录'],['分析区间',rangeName(S.start,S.end)],['风险线索',q.badge]];
  insight='库存覆盖天数需要与预计到货和支付节奏一起判断。不同 SKU 的库存风险应分别核验，不用总库存掩盖单品缺货。';
  relations=rows.slice(0,3).map(x=>({label:name(D.skus,x.sku),key:'inventory|'+x.sku,kind:'库存对象'}));
  evidence=rows.slice(0,4).map(x=>({id:x.key,title:name(D.skus,x.sku)+' · 库存快照',source:'库存系统',detail:'可售 '+N(x.units)+' · 日均销量 '+N(x.rate)+' · 预计到货 '+v3MDayLabel(x.eta)}));
  action='打开库存风险';target='stock';
 }else{
  const tickets=D.tickets.filter(t=>t.day>=S.start&&t.day<=S.end&&(S.sku==='all'||t.sku===S.sku)),crm=ChannelData.rows.filter(x=>x.source==='crm'&&x.day>=S.start&&x.day<=S.end&&(S.sku==='all'||x.sku===S.sku));
  metricsList=[['客服咨询量',N(sum(tickets,'count'))],['客服记录',tickets.length+' 条'],['CRM 触达',N(sum(crm,'sent'))]];
  facts=[['咨询类型',tickets[0]?.kind||'暂无记录'],['CRM 服务咨询',N(sum(crm,'service'))],['商品范围',S.sku==='all'?'全部商品':name(D.skus,S.sku)],['分析区间',rangeName(S.start,S.end)]];
  insight='客服咨询与 CRM 触达分别来自客服记录和企微 CRM。两类数据可以对照日期与商品，但没有用户级关联键，不拼接成同一条转化路径。';
  relations=[{label:name(D.skus,'SKU-209'),key:'product|sku|SKU-209',kind:'商品对象'},{label:'企微 / CRM',key:'channel|source|crm',kind:'私域渠道'}];
  evidence=[...tickets.slice(0,2).map(x=>({id:x.key,title:x.kind+' · '+v3MDayLabel(x.day),source:'客服记录',detail:N(x.count)+' 次咨询'})),...crm.slice(0,2).map(x=>({id:x.key,title:'企微 CRM · '+v3MDayLabel(x.day)+' · '+name(D.skus,x.sku),source:'CRM 记录',detail:'触达 '+N(x.sent)+' · 服务咨询 '+N(x.service)}))];
  action='查看用户服务';target='service';
 }
 return {key:'dimension|'+id,group:id,type:'dimension',id:'DIM-'+id,title:d.name,subtitle:q.meta,status:q.state==='alert'?'需要关注':'运行正常',metrics:metricsList,facts,insight,relations,evidence,action,target};
}

function v3MObjectInfo(){
 if(S.v3InspectorMode==='dimension')return v3MDimensionInfo();
 const key=S.v3SelectedObject||'product|sku|SKU-042',parts=key.split('|'),group=parts[0],type=parts[1]||'',id=parts[2]||parts[1]||'';
 const c=metrics(S.start,S.end),pre=metrics(...bounds());
 if(group==='product'||type==='sku'){
  const sku=id||'SKU-042',title=name(D.skus,sku),tr=tx(S.start,S.end).filter(x=>x.sku===sku),ad=ads(S.start,S.end).filter(x=>x.sku===sku),paid=sum(tr,'paid'),uv=sum(tr,'uv'),version=D.versions.filter(x=>x.sku===sku&&x.day<=S.end).sort((a,b)=>a.day-b.day).at(-1),stock=D.inventory.find(x=>x.sku===sku&&x.day===S.end);
  const plans=[...new Set(D.plans.filter(p=>p.sku===sku).map(p=>p.id))],mats=D.materials.filter(m=>m.sku===sku);
  const insight=sku==='SKU-042'?'第 29 天起，商品权益由「进阶音频 + 基础练习」调整为「基础练习」。进阶音频口播仍承诺该权益，权益口径不一致已核实；对 ROI 的实际影响仍需结合对照素材判断。':sku==='SKU-209'?name(D.skus,'SKU-209')+' 保留随书音频权益，但新版详情首屏缺少领取说明。同期客服咨询增加，仍需与成熟订单和履约记录交叉核对。':'当前商品记录可按商品、计划、渠道和库存快照关联查看。';
  return {key,group,type,id,title,subtitle:'商品权益与经营记录',status:version?v3MVersionLabel(version.version):'商品对象',metrics:[['成交额',money(sum(tr,'gmv'))],['支付转化率',uv?N(paid/uv*100,2)+'%':'暂无数据'],['库存天数',stock?N(ratio(stock.units,stock.rate),1)+' 天':'暂无记录']],facts:[['当前版本',v3MVersionLabel(version?.version)],['广告花费',money(sum(ad,'sp'))],['支付订单',N(paid)],['关联计划',plans.map(p=>planShort(p)).join(' / ')||'无关联计划']],insight,relations:[...plans.map(p=>({label:planShort(p),key:'ads|plan|'+p,kind:'投放计划'})),...mats.slice(0,3).map(m=>({label:asset(m.id),key:'ads|material|'+m.id,kind:'关联素材'})),{label:'库存快照',key:'inventory|'+sku,kind:'库存对象'}],evidence:[...(version?[{id:version.id,title:name(D.skus,sku)+' · '+v3MVersionLabel(version.version)+' 权益记录',source:'商品中心',detail:version.note}]:[]),...(mats.slice(0,2).map(m=>({id:m.id,title:asset(m.id),source:'素材库',detail:m.type+' / '+planShort(m.p)})))],action:'发起调查',target:'investigate'};
 }
 if(group==='ads'||type==='plan'||type==='material'){
  const kind=type||'plan',item=kind==='material'?D.materials.find(x=>x.id===id):D.plans.find(x=>x.id===id),plan=kind==='material'?item?.p:item?.id,sku=item?.sku,rows=ads(S.start,S.end).filter(x=>kind==='material'?x.id===id:x.p===plan),sp=sum(rows,'sp'),gmv=sum(rows,'gmv');
  return {key,group,type:kind,id,title:kind==='material'?(item?.claims||'素材记录'):(item?lot(item.id):'计划记录'),subtitle:kind==='material'?'投放素材 · '+(item?.type||'素材记录'):'投放计划 · '+(item?lot(item.id):'计划记录'),status:'数据对象',metrics:[['投放花费',money(sp)],['归因成交',money(gmv)],['ROI',N(ratio(gmv,sp),2)]],facts:[['关联商品',sku?name(D.skus,sku):'未关联商品'],['计划',plan?lot(plan):'未关联计划'],['素材数量',D.materials.filter(m=>m.p===plan).length+' 条'],['样本范围',rangeName(S.start,S.end)]],insight:kind==='material'?'素材承诺与落地商品版本需要逐条核对；同期指标变化不直接等同于单条素材的因果贡献。':'计划花费增量可以定位到原始计划与素材记录，后续调查应保持相同统计口径。',relations:[{label:sku?name(D.skus,sku):'关联商品',key:'product|sku|'+(sku||'SKU-042'),kind:'商品对象'},...D.materials.filter(m=>m.p===plan).slice(0,3).map(m=>({label:asset(m.id),key:'ads|material|'+m.id,kind:'素材对象'}))],evidence:rows.slice(0,2).map(x=>({id:x.key,title:asset(x.id)+' · '+money(x.sp),source:'投放日志',detail:'第 '+x.day+' 天 · '+v3MVersionLabel(x.version)+' · '+money(x.gmv)+' 归因成交'})),action:'打开投放分析',target:'roi',plan,material:kind==='material'?id:null,sku};
 }
 if(group==='channel'||type==='source'){
  const source=id||'red',cfg=ChannelData.configs.find(x=>x.id===source),rows=ChannelData.rows.filter(x=>x.source===source&&x.day>=S.start&&x.day<=S.end&&(S.sku==='all'||x.sku===S.sku)),field=source==='red'?'reach':source==='crm'?'sent':'visitors',val=sum(rows,field);
  return {key,group,type:'source',id:source,title:cfg?.name||source,subtitle:cfg?.label||'渠道来源',status:'独立来源口径',metrics:[[source==='red'?'内容曝光':source==='crm'?'触达次数':'访客',N(val)],['记录天数',rows.length+' 条'],['样本商品',new Set(rows.map(x=>x.sku)).size+' 个']],facts:[['来源类型',cfg?.kind||'暂无记录'],['数据区间',rangeName(S.start,S.end)],['记录数量',rows.length+' 条'],['关联商品',S.sku==='all'?'全部商品':name(D.skus,S.sku)]],insight:'各渠道保持自己的数据口径。内容曝光、货架支付和私域触达之间不直接拼接用户或推断订单归因。',relations:[{label:'交易转化',key:'trade|paid',kind:'交易对象'},{label:name(D.skus,'SKU-042'),key:'product|sku|SKU-042',kind:'商品对象'}],evidence:rows.slice(0,3).map(x=>({id:x.key,title:cfg.name+' · 第 '+x.day+' 天',source:cfg.name,detail:field+'：'+N(x[field])})),action:'打开渠道分析',target:'channels',source};
 }
 if(group==='inventory'||type==='inventory'){
  const sku=id||'SKU-118',row=D.inventory.find(x=>x.sku===sku&&x.day===S.end)||D.inventory.find(x=>x.sku===sku),cover=row?ratio(row.units,row.rate):NaN;
  return {key,group,type:'inventory',id:sku,title:name(D.skus,sku),subtitle:'库存履约',status:cover<6?'异常关注':'库存快照',metrics:[['可售库存',row?N(row.units)+' 件':'暂无记录'],['日均销量',row?N(row.rate)+' 件':'暂无记录'],['可售天数',Number.isFinite(cover)?N(cover,1)+' 天':'暂无记录']],facts:[['预计到货',row?v3MDayLabel(row.eta):'暂无记录'],['补货数量',row?N(row.qty)+' 件':'暂无记录'],['观察日期',v3MDayLabel(S.end)],['库存缺口',row?N(Math.max(0,row.eta-S.end-cover),1)+' 天':'暂无记录']],insight:'库存覆盖天数由可售量与近 7 日日均销量计算。到货时间与覆盖天数应放在同一时间轴比较。',relations:[{label:name(D.skus,sku),key:'product|sku|'+sku,kind:'商品对象'},{label:'交易支付',key:'trade|paid',kind:'交易对象'}],evidence:row?[{id:row.key,title:name(D.skus,sku)+' · 库存快照',source:'库存系统',detail:'可售 '+N(row.units)+' 件，日均销量 '+N(row.rate)+' 件，预计第 '+row.eta+' 天到货。'}]:[],action:'打开库存风险',target:'stock',sku};
 }
 if(group==='trade'||type==='trade'){
  const rows=tx(S.start,S.end),paid=sum(rows,'paid'),uv=sum(rows,'uv');
  return {key,group,type:'trade',id:id||'paid',title:({visitors:'访客',carts:'加购',paid:'支付'})[id]||'交易转化',subtitle:'访客 · 加购 · 支付',status:'交易指标',metrics:[['访客',N(uv)],['支付',N(paid)],['支付转化率',uv?N(paid/uv*100,2)+'%':'暂无数据']],facts:[['区间',rangeName(S.start,S.end)],['渠道范围',S.c==='all'?'全部渠道':name(D.chans,S.c)],['商品范围',S.sku==='all'?'全部商品':name(D.skus,S.sku)],['前期变化',pct(change(c.cvr,pre.cvr))]],insight:'支付转化变化需要与访客结构、商品版本、平台活动和服务咨询共同判断。',relations:[{label:name(D.skus,'SKU-042'),key:'product|sku|SKU-042',kind:'商品对象'},{label:'渠道来源',key:'channel|source|tao',kind:'渠道对象'}],evidence:rows.slice(0,3).map(x=>({id:x.key,title:name(D.skus,x.sku)+' · '+name(D.chans,x.c),source:'交易记录',detail:'访客 '+N(x.uv)+'，支付 '+N(x.paid)+'，成交 '+money(x.gmv)})),action:'打开支付转化',target:'cvr'};
 }
 const sku='SKU-209',tickets=D.tickets.filter(t=>t.day>=S.start&&t.day<=S.end),count=sum(tickets,'count');
 return {key,group:'service',type:'service',id:'tickets',title:'用户服务',subtitle:'咨询反馈 · CRM 触达',status:'服务信号',metrics:[['咨询次数',N(count)],['咨询记录',tickets.length+' 天'],['CRM 触达',N(ChannelData.rows.filter(x=>x.source==='crm'&&x.day>=S.start&&x.day<=S.end).reduce((a,x)=>a+x.sent,0))]],facts:[['主要主题',tickets[0]?.kind||'暂无记录'],['关联商品',name(D.skus,sku)],['样本区间',rangeName(S.start,S.end)],['CRM 来源','企微／CRM']],insight:'客服咨询是商品体验信号，CRM 触达是服务记录。二者可以关联商品和日期，但不能直接等同于成交归因。',relations:[{label:name(D.skus,'SKU-209'),key:'product|sku|SKU-209',kind:'商品对象'},{label:'企微 / CRM',key:'channel|source|crm',kind:'渠道对象'}],evidence:tickets.slice(0,3).map(x=>({id:x.key,title:x.kind+' · 第 '+x.day+' 天',source:'客服记录',detail:x.count+' 次咨询'})),action:'打开用户服务',target:'service'};
}
function v3MInspectorContent(info){
 const tab=S.v3InspectorTab||'overview';
 if(tab==='relations'){const rel=V3M_RELATIONS[S.v3SelectedRelation];return (rel?'<article class="v3m-selected-relation"><span>'+rel.status+'</span><b>'+rel.title+'</b><p>'+rel.detail+'</p><small>数据依据：'+rel.source+'</small></article>':'')+'<div class="v3m-inspector-list">'+(info.relations||[]).map(r=>'<button data-action="v3MasterSelectObject" data-val="'+r.key+'"><span>'+r.kind+'</span><b>'+v3Esc(r.label)+'</b>'+v3MIcon('chevron',14)+'</button>').join('')+'</div>';}
 if(tab==='evidence')return '<div class="v3m-evidence-list">'+(info.evidence||[]).map(e=>'<article><div><b>'+v3Esc(e.title)+'</b><small>'+v3Esc(e.source)+' · 原始记录已关联</small></div><p>'+v3Esc(e.detail)+'</p><details><summary>查看原始记录</summary><code>'+v3Esc(e.id)+'</code></details></article>').join('')+'</div>';
 if(tab==='conclusion')return '<div class="v3m-conclusion"><span>AGENT INITIAL JUDGEMENT</span><p>'+v3Esc(info.insight)+'</p><div class="v3m-next-actions"><b>下一步处置建议</b><label><input type="checkbox" data-action="v3MasterTask" data-val="version" '+(S.v3Tasks?.version?'checked':'')+'>核实商品版本与素材承诺</label><label><input type="checkbox" data-action="v3MasterTask" data-val="control" '+(S.v3Tasks?.control?'checked':'')+'>对照正常素材与计划</label><label><input type="checkbox" data-action="v3MasterTask" data-val="supply" '+(S.v3Tasks?.supply?'checked':'')+'>检查库存与履约变化</label></div></div>';
 const facts=(info.facts||[]).map(x=>'<div><span>'+v3Esc(x[0])+'</span><b>'+v3Esc(x[1])+'</b></div>').join('');
 const metrics=(info.metrics||[]).map(x=>'<div><span>'+v3Esc(x[0])+'</span><b>'+v3Esc(x[1])+'</b></div>').join('');
 return '<div class="v3m-product-overview"><div class="v3m-product-mark"><div class="v3m-book-stack"><i></i><i></i><i></i></div><span>'+v3Esc(({product:'商品',ads:'投放',channel:'渠道',inventory:'库存',trade:'交易',service:'服务'})[info.group]||'业务')+'</span></div><div class="v3m-product-copy"><b>'+v3Esc(info.title)+'</b><small>'+v3Esc(info.subtitle)+'</small></div></div><div class="v3m-inspector-metrics">'+metrics+'</div><div class="v3m-inspector-facts">'+facts+'</div><div class="v3m-observation"><b>'+v3MIcon('graph',15)+' Agent 初步判断</b><p>'+v3Esc(info.insight)+'</p></div><div class="v3m-next-actions"><b>下一步处置建议</b><label><input type="checkbox" data-action="v3MasterTask" data-val="version" '+(S.v3Tasks?.version?'checked':'')+'>核实素材与商品版本变化</label><label><input type="checkbox" data-action="v3MasterTask" data-val="control" '+(S.v3Tasks?.control?'checked':'')+'>对照正常计划与素材表现</label><label><input type="checkbox" data-action="v3MasterTask" data-val="supply" '+(S.v3Tasks?.supply?'checked':'')+'>确认库存补货与到货时间</label></div>';
}
function v3MInspector(mobile=false){
 const info=v3MObjectInfo(),tabs=[['overview','概览'],['relations','关联关系（'+(info.relations?.length||0)+'）'],['evidence','证据（'+(info.evidence?.length||0)+'）'],['conclusion','调查结论']];
 return '<aside class="v3m-inspector '+(mobile?'is-mobile-screen':'')+'"><header>'+(mobile?'<button class="v3m-mobile-back" data-action="v3MasterMobileBack">'+v3MIcon('arrow',15)+'关系地图</button>':'')+'<div><h2>'+v3MIcon('product',20)+'对象详情 · '+v3Esc(info.title)+'</h2></div><em>'+v3Esc(info.status)+'</em></header><nav class="v3m-inspector-tabs">'+tabs.map(([id,label])=>'<button data-action="v3MasterInspectorTab" data-val="'+id+'" aria-pressed="'+((S.v3InspectorTab||'overview')===id)+'">'+label+'</button>').join('')+'</nav><div class="v3m-inspector-body">'+v3MInspectorContent(info)+'</div><footer><button class="v3m-investigate" data-action="v3MasterInvestigate">'+v3Esc(info.action||'打开分析')+' '+v3MIcon('arrow',16)+'</button></footer></aside>';
}
function v3MSearchItems(q){
 const s=q.toLowerCase().trim();if(!s)return [];
 const items=[];
 D.skus.forEach(([id,label])=>items.push({label,key:'product|sku|'+id,kind:'商品'}));
 D.plans.forEach(p=>items.push({label:lot(p.id),key:'ads|plan|'+p.id,kind:'计划'}));
 D.materials.forEach(m=>items.push({label:asset(m.id),key:'ads|material|'+m.id,kind:'素材'}));
 ChannelData.configs.forEach(c=>items.push({label:c.name+' · '+c.label,key:'channel|source|'+c.id,kind:'渠道'}));
 return items.filter(x=>(x.label+' '+x.key).toLowerCase().includes(s)).slice(0,7);
}
function v3MFilters(){
 const dims=[['all','全部业务'],...V3_DIMENSIONS.map(d=>[d.id,d.name])],selected=S.v3Dimension||'all';
 return '<section class="v3m-filters"><div class="v3m-filter-dimensions"><b>分析范围：</b>'+dims.map(([id,label])=>'<button data-action="v3SelectDimension" data-val="'+id+'" aria-pressed="'+(selected===id)+'">'+label+'</button>').join('')+'</div><div class="v3m-filter-search"><label>'+v3MIcon('search',16)+'<input id="v3-master-search" type="search" value="'+v3Esc(S.v3Search||'')+'" placeholder="搜索商品 / 计划 / 素材 / 渠道..." autocomplete="off"></label><div id="v3-master-suggestions" class="v3m-suggestions" hidden></div></div><button class="v3m-filter-toggle" data-action="v3MasterToggleFilters" aria-expanded="'+!!S.v3FilterOpen+'">'+v3MIcon('layers',15)+' 筛选</button><button class="v3m-reset" data-action="v3MasterReset">'+v3MIcon('reset',15)+' 重置</button>'+(S.v3FilterOpen?'<div class="v3m-advanced-filters"><label>渠道<select id="channel"><option value="all">全部渠道</option>'+D.chans.map(([id,n])=>'<option value="'+id+'" '+(S.c===id?'selected':'')+'>'+n+'</option>').join('')+'</select></label><label>商品<select id="sku"><option value="all">全部商品</option>'+D.skus.map(([id,n])=>'<option value="'+id+'" '+(S.sku===id?'selected':'')+'>'+n+'</option>').join('')+'</select></label></div>':'')+'</section>';
}
function v3MTimeline(){
 const selected=S.start+':'+S.end,approved=v3MHasApprovedReview();
 const daily=Array.from({length:42},(_,i)=>metrics(i+1,i+1));
 const line=Array.from({length:42},(_,i)=>({d:i+1,v:daily[i].roi})).filter(x=>Number.isFinite(x.v));
 const lo=Math.min(...line.map(x=>x.v)),hi=Math.max(...line.map(x=>x.v)),span=Math.max(.001,hi-lo);
 const pts=line.map(x=>[16+(x.d-1)*1168/41,53-(x.v-lo)/span*13]);
 const poly=pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' ');
 const phases=[{id:'1:28',a:1,z:28,title:'第 1—28 天',label:'基准期',desc:'ROI 稳定 · 转化平稳',kind:'base'},{id:'29:35',a:29,z:35,title:'第 29—35 天',label:'异常期',desc:'ROI 下滑 '+pct(change(metrics(29,35).roi,metrics(22,28).roi),0)+' · 转化下滑',kind:'alert'},{id:'36:42',a:36,z:42,title:'第 36—42 天',label:'处置观察期',desc:approved?'观察处置后变化':'待人工签批解锁',kind:'watch'}];
 return '<section class="v3m-timeline"><header><div><h2>42 天经营时间轴</h2><small>关键事件与异常窗口</small></div><button class="v3m-watch-link" data-action="wbNavigate" data-val="watch">查看经营回看 '+v3MIcon('arrow',15)+'</button></header><div class="v3m-time-track"><svg viewBox="0 0 1200 72" preserveAspectRatio="none" aria-hidden="true"><rect x="16" y="5" width="780" height="58" rx="12" fill="#e9efdf" opacity=".7"/><rect x="796" y="5" width="195" height="58" rx="12" fill="#fae8d0" opacity=".85"/><rect x="991" y="5" width="193" height="58" rx="12" fill="#e9efdf" opacity=".7"/><path d="M16 53H1184" stroke="#527d58" stroke-width="2"/><path d="'+poly+'" stroke="#527d58" stroke-width="1.4" fill="none" opacity=".7"/><path d="M796 9V63M991 9V63" stroke="#d18b38" stroke-width="1" stroke-dasharray="3 4"/><circle cx="16" cy="53" r="5" fill="#527d58"/><circle cx="796" cy="53" r="5" fill="#e38f34"/><circle cx="991" cy="53" r="5" fill="#e38f34"/><circle cx="1184" cy="53" r="5" fill="#527d58"/><path d="M156 48v10M505 48v10M890 48v10M1080 48v10" stroke="#527d58" stroke-width="1"/></svg><div class="v3m-phase-labels">'+phases.map(p=>'<button class="v3m-phase '+(p.kind==='alert'?'is-alert':'')+(p.kind==='watch'?' is-watch':'')+'" data-action="v3MasterRange" data-val="'+p.id+'" '+(p.kind==='watch'&&!approved?'disabled':'')+' aria-pressed="'+(selected===p.id)+'"><span><i></i><b>'+p.title+'</b><strong>'+p.label+'</strong></span><small>'+p.desc+'</small></button>').join('')+'</div></div></section>';
}
function v3MHome(){
 S.v3SelectedObject||='product|sku|SKU-042';
 const mobile=innerWidth<=760,pane=S.v3MobilePane||'graph';
 const workspace=mobile?(pane==='inspector'?v3MInspector(true):v3MGraphCard()):v3MDimensions()+v3MGraphCard()+v3MInspector();
 return '<section class="command-center v3m-command"><div class="v3m-home-head">'+v3MHeader()+'</div>'+v3MKpis()+v3MFilters()+'<section class="v3m-workspace '+(mobile?'is-mobile-workspace':'')+'">'+workspace+'</section>'+(mobile?'':v3MTimeline())+'</section>';
}
function v3MProductView(){
 const c=metrics(S.start,S.end),rows=D.skus.map(([sku,label])=>{
  const a=ads(S.start,S.end).filter(x=>x.sku===sku),t=tx(S.start,S.end).filter(x=>x.sku===sku),sp=sum(a,'sp'),gmv=sum(t,'gmv'),paid=sum(t,'paid'),uv=sum(t,'uv'),ver=D.versions.filter(x=>x.sku===sku&&x.day<=S.end).sort((x,y)=>x.day-y.day).at(-1);
  return {sku,label,sp,gmv,roi:ratio(sum(a,'gmv'),sp),paid,cvr:ratio(paid,uv),ver:ver?.version||'未记录'};
 });
 const roiMax=Math.max(1,...rows.map(r=>Number.isFinite(r.roi)?r.roi:0));
 const table='<div class="v3m-product-table-wrap"><table class="v3m-product-table"><thead><tr><th>商品</th><th>商品版本</th><th>投放花费</th><th>成交额</th><th>ROI</th><th>支付订单</th><th>支付转化率</th></tr></thead><tbody>'+rows.map(r=>'<tr class="'+(S.sku===r.sku?'is-selected':'')+'"><td><button data-action="v3MasterProductSelect" data-val="'+r.sku+'"><b>'+v3Esc(r.label)+'</b></button></td><td>'+v3Esc(v3MVersionLabel(r.ver))+'</td><td>'+money(r.sp)+'</td><td>'+money(r.gmv)+'</td><td><div class="v32-roi-cell"><b>'+N(r.roi,2)+'</b><span aria-hidden="true"><i style="width:'+Math.max(0,Math.min(100,(Number.isFinite(r.roi)?r.roi:0)/roiMax*100))+'%"></i></span></div></td><td>'+N(r.paid)+'</td><td>'+N(r.cvr*100,2)+'%</td></tr>').join('')+'</tbody></table></div>';
 const versions=[...new Set(D.versions.map(v=>v.sku))].map(sku=>'<div class="v32-version-group"><header><b>'+v3Esc(name(D.skus,sku))+'</b></header><div class="v32-version-sequence">'+D.versions.filter(v=>v.sku===sku).sort((a,b)=>a.day-b.day).map(v=>'<article><span>'+v3MDayLabel(v.day)+'</span><b>'+v3Esc(v3MVersionLabel(v.version))+'</b><small>'+v3Esc(v.benefit)+'</small></article>').join('')+'</div></div>').join('');
 return '<div class="crumbs">'+b('返回经营指挥台','home','','plain')+' <span>/</span> 商品分析</div>'+compactTitle('商品分析','<div class="filters">'+params()+'</div>','<span class="cc-title-sub">PRODUCT PORTFOLIO · SKU & BENEFIT VERSION</span>')+'<section class="v3m-product-page"><div class="v3m-product-kpis"><article><span>商品数</span><b>'+D.skus.length+'</b></article><article><span>商品版本记录</span><b>'+D.versions.length+'</b></article><article><span>当前支付订单</span><b>'+N(c.paid)+'</b></article><article><span>当前成交额</span><b>'+money(c.gmv)+'</b></article></div><section class="v3m-product-table-card"><header><h2>商品经营表现</h2><small>'+rangeName(S.start,S.end)+'</small></header>'+table+'</section><section class="v3m-version-card"><header><h2>商品权益版本记录</h2><small>按商品留存权益变化</small></header><div>'+versions+'</div></section></section>';
}
function v32ServiceTrend(values,days,color){
 const w=400,h=132,l=30,r=390,t=15,b=108,max=Math.max(1,...values),ceil=Math.max(2,Math.ceil(max/2)*2);
 const x=i=>l+(r-l)*i/Math.max(1,values.length-1),y=v=>b-(b-t)*v/ceil;
 const path=values.map((v,i)=>(i?'L':'M')+x(i).toFixed(1)+' '+y(v).toFixed(1)).join(' ');
 const grid=[0,ceil/2,ceil].map(v=>'<line x1="'+l+'" x2="'+r+'" y1="'+y(v)+'" y2="'+y(v)+'" stroke="#e3dfd1"/><text x="'+(l-6)+'" y="'+(y(v)+3)+'" text-anchor="end">'+N(v)+'</text>').join('');
 const ticks=days.map((d,i)=>i===0||i===days.length-1||i===Math.floor(days.length/2)?'<text x="'+x(i)+'" y="125" text-anchor="middle">'+d+'日</text>':'').join('');
 const pts=values.map((v,i)=>values.length<=10?'<circle cx="'+x(i)+'" cy="'+y(v)+'" r="2.5" fill="'+color+'"><title>'+v3MDayLabel(days[i])+' · '+N(v)+'</title></circle>':'').join('');
 return '<svg class="v32-service-chart" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="每日咨询记录变化">'+grid+'<path d="'+path+' L'+x(values.length-1)+' '+b+' L'+l+' '+b+' Z" fill="'+color+'" opacity=".10"/><path d="'+path+'" fill="none" stroke="'+color+'" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>'+pts+ticks+'</svg>';
}
function v3MServiceView(){
 const a=S.start,z=S.end,skuFilter=S.sku||'all',period=rangeName(a,z),[pa,pz]=bounds();
 const tickets=D.tickets.filter(t=>t.day>=a&&t.day<=z&&(skuFilter==='all'||t.sku===skuFilter));
 const priorTickets=D.tickets.filter(t=>t.day>=pa&&t.day<=pz&&(skuFilter==='all'||t.sku===skuFilter));
 const crm=ChannelData.rows.filter(r=>r.source==='crm'&&r.day>=a&&r.day<=z&&(skuFilter==='all'||r.sku===skuFilter)&&(S.c==='all'||S.c==='crm'));
 const ticketCount=sum(tickets,'count'),priorCount=sum(priorTickets,'count'),crmSent=sum(crm,'sent'),crmClicks=sum(crm,'clicks'),crmService=sum(crm,'service');
 const days=Array.from({length:z-a+1},(_,i)=>a+i);
 const ticketSeries=days.map(day=>sum(tickets.filter(x=>x.day===day),'count'));
 const crmSeries=days.map(day=>sum(crm.filter(x=>x.day===day),'service'));
 const delta=priorCount?change(ticketCount,priorCount):null;
 const ticketRows=tickets.slice().sort((x,y)=>y.day-x.day).slice(0,8).map(x=>'<tr><td>'+v3MDayLabel(x.day)+'</td><td>'+v3Esc(name(D.skus,x.sku))+'</td><td>'+v3Esc(x.kind)+'</td><td><b>'+N(x.count)+'</b></td><td><details><summary>查看记录</summary><code>'+v3Esc(x.key)+'</code></details></td></tr>').join('');
 const crmRows=crm.slice().sort((x,y)=>y.day-x.day).slice(0,8).map(x=>'<tr><td>'+v3MDayLabel(x.day)+'</td><td>'+v3Esc(name(D.skus,x.sku))+'</td><td>'+N(x.sent)+'</td><td>'+N(x.clicks)+'</td><td>'+N(x.service)+'</td><td>'+N(x.paid)+'</td></tr>').join('');
 const versions=D.versions.filter(v=>v.sku==='SKU-209'&&v.day<=z).sort((x,y)=>x.day-y.day);
 const currentVersion=versions.at(-1),changedVersions=versions.filter(v=>v.day>1&&v.day>=a&&v.day<=z);
 const changeNote=changedVersions.length?'区间内发生商品权益版本 '+changedVersions.map(v=>v3MVersionLabel(v.version)+'（'+v3MDayLabel(v.day)+'）').join('、')+' 变更。':'当前权益'+v3MVersionLabel(currentVersion?.version)+'；本区间无版本变更。';
 const insight=skuFilter==='SKU-209'||skuFilter==='all'?'听力精练套装的音频获取咨询在第 29 天起明显集中；应结合商品权益版本、兑换入口与客服原始记录核对。客服咨询和 CRM 触达分别统计，不做用户级拼接。':'当前商品筛选下暂无可对应的客服咨询记录。';
 return '<div class="crumbs">'+b('返回经营指挥台','home','','plain')+' <span>/</span> 用户服务</div>'+
 compactTitle('用户服务','<div class="filters">'+params()+'</div>','<span class="cc-title-sub">CUSTOMER SERVICE · CRM SIGNALS</span>')+
 '<section class="v3m-service-page">'+
 '<div class="v3m-service-kpis">'+
 '<article><span>客服咨询量</span><b>'+N(ticketCount)+'</b><small class="'+(delta!==null&&delta>0?'is-up':delta!==null&&delta<0?'is-down':'')+'">'+(delta===null?'无可比前期':(delta>0?'↑ ':'↓ ')+pct(delta)+' 较前期')+'</small></article>'+
 '<article><span>客服记录</span><b>'+N(tickets.length)+'</b><small>原始咨询记录</small></article>'+
 '<article><span>CRM 触达</span><b>'+N(crmSent)+'</b><small>企微 / CRM 独立口径</small></article>'+
 '<article><span>CRM 服务咨询</span><b>'+N(crmService)+'</b><small>活动与服务触点</small></article>'+
 '</div>'+
 '<div class="v3m-service-grid">'+
 '<section class="v3m-service-panel"><header><div><h2>客服咨询趋势</h2><small>'+period+' · 客服记录</small></div><b>'+N(ticketCount)+' 次</b></header><div class="v3m-service-trend"><div><strong>'+N(ticketCount)+'</strong><small>区间咨询量</small></div>'+v32ServiceTrend(ticketSeries,days,'#c48636')+'</div><div class="v3m-service-foot">'+(changeNote||'客服记录按日期与商品归集')+'</div></section>'+
 '<section class="v3m-service-panel"><header><div><h2>企微 / CRM 服务触点</h2><small>'+period+' · 企微／CRM 数据</small></div><b>'+N(crmService)+' 次</b></header><div class="v3m-service-trend"><div><strong>'+N(crmClicks)+'</strong><small>活动点击</small></div>'+v32ServiceTrend(crmSeries,days,'#648b68')+'</div><div class="v3m-service-foot">触达、点击、咨询、活动内首购分别统计；不与客服记录拼接用户</div></section>'+
 '<section class="v3m-service-panel"><header><div><h2>客服原始记录</h2><small>'+tickets.length+' 条记录</small></div><span>来源：客服记录</span></header><div class="v3m-service-table-wrap"><table class="v3m-service-table"><thead><tr><th>日期</th><th>商品</th><th>咨询类型</th><th>数量</th><th>原始记录</th></tr></thead><tbody>'+(ticketRows||'<tr><td colspan="5">当前区间暂无记录</td></tr>')+'</tbody></table></div></section>'+
 '<section class="v3m-service-panel"><header><div><h2>企微 / CRM 触达记录</h2><small>'+crm.length+' 条记录</small></div><span>来源：CRM</span></header><div class="v3m-service-table-wrap"><table class="v3m-service-table"><thead><tr><th>日期</th><th>商品</th><th>触达</th><th>点击</th><th>咨询</th><th>首购</th></tr></thead><tbody>'+(crmRows||'<tr><td colspan="6">当前筛选没有 CRM 记录</td></tr>')+'</tbody></table></div><div class="v3m-service-foot">'+insight+'</div></section>'+
 '</div></section>';
}
function serviceView(){return v3MServiceView();}

function v3MStartInvestigation(){
 const info=v3MObjectInfo();
 if(info.target==='channels'){v3MasterBaseAct('ccOpenChannelSource',info.source||'all');S.v3NavRoute='channels';return;}
 if(info.target==='service'){S.v3NavRoute='service';S.view='service';S.jump='top';draw();return;}
 if(info.target==='stock'){v3MasterBaseAct('gelDrill','stock');S.sku=info.sku||info.id;draw();return;}
 if(info.target==='cvr'){v3MasterBaseAct('gelDrill','cvr');return;}
 if(info.target==='roi'){v3MasterBaseAct('gelDrill','roi');S.plan=info.plan||'P01';S.material=info.material||D.materials.find(x=>x.p===S.plan)?.id||'M01';S.targetPlan=S.plan;S.only=S.material;draw();return;}
 const sku=info.sku||info.id||'SKU-042',plan=info.plan||D.plans.find(x=>x.sku===sku)?.id||'P01',mat=info.material||D.materials.find(x=>x.p===plan)?.id||'M01';
 v3MasterBaseAct('gelDrill','roi');S.plan=plan;S.material=mat;S.targetPlan=plan;S.only=mat;S.v3NavRoute='agent';v3MasterBaseAct('start');
}
const v3MasterBaseAct=act;
act=function(k,v=''){
 if(k==='home'||k==='ccOpenHome')S.v3NavRoute='home';
 if(k==='v3SelectDimension'){S.v3Dimension=v||'all';S.v3GraphScope=S.v3Dimension==='all'?'all':'dimension';S.v3GraphMode='network';if(innerWidth<=760){S.v3InspectorMode='dimension';S.v3MobilePane='inspector';}draw();return;}
 if(k==='v3MasterOpenDimension'){if(v==='channel'){S.v3NavRoute='channels';v3MasterBaseAct('ccOpenChannelSource','all');return;}const routes={ads:'roi',product:'product',trade:'cvr',inventory:'stock',service:'service'};if(routes[v])wbRouteHandler(routes[v]);return;}
 if(k==='v3MasterSelectObject'){S.v3SelectedObject=v;S.v3SelectedRelation=null;S.v3InspectorMode='object';const p=String(v).split('|');S.v3Dimension=p[0]==='product'?'product':p[0]==='ads'?'ads':p[0];S.v3GraphScope=S.v3Dimension==='all'?'all':'dimension';S.v3InspectorTab='overview';if(innerWidth<=760)S.v3MobilePane='inspector';draw();return;}
 if(k==='v3MasterSelectRelation'){S.v3SelectedRelation=v;S.v3InspectorTab='relations';draw();return;}
 if(k==='v3MasterInspectorTab'){S.v3InspectorTab=v;draw();return;}
 if(k==='v3MasterMobileBack'){S.v3MobilePane='graph';draw();return;}
 if(k==='v3MasterRangeMenu'){S.v3RangeOpen=!S.v3RangeOpen;draw();return;}
 if(k==='v3MasterRange'){const [a,z]=v.split(':').map(Number);if(!a||!z||z>35&&!v3MHasApprovedReview())return;if(z>35){S.v3RangeOpen=false;wbRouteHandler('watch');return;}S.start=a;S.end=z;S.v3RangeOpen=false;S.v3Dimension='all';S.v3GraphScope='all';S.v3InspectorTab='overview';S.v3MobilePane='graph';S.v3SelectedObject='product|sku|SKU-042';clearRun();draw();return;}
 if(k==='v3MasterToggleFilters'){S.v3FilterOpen=!S.v3FilterOpen;draw();return;}
 if(k==='v3MasterReset'){S.start=29;S.end=35;S.c='all';S.sku='all';S.plan=null;S.material=null;S.v3Dimension='all';S.v3GraphScope='all';S.v3InspectorTab='overview';S.v3MobilePane='graph';S.v3SelectedObject='product|sku|SKU-042';S.v3Search='';S.v3FilterOpen=false;S.v3RangeOpen=false;S.v3Tasks={};clearRun();draw();return;}
 if(k==='v3MasterTask'){S.v3Tasks||={};S.v3Tasks[v]=!S.v3Tasks[v];draw();return;}
 if(k==='ccOpenCase'){v3MasterBaseAct(k,v);S.v3NavRoute=({agent:'agent',review:'review',result:'review',channels:'channels',roi:'roi'}[S.view]||'cases');draw();return;}
 if(k==='v3MasterInvestigate'){v3MStartInvestigation();return;}
 if(k==='v3MasterProductSelect'){S.sku=v;S.v3SelectedObject='product|sku|'+v;S.v3NavRoute='product';draw();return;}
 if(k==='v3MasterZoom'){S.v3Zoom=Math.max(85,Math.min(125,(S.v3Zoom||100)+(v==='+'?5:-5)));draw();return;}
 if(k==='v3MasterGraphMode'){S.v3GraphMode=v;draw();return;}
 if(k==='v3MasterGraphScope'){S.v3GraphScope=v==='dimension'?'dimension':'all';draw();return;}
 if(k==='invMemberReview'||k==='review'){v3MasterBaseAct(k,v);if(S.view==='review')S.v3NavRoute='review';draw();return;}
 if(k==='invMemberDecision'||k==='decide'){v3MasterBaseAct(k,v);if(S.view==='result'||S.view==='review')S.v3NavRoute='review';draw();return;}
 if(k==='invMemberReturn'||k==='invMemberSupplement'||k==='returnAgent'){v3MasterBaseAct(k,v);if(S.view==='agent')S.v3NavRoute='agent';draw();return;}
 if(k==='recordWatch'||k==='crossWatch'||k==='watch'){v3MasterBaseAct(k,v);if(S.view==='watch'||S.view==='channels')S.v3NavRoute='watch';draw();return;}
 return v3MasterBaseAct(k,v);
};
const v3MasterBaseRoute=wbRouteHandler;
wbRouteHandler=function(v){
 if(v==='home'){S.v3NavRoute='home';v3MasterBaseAct('home');return true;}
 if(v==='product'){S.v3NavRoute='product';S.view='product';S.jump='top';draw();return true;}
 if(v==='agent'){if(!invModel()){S.v3NavRoute='cases';S.view='cases';S.ccCaseFilter='all';}else{S.v3NavRoute='agent';S.view='agent';}S.jump='top';draw();return true;}
 if(v==='evidence'){if(!invModel()){S.v3NavRoute='cases';S.view='cases';S.ccCaseFilter='all';}else{S.v3NavRoute='evidence';S.view='agent';S.invMobileDeskTab='ledger';}S.jump='top';draw();return true;}
 if(v==='review'){const member=typeof invIsMember==='function'&&invIsMember(),m=member?invMemberState():null;if(member&&m?.decision==='more'){S.v3NavRoute='agent';S.view='agent';}else if(member&&(m?.approved||m?.decision==='rejected')){S.v3NavRoute='review';S.view='result';}else if(member){S.v3NavRoute='review';S.view='review';S.review=true;}else{S.v3NavRoute='review';if(!invModel()||S.progress<3){S.view='cases';S.ccCaseFilter='review';}else S.view='review';}S.jump='top';draw();return true;}
 if(v==='service'){S.v3NavRoute='service';S.view='service';S.jump='top';draw();return true;}
 if(v==='roi'){S.v3NavRoute='roi';v3MasterBaseAct('gelDrill','roi');return true;}
 if(v==='stock'){S.v3NavRoute='stock';v3MasterBaseAct('gelDrill','stock');return true;}
 if(v==='cvr'){S.v3NavRoute='cvr';v3MasterBaseAct('gelDrill','cvr');return true;}
 if(v==='channels'){S.v3NavRoute='channels';v3MasterBaseAct('ccOpenChannelSource','all');return true;}
 if(v==='cases'){S.v3NavRoute='cases';S.ccCaseFilter='all';S.ccCaseSearch='';S.ccSelectedCase=null;return v3MasterBaseRoute?!!v3MasterBaseRoute(v):false;}
 if(v==='history'){S.v3NavRoute='history';S.view='history';S.jump='top';draw();return true;}
 if(v==='watch'){S.v3NavRoute='watch';return typeof invRoute==='function'?!!invRoute(v):v3MasterBaseRoute?!!v3MasterBaseRoute(v):false;}
 return v3MasterBaseRoute?v3MasterBaseRoute(v):false;
};
ccHome=v3MHome;
function productView(){return v3MProductView();}
document.addEventListener('input',e=>{
 if(e.target.id!=='v3-master-search')return;
 S.v3Search=e.target.value;
 const box=document.getElementById('v3-master-suggestions');if(!box)return;
 const items=v3MSearchItems(S.v3Search);
 box.hidden=!items.length;
 box.innerHTML=items.map(x=>'<button data-action="v3MasterSelectObject" data-val="'+x.key+'"><span>'+v3Esc(x.kind)+'</span><b>'+v3Esc(x.label)+'</b>'+v3MIcon('chevron',13)+'</button>').join('');
});
document.addEventListener('click',e=>{
 if(e.target.closest('#v3-master-search,.v3m-suggestions'))return;
 const box=document.getElementById('v3-master-suggestions');if(box)box.hidden=true;
});
document.addEventListener('change',e=>{
 if(!['channel','sku'].includes(e.target.id)||S.view!=='home')return;
 S[e.target.id==='channel'?'c':'sku']=e.target.value;clearRun();S.plan=null;S.material=null;draw();
});
document.addEventListener('keydown',e=>{
 const node=e.target.closest?.('.v3m-node[role="button"],.v3m-mobile-dimension');
 if(node&&['Enter',' '].includes(e.key)){e.preventDefault();act(node.dataset.action,node.dataset.val);}
});
const V3M_NAV_ICONS={home:'graph',cases:'layers',agent:'graph',evidence:'book',review:'book',roi:'ads',product:'product',channels:'channel',cvr:'trade',stock:'inventory',service:'service',watch:'graph',history:'book'};
document.querySelectorAll('.wb-global button[data-wb-route]').forEach(btn=>{const key=btn.dataset.wbRoute,slot=btn.querySelector('i');if(slot)slot.innerHTML=v3MIcon(V3M_NAV_ICONS[key]||'graph',16);});
document.body.dataset.designSystem='v3-reference-master';
if(S.view==='home')draw();
