'use strict';
/* V3: shared visual grammar + six-dimension business relationship map. */
const V3_DIMENSIONS=[
 {id:'ads',no:'01',name:'投放链路',sub:'计划 / 素材'},
 {id:'product',no:'02',name:'商品体系',sub:'SKU / 权益版本'},
 {id:'channel',no:'03',name:'渠道来源',sub:'内容 / 货架 / 私域'},
 {id:'trade',no:'04',name:'交易转化',sub:'访客 / 支付'},
 {id:'inventory',no:'05',name:'库存履约',sub:'可售 / 到货'},
 {id:'service',no:'06',name:'用户服务',sub:'咨询 / 触达'}
];
const v3Esc=value=>html(String(value==null?'':value));
function v3ChannelTotals(){
 const out={};
 X.configs.forEach(cfg=>{
  const key=xFirst[cfg.id];
  const values=D.skus.map(([sku])=>xStats(cfg.id,sku,S.start,S.end,S.end)).map(row=>xMetric(row,key)).filter(Number.isFinite);
  out[cfg.id]=values.length?values.reduce((a,b)=>a+b,0):null;
 });
 return out;
}
function v3DimensionData(id){
 const cur=metrics(S.start,S.end),pre=metrics(...bounds()),delta=change(cur.roi,pre.roi);
 if(id==='ads'){
  const plans=financialRows('delta'),top=plans[0],active=ads(S.start,S.end);
  return {name:'投放链路',sub:'计划、素材与广告归因',state:'异常关注',alert:true,metric:N(cur.roi,2)+' ROI',metrics:[['投放花费',money(cur.sp)],['归因成交额',money(cur.gmv)]],facts:[['投放计划',D.plans.length+' 个'],['关联素材',D.materials.length+' 条'],['花费变化',pct(change(cur.sp,pre.sp))],['ROI 变化',pct(delta)]],chips:[{label:'主要增投组',action:'plan:P01'},{label:'进阶音频口播',action:'material:M01'}],insight:'花费增幅 '+pct(change(cur.sp,pre.sp))+'，ROI '+pct(delta)+'。计划增量已经定位，素材与商品版本仍需交叉核验。',action:'打开投放分析',count:'12 / 36',top:top?.id||'P01'};
 }
 if(id==='product'){
  const versions=D.versions.filter(v=>v.day>=S.start&&v.day<=S.end);
  return {name:'商品体系',sub:'SKU、商品详情与权益版本',state:'版本变更',alert:true,metric:D.skus.length+' 个 SKU',metrics:[['版本记录',D.versions.length+' 条'],['当前变更',versions.length+' 条']],facts:[['商品范围',D.skus.length+' 个 SKU'],['版本记录',D.versions.length+' 条'],['异常期变更',versions.length+' 条'],['重点商品','英语同步训练套装 / 听力精练套装']],chips:[{label:'英语同步训练套装 · 第二版权益',action:'sku:SKU-042'},{label:'听力精练套装 · 第二版权益',action:'sku:SKU-209'}],insight:'英语同步训练套装的商品权益由「进阶音频 + 基础练习」调整为「基础练习」；听力精练套装保留音频权益，但新版详情页首屏缺少领取说明。',action:'查看商品关联分析',count:'6 / 4'};
 }
 if(id==='channel'){
  const totals=v3ChannelTotals();
  return {name:'渠道来源',sub:'内容平台、交易平台与私域 CRM',state:'四源对照',alert:false,metric:'4 个数据来源',metrics:[['小红书曝光',N(totals.red)],['淘宝支付',N(totals.tao)]],facts:[['小红书',N(totals.red)+' 次曝光'],['淘宝',N(totals.tao)+' 笔支付'],['京东',N(totals.jd)+' 笔支付'],['企微／CRM',N(totals.crm)+' 次活动内首购']],chips:[{label:'小红书',action:'source:red'},{label:'淘宝',action:'source:tao'}],insight:'四个来源分别保留自身指标和统计口径。内容曝光、货架支付与私域触达之间只建立可核验关联，不直接推断订单归因。',action:'打开多源渠道',count:'4 来源'};
 }
 if(id==='trade'){
  return {name:'交易转化',sub:'访客、加购与支付表现',state:'转化异常',alert:true,metric:N(cur.cvr*100,2)+'% 转化率',metrics:[['访客',N(cur.uv)],['支付',N(cur.paid)]],facts:[['访客变化',pct(change(cur.uv,metrics(...bounds()).uv))],['支付变化',pct(change(cur.paid,metrics(...bounds()).paid))],['支付转化率',N(cur.cvr*100,2)+'%'],['转化变化',pct(change(cur.cvr,pre.cvr))]],chips:[{label:'访客趋势',action:'trade:visitors'},{label:'支付漏斗',action:'trade:cvr'}],insight:'当前支付转化率较前一等长区间变化 '+pct(change(cur.cvr,pre.cvr))+'。需结合商品详情版本、平台活动和咨询记录继续判断。',action:'打开支付转化',count:'42 天'};
 }
 if(id==='inventory'){
  const rows=D.inventory.filter(r=>r.day===S.end&&(S.sku==='all'||r.sku===S.sku)).map(r=>({...r,cover:ratio(r.units,r.rate)})).sort((a,b)=>a.cover-b.cover),low=rows[0];
  return {name:'库存履约',sub:'可售库存、日销与预计到货',state:'库存风险',alert:!!low&&low.cover<6,metric:low?N(low.cover,1)+' 天可售':'暂无数据',metrics:[['库存 SKU',rows.length+' 个'],['最短覆盖',low?N(low.cover,1)+' 天':'暂无记录']],facts:[['风险商品',low?name(D.skus,low.sku):'暂无记录'],['当前可售',low?N(low.units)+' 件':'暂无记录'],['预计到货',low?'第 '+low.eta+' 天':'暂无记录'],['覆盖缺口',low?N(Math.max(0,low.eta-S.end-low.cover),1)+' 天':'暂无记录']],chips:[{label:'词汇闯关卡 · 3.2 天',action:'inventory:SKU-118'},{label:'库存明细',action:'inventory:all'}],insight:low?'当前最低库存覆盖为 '+N(low.cover,1)+' 天，预计第 '+low.eta+' 天到货。按日均销量计算，存在到货前覆盖缺口。':'当前筛选范围没有库存样本。',action:'打开库存风险',count:'6 SKU'};
 }
 const tickets=D.tickets.filter(t=>t.day>=S.start&&t.day<=S.end&&(S.sku==='all'||t.sku===S.sku)),ticketCount=tickets.reduce((a,t)=>a+t.count,0),crm=v3ChannelTotals().crm;
 return {name:'用户服务',sub:'咨询反馈、企微触达与会员激活',state:'服务信号',alert:ticketCount>0,metric:N(ticketCount)+' 次咨询',metrics:[['咨询记录',tickets.length+' 条'],['CRM 活动内首购',N(crm)]],facts:[['咨询主题',tickets[0]?.kind||'暂无记录'],['咨询数量',N(ticketCount)+' 次'],['服务样本',tickets.length+' 天'],['会员样本',typeof INV_MEMBER_RECORDS!=='undefined'?INV_MEMBER_RECORDS.length+' 条':'25 条']],chips:[{label:'音频领取咨询',action:'service:tickets'},{label:'企微／CRM',action:'source:crm'}],insight:'咨询记录集中在商品使用与权益领取问题。CRM 触达、服务咨询和平台支付分开记录，不能将触达直接视为成交来源。',action:'打开用户服务线索',count:'CRM'};
}
function v3AllData(){
 const cur=metrics(S.start,S.end),pre=metrics(...bounds()),rows=ccCaseSummaries();
 return {name:'经营全景',sub:'六大业务维度与跨域关联',state:'全局视图',alert:true,metric:N(cur.roi,2)+' ROI',metrics:[['投放花费',money(cur.sp)],['归因成交额',money(cur.gmv)]],facts:[['业务维度','6 个'],['经营样本','42 天'],['异常区间','D29—D35'],['待处理案件',rows.filter(r=>['candidate','investigating','review','more'].includes(r.status)).length+' 条']],chips:[{label:'ROI 异常',action:'dimension:ads'},{label:'跨源关系',action:'dimension:channel'}],insight:'经营异常横跨投放、商品、渠道、交易、库存和用户服务。当前关系图展示数据连接与待核验线索，最终原因以案件内证据链为准。',action:'查看调查中心',count:'06 维度'};
}
function v3LeftRail(){
 return '<aside class="cc-v3-dim-rail"><div class="cc-v3-rail-head"><span>BUSINESS DIMENSIONS</span><span>06</span></div>'+V3_DIMENSIONS.map(d=>{
  const data=v3DimensionData(d.id);
  return '<button class="cc-v3-dim-button" data-action="v3SelectDimension" data-val="'+d.id+'" aria-pressed="'+((S.v3Dimension||'ads')===d.id)+'"><span class="cc-v3-dim-no">'+d.no+'</span><span class="cc-v3-dim-copy"><strong>'+d.name+'</strong><small>'+d.sub+'</small></span><span class="cc-v3-dim-count">'+data.count+'</span></button>';
 }).join('')+'</aside>';
}
function v3GraphNode(d,selected){
 const x=d.x,y=d.y,w=252,h=108,info=v3DimensionData(d.id),kind=info.alert?'is-alert':'';
 const chips=info.chips.slice(0,2).map((chip,i)=>{
  const cx=x+12+i*124,cy=y+76;
  return '<g class="cc-v3-chip" role="button" tabindex="0" data-action="v3OpenObject" data-val="'+v3Esc(chip.action)+'" aria-label="'+v3Esc(chip.label)+'"><rect x="'+cx+'" y="'+cy+'" width="112" height="24" rx="4"/><text x="'+(cx+8)+'" y="'+(cy+15)+'">'+v3Esc(chip.label)+'</text></g>';
 }).join('');
 return '<g class="cc-v3-dim-node '+kind+(selected===d.id?' is-selected':'')+(selected!=='all'&&selected!==d.id?' is-muted':'')+'" role="button" tabindex="0" data-action="v3SelectDimension" data-val="'+d.id+'" aria-label="'+info.name+' · '+info.metric+'"><rect class="cc-v3-node-bg" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="8"/><circle class="cc-v3-node-dot" cx="'+(x+14)+'" cy="'+(y+17)+'" r="3.5"/><text class="cc-v3-node-index" x="'+(x+25)+'" y="'+(y+18)+'">'+d.no+' / BUSINESS DIMENSION</text><text class="cc-v3-node-title" x="'+(x+13)+'" y="'+(y+43)+'">'+info.name+'</text><text class="cc-v3-node-metric" x="'+(x+13)+'" y="'+(y+64)+'">'+v3Esc(info.metric)+'</text>'+chips+'</g>';
}
function v3Graph(){
 const selected=S.v3Dimension||'ads',mode=S.v3GraphMode||'all';
 const dims=[{id:'ads',no:'01',x:22,y:8},{id:'product',no:'02',x:324,y:8},{id:'channel',no:'03',x:626,y:8},{id:'inventory',no:'05',x:22,y:236},{id:'trade',no:'04',x:324,y:236},{id:'service',no:'06',x:626,y:236}];
 const links=[
  '<path class="cc-v3-edge" d="M148 116 C188 145 245 157 324 168"/>',
  '<path class="cc-v3-edge" d="M450 116 C450 121 450 126 450 126"/>',
  '<path class="cc-v3-edge" d="M752 116 C712 145 655 157 576 168"/>',
  '<path class="cc-v3-edge" d="M148 236 C188 216 245 209 324 202"/>',
  '<path class="cc-v3-edge" d="M450 236 C450 235 450 234 450 234"/>',
  '<path class="cc-v3-edge" d="M752 236 C712 216 655 209 576 202"/>'
 ].join('');
 const cross=mode==='all'?[
  '<path class="cc-v3-edge is-cross" d="M274 48 C293 0 305 0 324 48"/><text class="cc-v3-edge-label" x="299" y="16">计划归因</text>',
  '<path class="cc-v3-edge is-cross" d="M148 116 C-8 150 -8 202 148 236"/><text class="cc-v3-edge-label" x="29" y="188">库存供给</text>',
  '<path class="cc-v3-edge is-cross" d="M626 48 C607 0 595 0 576 48"/><text class="cc-v3-edge-label" x="601" y="16">来源协同</text>',
  '<path class="cc-v3-edge is-cross" d="M778 116 C900 150 900 202 778 236"/><text class="cc-v3-edge-label" x="868" y="188">服务反馈</text>',
  '<path class="cc-v3-edge is-cross" d="M576 284 C594 342 606 342 626 284"/><text class="cc-v3-edge-label" x="601" y="336">转化反馈</text>'
 ].join(''):'';
 const hub=metrics(S.start,S.end);
 return '<svg class="cc-v3-graph-svg" viewBox="0 0 900 360" role="group" aria-label="企业经营六维关系网络">'+links+cross+dims.map(d=>v3GraphNode(d,selected)).join('')+
 '<g class="cc-v3-hub" role="button" tabindex="0" data-action="v3SelectDimension" data-val="all" aria-label="查看全部经营关系"><rect x="315" y="126" width="270" height="108" rx="9"/><text class="cc-v3-hub-kicker" x="334" y="146">BUSINESS PERFORMANCE / 42D</text><text class="cc-v3-hub-title" x="334" y="168">经营表现</text><text class="cc-v3-hub-roi" x="334" y="207">'+N(hub.roi,2)+'</text><text class="cc-v3-hub-meta" x="430" y="205">ROI</text><text class="cc-v3-hub-meta" x="334" y="226">花费 '+v3Esc(money(hub.sp))+'　·　归因成交 '+v3Esc(money(hub.gmv))+'</text></g></svg>';
}
function v3Inspector(){
 const id=S.v3Dimension||'ads',info=id==='all'?v3AllData():v3DimensionData(id);
 const facts=info.facts.map(([label,value])=>'<div class="cc-v3-fact"><span>'+v3Esc(label)+'</span><strong>'+v3Esc(value)+'</strong></div>').join('');
 const metrics=info.metrics.map(([label,value])=>'<div class="cc-v3-metric"><span>'+v3Esc(label)+'</span><strong>'+v3Esc(value)+'</strong></div>').join('');
 return '<aside class="cc-v3-inspector"><div class="cc-v3-inspector-head"><span class="cc-v3-inspector-kicker">SELECTED DIMENSION</span><span class="cc-v3-state '+(info.alert?'is-alert':'')+'">'+v3Esc(info.state)+'</span></div><h2>'+v3Esc(info.name)+'</h2><p class="cc-v3-inspector-sub">'+v3Esc(info.sub)+'</p><div class="cc-v3-metric-grid">'+metrics+'</div><div class="cc-v3-facts">'+facts+'</div><div class="cc-v3-insight"><small>AGENT OBSERVATION</small><p>'+v3Esc(info.insight)+'</p></div><button class="primary cc-v3-inspector-action" data-action="v3OpenDimension" data-val="'+id+'">'+v3Esc(info.action)+' →</button></aside>';
}
function v3Workspace(){
 const selected=S.v3Dimension||'ads',mode=S.v3GraphMode||'all';
 return '<section class="cc-v3-workspace">'+v3LeftRail()+'<section class="cc-v3-graph-card"><header class="cc-v3-panel-head"><div class="cc-v3-panel-title"><strong>经营关系网络</strong><small>BUSINESS LINEAGE · 06 DIMENSIONS</small></div><div class="cc-v3-graph-tools"><button data-action="v3SelectDimension" data-val="all" aria-pressed="'+(selected==='all')+'">全图</button><button data-action="v3GraphMode" data-val="focus" aria-pressed="'+(mode==='focus')+'">当前维度</button><button data-action="v3GraphMode" data-val="all" aria-pressed="'+(mode==='all')+'">全部关系</button></div></header><div class="cc-v3-graph-stage">'+v3Graph()+'</div><div class="cc-v3-graph-caption"><span>选中节点查看业务对象与关联数据</span><span class="cc-v3-legend"><span><i></i>数据关系</span><span><i class="is-pending"></i>待核验关联</span></span></div></section>'+v3Inspector()+'</section>';
}
function v3Timeline(){
 const weeks=[{a:1,z:7,label:'基准样本',kind:'base'},{a:8,z:14,label:'基准样本',kind:'base'},{a:15,z:21,label:'基准样本',kind:'base'},{a:22,z:28,label:'异常前',kind:'base'},{a:29,z:35,label:'异常区间',kind:'anomaly'},{a:36,z:42,label:'处置观察',kind:'watch'}];
 const values=Array.from({length:42},(_,i)=>metrics(i+1,i+1).sp),max=Math.max(1,...values);
 const selected=S.start+':'+S.end,approvedWatch=S.records.find(r=>r.status==='approved');
 return '<section class="cc-v3-timeline"><header class="cc-v3-timeline-head"><strong>42 天经营时间轴</strong><small>D01–D28 基准　·　D29–D35 异常　·　D36–D42 处置观察</small></header><div class="cc-v3-weeks">'+weeks.map(w=>{
  const key=w.a+':'+w.z,active=selected===key,disabled=w.kind==='watch'&&!approvedWatch,bars=values.slice(w.a-1,w.z).map(v=>'<i style="--v3-bar-height:'+Math.max(12,Math.round(v/max*100))+'%"></i>').join('');
  return '<button class="cc-v3-week '+(w.kind==='anomaly'?'is-anomaly':'')+(w.kind==='watch'?' is-watch':'')+'" data-action="v3SetRange" data-val="'+key+'" aria-pressed="'+active+'" '+(disabled?'disabled title="人工批准后开放处置观察期"':'')+'><span class="cc-v3-week-head"><b>D'+String(w.a).padStart(2,'0')+'—'+String(w.z).padStart(2,'0')+'</b><span>'+w.label+'</span></span><span class="cc-v3-week-bars">'+bars+'</span><span class="cc-v3-week-foot">'+(active?'当前范围':disabled?'待签批':w.kind==='watch'?'进入回看':'选择区间')+'</span></button>';
 }).join('')+'</div></section>';
}
function v3Home(){
 const detail='<section class="cc-detail-panel cc-v3-detail"><div class="panel pad"><div class="head"><div><h2>经营明细</h2><p>按当前商品或投放媒介查看同口径指标</p></div>'+b('按商品','group','sku',S.survey==='sku'?'primary':'')+b('按渠道','group','c',S.survey==='c'?'primary':'')+'</div>'+operatingTable()+'</div></section>';
 return compactTitle('经营指挥台','<div class="cc-title-actions"><div class="filters">'+params()+'</div>'+b('重置演示','resetDemo','','plain','aria-expanded="'+!!S.freshPrompt+'"')+'</div>','<span class="cc-title-sub">BUSINESS INTELLIGENCE · 42 DAY VIEW</span>')+
 (S.freshPrompt?'<section class="panel pad fresh-confirm" id="fresh-confirm" tabindex="-1"><h2>重置到演示起点？</h2><p>恢复默认筛选；已完成调查、草稿和签批记录保留。</p><div class="buttons">'+b('取消','freshCancel','','plain')+b('确认重置演示','freshConfirm','','primary')+'</div></section>':'')+
 ccAlertStrip()+'<section class="command-center cc-v3-command">'+ccKpis()+v3Workspace()+v3Timeline()+'</section>'+detail;
}
ccHome=v3Home;
const v3BaseAct=act;
function v3NavigateDimension(id){
 if(id==='ads'){v3BaseAct('gelDrill','roi');return;}
 if(id==='trade'){v3BaseAct('gelDrill','cvr');return;}
 if(id==='inventory'){v3BaseAct('gelDrill','stock');return;}
 if(id==='channel'){v3BaseAct('ccOpenChannelSource','all');return;}
 if(id==='service'){v3BaseAct('ccOpenChannelSource','crm');return;}
 if(id==='product'){S.sku='SKU-042';v3BaseAct('gelDrill','roi');return;}
 if(id==='all'){v3BaseAct('ccOpenCenter');return;}
}
function v3OpenObject(value){
 const [kind,id]=String(value||'').split(':');
 if(kind==='dimension'){S.v3Dimension=id;draw();return;}
 if(kind==='plan'){v3BaseAct('gelDrill','roi');S.plan=id;draw();return;}
 if(kind==='material'){const item=D.materials.find(x=>x.id===id);if(!item)return;v3BaseAct('gelDrill','roi');S.plan=item.p;S.material=id;draw();return;}
 if(kind==='sku'||kind==='inventory'){if(id==='all')return v3NavigateDimension('inventory');S.sku=id;v3BaseAct('gelDrill',kind==='inventory'?'stock':'roi');S.sku=id;draw();return;}
 if(kind==='source'){v3BaseAct('ccOpenChannelSource',id);return;}
 if(kind==='trade'){v3BaseAct('gelDrill','cvr');return;}
 if(kind==='service'){v3BaseAct('ccOpenChannelSource','crm');return;}
}
act=function(k,v=''){
 if(k==='v3SelectDimension'){S.v3Dimension=v||'all';draw();return;}
 if(k==='v3GraphMode'){S.v3GraphMode=v==='focus'?'focus':'all';draw();return;}
 if(k==='v3SetRange'){
  const [a,z]=String(v).split(':').map(Number);if(!a||!z||z<a||z>42)return;
  if(z>35&&!canWatch()){
   const approved=S.records.find(r=>r.status==='approved');
   if(a===36&&z===42&&approved){v3BaseAct('recordWatch',approved.caseId);return;}
   return;
  }
  S.start=a;S.end=z;S.side=null;S.plan=null;S.material=null;S.cvDay=null;clearRun();draw();return;
 }
 if(k==='v3OpenDimension'){v3NavigateDimension(v||S.v3Dimension||'ads');return;}
 if(k==='v3OpenObject'){v3OpenObject(v);return;}
 return v3BaseAct(k,v);
};
document.querySelectorAll('.wb-global button i').forEach((node,index)=>{
 const paths=[
  '<path d="m3 10 9-7 9 7M5.5 9v11h13V9M9.5 20v-7h5v7"/>',
  '<path d="M4 20V5M4 20h17M8 16v-4m5 4V7m5 9v-8"/>',
  '<path d="m3 7 9-4 9 4-9 4-9-4Zm0 0v10l9 4 9-4V7M12 11v10"/>',
  '<path d="M4 18 10 12l4 3 6-8m-5 0h5v5"/>',
  '<path d="M4 7h16M4 12h16M4 17h16"/>',
  '<circle cx="6" cy="6" r="2"/><circle cx="18" cy="6" r="2"/><circle cx="12" cy="18" r="2"/><path d="M8 7.5 11 16m5-8.5L13 16M8 6h8"/>',
  '<path d="M4 7a8 8 0 1 1-1 8M4 3v4h4M12 7v5l3 2"/>',
  '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'
 ];
 node.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+(paths[index]||paths[0])+'</svg>';
});
document.title='Enterprise Marketing Agent · V3 Unified Design System';
document.body.dataset.designSystem='v3';
