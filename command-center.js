'use strict';
/* Command Center V2: one home, one case queue, one shared investigation model. */
const ccStatusText={candidate:'待启动',investigating:'调查中',review:'待人工签批',more:'待补查',approved:'已批准',rejected:'已驳回',watch:'观察中',completed:'已归档'};
const ccStatusRank={review:6,more:5,investigating:4,approved:3,watch:2,candidate:1,rejected:0,completed:0};
const ccWatchEligible=row=>row?.kind==='campaign-record'&&row.status==='approved'||row?.kind==='channel'&&['approved','watch'].includes(row.status);
const ccScopeText=s=>s?rangeName(s.start,s.end):'异常期 D29—D35';
const ccRunStatus=r=>r?.phase==='review'?'review':r?.phase==='more'||r?.needsFollowup?'more':'investigating';
const ccChannelStatus=(run,step)=>{const s=step==='watch'?'watch':run?.review||step||run?.phase||'inspect';return ({review:'review',more:'more',approved:'approved',rejected:'rejected',watch:'watch',inspect:'investigating'})[s]||'investigating';};
const ccDateText=v=>v?new Intl.DateTimeFormat('zh-CN',{month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date(v)):'—';
function ccCampaignJudgement(run){
 const a=run?.analysis;
 if(!a)return '案件已建立，等待 Agent 继续核查。';
 if(a.mode==='material')return '素材承诺与商品权益版本存在差异，正在进行对照验证。';
 if(a.mode==='missing')return '当前范围缺少可比投放样本，需要补齐同口径数据。';
 return '计划花费增量已定位，仍需核对流量、转化与其他解释。';
}
function ccCaseSummaries(){
 const rows=[];
 for(const r of (S.drafts||[])){
  const status=ccRunStatus(r);
  rows.push({kind:'campaign',id:r.caseId,title:'投放 ROI 异常调查',source:'投放分析',scope:r.scope,sku:r.scope?.sku,status,judgement:ccCampaignJudgement(r),updatedAt:r.updatedAt||r.startedAt,evidenceCount:r.analysis?.mainKeys?.length||0,run:r,action:status==='review'?'进入人工签批':status==='more'?'继续补查':'继续调查'});
 }
 for(const r of (S.records||[])){
  rows.push({kind:'campaign-record',id:r.caseId,title:'投放 ROI 异常调查',source:'投放分析',scope:r.scope,sku:r.scope?.sku,status:r.status==='approved'?'approved':'completed',judgement:r.status==='approved'?'已批准模拟处置，可进入 7 天经营回看。':'调查已结束，保留原始证据和人工决定。',updatedAt:r.reviewedAt||r.updatedAt||r.startedAt,evidenceCount:r.analysis?.mainKeys?.length||0,run:r,action:r.status==='approved'?'查看回看':'查看档案'});
 }
 const cross=xs();
 if(cross.run){
  const status=ccChannelStatus(cross.run,cross.step);
  rows.push({kind:'channel',id:cross.run.id,title:'多源渠道异常调查',source:'多源渠道',scope:cross.run.scope,sku:cross.run.scope?.sku,status,judgement:cross.run.result?.note||'四个来源已按各自口径完成对照。',updatedAt:cross.run.reviewedAt||cross.run.createdAt,evidenceCount:cross.run.result?.links?.length||0,run:cross.run,step:cross.step,action:status==='review'?'进入人工签批':status==='more'?'继续补查':status==='approved'||status==='watch'?'查看回看':status==='rejected'||status==='completed'?'查看档案':'继续调查'});
 }
 for(const r of (cross.saved||[])){
  if(rows.some(x=>x.id===r.id))continue;
  const status=ccChannelStatus(r,r.phase);
  rows.push({kind:'channel',id:r.id,title:'多源渠道异常调查',source:'多源渠道',scope:r.scope,sku:r.scope?.sku,status,judgement:r.result?.note||'历史多源调查记录。',updatedAt:r.reviewedAt||r.createdAt,evidenceCount:r.result?.links?.length||0,run:r,step:r.phase||r.review,action:status==='approved'||status==='watch'?'查看回看':status==='rejected'||status==='completed'?'查看档案':'查看调查'});
 }
 const m=S.invMemberState;
 if(m&&(S.invCase==='member-activation'||m.approved||m.decision||m.history?.length)){
  const status=m.approved?'approved':m.decision==='more'?'more':m.decision==='rejected'?'completed':'investigating';
  const stats=invMemberStats();
  rows.push({kind:'member',id:m.caseId||'MEMBER-ACTIVATION-01',title:'会员 7 日激活断层调查',source:'企微 / CRM',scope:{start:1,end:7},status,judgement:'25 条脱敏样本中，'+stats.redeem+' 条集中在兑换码入口，'+stats.onboard+' 条集中在首次进课引导。',updatedAt:m.decidedAt||m.followupAt,evidenceCount:INV_MEMBER_RECORDS.length,action:status==='approved'||status==='completed'?'查看档案':status==='more'?'继续补查':'继续调查'});
 }
 for(const r of (S.invMemberDossiers||[])){
  if(rows.some(x=>x.id===r.caseId&&x.kind==='member'))continue;
  rows.push({kind:'member-record',id:r.caseId,title:'会员 7 日激活断层调查',source:'企微 / CRM',scope:{start:1,end:7},status:'completed',judgement:r.status||'会员激活调查已归档。',updatedAt:r.decidedAt,evidenceCount:INV_MEMBER_RECORDS.length,run:r,action:'查看档案'});
 }
 const hasCurrentCampaign=rows.some(x=>['campaign','campaign-record'].includes(x.kind)&&x.scope?.start===S.start&&x.scope?.end===S.end&&(x.scope?.sku||'all')===S.sku&&(x.scope?.c||'all')===S.c);
 if(!hasCurrentCampaign&&roiEligible()){
  const [cur,pre]=compare();
  rows.push({kind:'roi-candidate',id:'candidate-roi',title:'投放 ROI 异常',source:'经营监控',scope:{start:S.start,end:S.end,c:S.c,sku:S.sku},status:'candidate',judgement:'ROI '+N(cur.roi,2)+'，前期 '+N(pre.roi,2)+'；花费 '+pct(change(cur.sp,pre.sp))+'。尚未启动 Agent 调查。',updatedAt:null,evidenceCount:0,action:'查看异常分析'});
 }
 if(!rows.some(x=>x.kind==='member'||x.kind==='member-record'||x.kind==='member-candidate')){
  const stats=invMemberStats();
  rows.push({kind:'member-candidate',id:'candidate-member',title:'会员 7 日激活断层',source:'企微 / CRM',scope:{start:1,end:7},status:'candidate',judgement:'25 条脱敏样本，覆盖订单、兑换、APP 首次学习与客服反馈。',updatedAt:null,evidenceCount:INV_MEMBER_RECORDS.length,action:'启动样本调查'});
 }
 return rows.sort((a,b)=>(ccStatusRank[b.status]||0)-(ccStatusRank[a.status]||0)||String(b.updatedAt||'').localeCompare(String(a.updatedAt||'')));
}
function ccWithCampaign(run,view='agent'){
 const keys=['start','end','c','sku','analysis','runPlan','runMaterial','caseId','progress','needsFollowup','decision','view','invCase','invGraph','plan','material','only','targetPlan'];
 const prev=Object.fromEntries(keys.map(k=>[k,S[k]]));
 try{
  Object.assign(S,run.scope||{},{analysis:run.analysis,runPlan:run.runPlan||run.scope?.plan||null,runMaterial:run.runMaterial||run.only||null,caseId:run.caseId,progress:run.progress??3,needsFollowup:!!run.needsFollowup,decision:view==='result'?run.status||null:null,view,invCase:'campaign-workflow',invGraph:S.invGraphByCase?.['campaign-workflow']||null});
  return invCampaignModel();
 }finally{for(const k of keys){if(prev[k]===undefined)delete S[k];else S[k]=prev[k];}}
}
function ccWithChannel(run,step){
 const c=xs(), oldRun=c.run,oldStep=c.step,oldInv=S.invCase;
 try{c.run=run;c.step=step||run.phase||run.review||'inspect';S.invCase='channel';return invChannelModel();}
 finally{c.run=oldRun;c.step=oldStep;S.invCase=oldInv;}
}
function ccWithMember(){
 const old=S.invCase;
 try{S.invCase='member-activation';return invMemberModel();}
 finally{S.invCase=old;}
}
function ccModelFor(row){
 if(!row)return null;
 if(row.kind==='campaign'||row.kind==='campaign-record')return ccWithCampaign(row.run,row.kind==='campaign-record'?'result':row.status==='review'?'review':'agent');
 if(row.kind==='channel')return ccWithChannel(row.run,row.step);
 if(row.kind==='member')return ccWithMember();
 if(row.kind==='roi-candidate'){
  const plan=targetPlan(),analysis=calcAnalysis(plan,null);
  const model=ccWithCampaign({scope:row.scope,analysis,runPlan:plan,runMaterial:analysis.bad?.id,caseId:'candidate-roi',progress:0},'agent');
  if(model){model.status='待启动';model.headerStatus='待启动';model.judgement='系统已发现异常线索，素材权益差异和 ROI 变化仍需由 Agent 在案件内逐项核验。';model.evidence=(model.evidence||[]).map(e=>({...e,status:'pending'}));const cross=model.nodes.find(n=>n.id==='cross');if(cross)cross.title='待核验 · 素材权益交叉验证';const gate=model.nodes.find(n=>n.id==='gate');if(gate){gate.title='人工签批关口';gate.meta='调查完成后进入';}model.edges=model.edges.map(e=>e.to==='gate'?({...e,pending:true}):e);}
  return model;
 }
 if(row.kind==='member-candidate')return ccWithMember();
 if(row.kind==='member-record')return ccWithMember();
 return null;
}
function ccNodeLabel(n){
 return String(n?.title||n?.tag||n?.id||'节点');
}
function ccSvgTextLines(value,maxWidth,fontSize=14,maxLines=3){
 const chars=Array.from(String(value??'')),lines=[];let line='',used=0;
 const width=ch=>/[A-Z0-9]/.test(ch)?fontSize*.64:/[\u2e80-\u9fff\uf900-\ufaff]/.test(ch)?fontSize:fontSize*.56;
 for(const ch of chars){const next=width(ch);if(line&&used+next>maxWidth){lines.push(line);line=ch;used=next;}else{line+=ch;used+=next;}}
 if(line)lines.push(line);
 return lines.length?lines:[''];
}
function ccMiniGraph(model,row,compact=false){
 if(!model?.nodes?.length)return '<div class="cc-graph-empty">暂无关系图</div>';
 const nodes=model.nodes,edges=model.edges||[],used=new Set(),visible=[];
 const take=test=>{const n=nodes.find(x=>!used.has(x.id)&&test(x));if(n){used.add(n.id);visible.push(n);}};
 take(n=>n.kind==='signal');
 take(n=>n.kind==='business'||n.kind==='source');
 take(n=>n.kind==='evidence');
 take(n=>n.kind==='diagnosis');
 take(n=>n.kind==='gate'||n.isGate);
 for(const n of nodes){if(visible.length>=5)break;if(!used.has(n.id)){used.add(n.id);visible.push(n);}}
 const ranks=new Map(visible.map(n=>[n.id,0]));
 for(let pass=0;pass<visible.length;pass++)for(const e of edges){if(!ranks.has(e.from)||!ranks.has(e.to))continue;ranks.set(e.to,Math.max(ranks.get(e.to),ranks.get(e.from)+1));}
 const levels=new Map();for(const n of visible){const rank=ranks.get(n.id)||0;if(!levels.has(rank))levels.set(rank,[]);levels.get(rank).push(n);}
 const slots=[],pos=new Map();let cursor=8;
 for(const [rank,items] of [...levels.entries()].sort((a,b)=>a[0]-b[0])){
  const prepared=items.map(n=>{const title=ccSvgTextLines(ccNodeLabel(n),236,14.5,3),tag=n.tag?.split('·').at(-1)?.trim()||n.kind?.toUpperCase()||'NODE';return {n,title,tag,h:40+title.length*17};});
  const rowH=Math.max(...prepared.map(s=>s.h));
  prepared.forEach((s,i)=>{
   let x;if(prepared.length===1)x=(rank===0||s.n.kind==='gate'||s.n.isGate)?170:(rank%2?12:328);else x=prepared.length===2?(i===0?12:328):[12,170,328][i]??170;
   const slot={...s,x,y:cursor,w:260};slots.push(slot);pos.set(s.n.id,slot);
  });
  cursor+=rowH+12;
 }
 const pathFor=(a,b)=>{
  const ax=a.x+a.w/2,bx=b.x+b.w/2,same=Math.abs(a.y-b.y)<2;
  if(same){const forward=bx>=ax,sx=forward?a.x+a.w:a.x,ex=forward?b.x:b.x+b.w,sy=a.y+a.h/2,ey=b.y+b.h/2,dir=forward?1:-1,bend=Math.max(18,Math.abs(ex-sx)*.38);return 'M'+sx+' '+sy+' C'+(sx+dir*bend)+' '+sy+', '+(ex-dir*bend)+' '+ey+', '+ex+' '+ey;}
  const forward=b.y>a.y,sx=Math.max(a.x+24,Math.min(a.x+a.w-24,bx)),ex=Math.max(b.x+24,Math.min(b.x+b.w-24,ax)),sy=forward?a.y+a.h:a.y,ey=forward?b.y:b.y+b.h,cy=(sy+ey)/2;
  return 'M'+sx+' '+sy+' C'+sx+' '+cy+', '+ex+' '+cy+', '+ex+' '+ey;
 };
 const line='<defs><marker id="cc-mini-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 8 4 0 8Z" fill="#9aaa98"/></marker><marker id="cc-mini-arrow-pending" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 8 4 0 8Z" fill="#c18a43"/></marker></defs><g class="cc-mini-edges">'+edges.map(e=>{const a=pos.get(e.from),b=pos.get(e.to);if(!a||!b)return '';return '<path class="cc-mini-edge '+(e.pending?'is-pending':'')+'" marker-end="url(#'+(e.pending?'cc-mini-arrow-pending':'cc-mini-arrow')+')" d="'+pathFor(a,b)+'"/>';}).join('')+'</g>';
 const shapes=slots.map(s=>{
  const kind=s.n.kind==='signal'?'signal':(s.n.kind==='business'||s.n.kind==='source')?'business':s.n.kind==='evidence'?'evidence':s.n.kind==='diagnosis'?'diagnosis':'gate';
  const title=s.title.map((line,i)=>'<tspan x="'+(s.x+12)+'" dy="'+(i?17:0)+'">'+html(line)+'</tspan>').join('');
  return '<g class="cc-mini-node is-'+kind+'" role="button" tabindex="0" data-action="ccOpenGraphNode" data-val="'+row.kind+'::'+row.id+'::'+s.n.id+'" aria-label="'+html(s.n.title)+'"><rect x="'+s.x+'" y="'+s.y+'" width="'+s.w+'" height="'+s.h+'" rx="8"/><circle cx="'+(s.x+11)+'" cy="'+(s.y+15)+'" r="3.5"/><text class="cc-mini-tag" x="'+(s.x+23)+'" y="'+(s.y+19)+'">'+html(s.tag)+'</text><text class="cc-mini-title" x="'+(s.x+12)+'" y="'+(s.y+39)+'">'+title+'</text></g>';
 }).join('');
 return '<svg class="cc-mini-graph" viewBox="0 0 600 '+Math.max(320,cursor-4)+'" role="group" aria-label="案件证据关系图预览">'+line+shapes+'</svg>';
}
function ccSpotlight(){
 const rows=ccCaseSummaries();
 const row=rows.find(x=>!['completed','rejected'].includes(x.status))||rows[0];
 const otherCount=Math.max(0,rows.length-1);
 if(!row)return '<section class="cc-spotlight cc-empty"><h2>Agent 调查焦点</h2><p>当前没有待处理案件。</p><button data-action="ccOpenCenter">查看调查中心</button></section>';
 const model=ccModelFor(row);
 const candidate=row.status==='candidate';
 const evidence=model?.evidence?.length||row.evidenceCount||0;
 const nodes=Math.min(model?.nodes?.length||0,5);
 const evidenceLabel=candidate?evidence+' 个待核验记录':evidence+' 条证据';
 return '<section class="cc-spotlight"><div class="cc-card-heading"><div><span class="cc-eyebrow">AGENT INVESTIGATION</span><h2>调查焦点</h2></div><span class="cc-status '+row.status+'">'+ccStatusText[row.status]+'</span></div>'+
  '<div class="cc-spotlight-title"><div><h3>'+html(row.title)+'</h3><p>'+html(row.source)+' · '+html(ccScopeText(row.scope))+' · '+html(row.sku&&row.sku!=='all'?name(D.skus,row.sku):'全部商品')+'</p></div><span class="cc-case-id">'+html(row.id)+'</span></div>'+
  '<p class="cc-judgement">'+html(candidate?row.judgement:model?.judgement||row.judgement)+'</p>'+
  '<div class="cc-graph-wrap">'+ccMiniGraph(model,row)+'</div>'+
  '<div class="cc-spotlight-foot"><span>'+nodes+' 个关键节点 / '+evidenceLabel+'</span>'+(otherCount?'<button class="cc-more-cases" data-action="ccOpenCenter">另有 '+otherCount+' 条案件 →</button>':'')+'<button class="cc-open-case" data-action="ccOpenCase" data-val="'+row.kind+'::'+row.id+'">'+html(row.action||'打开完整调查')+' <span>→</span></button></div></section>';
}
function ccKpis(){
 const [c,p]=compare(),items=[
  ['投放 ROI',Number.isFinite(c.roi)?N(c.roi,2):'—',change(c.roi,p.roi),'×'],
  ['投放花费',money(c.sp),change(c.sp,p.sp),''],
  ['归因成交额',money(c.gmv),change(c.gmv,p.gmv),''],
  ['支付转化率',Number.isFinite(c.cvr)?N(c.cvr*100,2)+'%':'—',change(c.cvr,p.cvr),'']
 ];
 return '<section class="cc-kpis" aria-label="经营关键指标">'+items.map(([label,value,delta])=>'<article class="cc-kpi"><span>'+label+'</span><strong>'+value+'</strong><small class="'+(Number.isFinite(delta)&&delta<0?'is-down':Number.isFinite(delta)&&delta>0?'is-up':'')+'">'+(Number.isFinite(delta)?pct(delta):'无可比基准')+' <i>较前一等长区间</i></small></article>').join('')+'</section>';
}
function ccAlertStrip(){
 const rows=ccCaseSummaries(),active=rows.find(x=>['review','more','investigating'].includes(x.status));
 if(active){
  const label=active.status==='review'?'待人工签批':active.status==='more'?'待补查':'调查中';
  const action=active.status==='review'?'进入人工签批':active.status==='more'?'继续补查':'继续调查';
  return '<section class="cc-alert-strip is-active"><span class="cc-alert-dot"></span><div><strong>'+html(active.title)+' · '+label+'</strong><small>'+html(active.judgement)+'</small></div><button data-action="ccOpenCase" data-val="'+active.kind+'::'+active.id+'">'+action+' →</button></section>';
 }
 const approved=rows.find(ccWatchEligible);
 if(approved)return '<section class="cc-alert-strip is-active"><span class="cc-alert-dot"></span><div><strong>处置已批准 · 经营观察</strong><small>'+html(approved.title)+' · '+html(ccScopeText(approved.scope))+' · 等待 7 天回看</small></div><button data-action="ccOpenCase" data-val="'+approved.kind+'::'+approved.id+'">查看回看 →</button></section>';
 const [c,p]=compare(),roi=roiEligible();
 if(roi)return '<section class="cc-alert-strip"><span class="cc-alert-dot"></span><div><strong>投放效率异常</strong><small>ROI '+N(p.roi,2)+' → '+N(c.roi,2)+' · 花费 '+pct(change(c.sp,p.sp))+'</small></div><button data-action="gelDrill" data-val="roi">查看投放分析 →</button></section>';
 return '<section class="cc-alert-strip is-quiet"><span class="cc-alert-dot"></span><div><strong>当前经营范围</strong><small>没有待启动的投放异常；可以查看渠道和商品表现。</small></div><button data-action="ccOpenCenter">查看调查中心 →</button></section>';
}
function ccChannels(){
 const skuIds=S.sku==='all'?D.skus.map(x=>x[0]):[S.sku],a=S.start||29,z=Math.min(35,S.end||35),inRange=a<=z&&a<=35;
 return '<section class="cc-channel-card"><div class="cc-card-heading"><div><span class="cc-eyebrow">CHANNEL PULSE</span><h2>多源渠道态势</h2></div><button data-action="crossEnter" data-val="home">全部渠道 →</button></div><div class="cc-channel-grid">'+X.configs.map(cfg=>{
  const key=xFirst[cfg.id],values=inRange?skuIds.map(sku=>{const v=xStats(cfg.id,sku,a,z);return v?xMetric(v,key):null;}).filter(Number.isFinite):[],value=values.length?values.reduce((sum,n)=>sum+n,0):null;
  return '<button class="cc-channel-item '+cfg.id+'" data-action="ccOpenChannelSource" data-val="'+cfg.id+'"><span>'+html(cfg.name)+'</span><strong>'+(value==null?'—':N(value))+'</strong><small>'+html(xKeyLabels[cfg.id][key])+'</small><i>查看来源 →</i></button>';
 }).join('')+'</div><p class="cc-channel-note">按当前日期与商品范围汇总；投放媒介筛选不改变各平台原始口径。</p></section>';
}function ccQueue(){
 const rows=ccCaseSummaries(),review=rows.filter(x=>x.status==='review').length,more=rows.filter(x=>x.status==='more').length,watch=rows.filter(ccWatchEligible).length,active=rows.filter(x=>x.status==='investigating').length;
 const [c,p]=compare(),inventory=D.inventory.filter(z=>z.day===S.end&&(S.sku==='all'||z.sku===S.sku)),st=inventory.sort((a,b)=>ratio(a.units,a.rate)-ratio(b.units,b.rate))[0];
 const stockValue=st?(S.sku==='all'?name(D.skus,st.sku)+' · ':'')+N(ratio(st.units,st.rate),1)+' 天可售':'当前范围暂无库存样本';
 return '<section class="cc-queue-card"><div class="cc-card-heading"><div><span class="cc-eyebrow">DECISION QUEUE</span><h2>决策与风险</h2></div><button data-action="ccOpenCenter">案件中心 →</button></div>'+
  '<div class="cc-queue-grid">'+
  '<button data-action="ccCaseFilter" data-val="review"><b>'+review+'</b><span>待签批</span></button>'+
  '<button data-action="ccCaseFilter" data-val="more"><b>'+more+'</b><span>待补查</span></button>'+
  '<button data-action="ccCaseFilter" data-val="watch"><b>'+watch+'</b><span>待回看</span></button>'+
  '<button data-action="ccCaseFilter" data-val="investigating"><b>'+active+'</b><span>调查中</span></button></div>'+
  '<div class="cc-risk-lines"><button data-action="gelDrill" data-val="stock"><span>库存风险</span><strong>'+html(stockValue)+'</strong><i>→</i></button><button data-action="gelDrill" data-val="cvr"><span>支付转化</span><strong>'+pct(change(c.cvr,p.cvr))+'</strong><i>→</i></button></div></section>';
}function ccHome(){
 const [c,p]=compare(),draft=homeDraft();
 const detail='<section class="cc-detail-panel">'+panel('渠道与商品表现','按商品或渠道筛选当前经营范围',operatingTable(),'<div class="buttons">'+b('按商品','group','sku',S.survey==='sku'?'primary':'')+b('按渠道','group','c',S.survey==='c'?'primary':'')+'</div>')+'</section>';
 return compactTitle('经营指挥台','<div class="cc-title-actions">'+capFilters()+b('重置演示','resetDemo','','plain','aria-expanded="'+!!S.freshPrompt+'"')+'</div>','<span class="cc-title-sub">经营态势 · Agent 调查 · 人工决策</span>')+
 (S.freshPrompt?'<section class="panel pad fresh-confirm" id="fresh-confirm" tabindex="-1"><h2>重置到演示起点？</h2><p>恢复默认筛选；已完成调查、草稿和签批记录保留。</p><div class="buttons">'+b('取消','freshCancel','','plain')+b('确认重置演示','freshConfirm','','primary')+'</div></section>':'')+
 ccAlertStrip()+
 '<section class="command-center">'+ccKpis()+
  '<div class="cc-main-grid"><section class="cc-trend-card"><div class="cc-card-heading"><div><span class="cc-eyebrow">BUSINESS PERFORMANCE</span><h2>经营走势</h2></div><span class="cc-range">'+html(phaseName(S.start,S.end))+'</span></div>'+gelRoiPanel()+'</section>'+ccSpotlight()+'</div>'+
  '<div class="cc-bottom-grid">'+ccChannels()+ccQueue()+'</div></section>'+detail;
}
function ccFilterMatch(row,filter){
 if(filter==='all')return true;
 if(filter==='candidate')return row.status==='candidate';
 if(filter==='investigating')return row.status==='investigating';
 if(filter==='completed')return ['rejected','completed'].includes(row.status)||row.kind==='member'&&row.status==='approved';
 if(filter==='watch')return ccWatchEligible(row);
 return row.status===filter;
}
function ccCasePreview(row){
 if(!row)return '<aside class="cc-case-preview cc-preview-empty"><h2>选择一个案件</h2><p>从左侧案件队列选择记录，查看调查范围、判断和下一步操作。</p></aside>';
 const model=ccModelFor(row);
 const candidate=row.status==='candidate';
 const graph=ccMiniGraph(model,row);
 const action=row.kind==='roi-candidate'?'查看投放分析':row.kind==='member-candidate'?'启动会员样本调查':row.action||'打开案件';
 return '<aside class="cc-case-preview"><div class="cc-card-heading"><div><span class="cc-eyebrow">CASE OVERVIEW</span><h2>案件详情</h2></div><span class="cc-status '+row.status+'">'+ccStatusText[row.status]+'</span></div>'+
  '<h3>'+html(row.title)+'</h3><p class="cc-preview-meta">'+html(row.source)+' · '+html(ccScopeText(row.scope))+' · '+html(row.sku&&row.sku!=='all'?name(D.skus,row.sku):'全部商品')+'</p>'+
  '<p class="cc-judgement">'+html(row.judgement)+'</p><div class="cc-preview-graph">'+graph+'</div>'+
  '<div class="cc-preview-stats"><span>'+row.evidenceCount+' 条证据</span><span>'+html(ccDateText(row.updatedAt))+'</span></div>'+
  '<button class="cc-open-case" data-action="ccOpenCase" data-val="'+row.kind+'::'+row.id+'">'+action+' <span>→</span></button></aside>';
}
function caseCenterView(){
 const all=ccCaseSummaries(),filter=S.ccCaseFilter||'all',sourceFilter=S.ccCaseSourceFilter||'all',rows=all.filter(r=>ccFilterMatch(r,filter)&&(sourceFilter==='all'||r.source===sourceFilter));
 const q=String(S.ccCaseSearch||'').trim().toLowerCase();
 const visibleRows=rows.filter(r=>!q||[r.title,r.source,ccScopeText(r.scope),r.sku&&r.sku!=='all'?name(D.skus,r.sku):'全部商品',r.judgement].join(' ').toLowerCase().includes(q));
 const selected=visibleRows.find(r=>r.kind+'::'+r.id===S.ccSelectedCase)||visibleRows[0]||null;
 const counts={all:all.length,candidate:all.filter(x=>x.status==='candidate').length,investigating:all.filter(x=>x.status==='investigating').length,review:all.filter(x=>x.status==='review').length,more:all.filter(x=>x.status==='more').length,watch:all.filter(ccWatchEligible).length,completed:all.filter(x=>['rejected','completed'].includes(x.status)||x.kind==='member'&&x.status==='approved').length};
 const filters=[['all','全部案件'],['candidate','待启动'],['investigating','调查中'],['review','待签批'],['more','待补查'],['watch','待回看'],['completed','已完成']];
 const list=visibleRows.map(r=>'<button class="cc-case-row '+(selected&&selected.id===r.id&&selected.kind===r.kind?'is-selected':'')+'" data-action="ccSelectCase" data-val="'+r.kind+'::'+r.id+'"><span class="cc-case-type">'+html(r.source)+'</span><span class="cc-case-copy"><strong>'+html(r.title)+'</strong><small>'+html(ccScopeText(r.scope))+' · '+html(r.sku&&r.sku!=='all'?name(D.skus,r.sku):'全部商品')+'</small><em>'+html(r.judgement)+'</em></span><span class="cc-case-state '+r.status+'">'+ccStatusText[r.status]+'</span></button>').join('');
 const empty=visibleRows.length?list:q?'<div class="cc-empty-state"><h3>没有匹配的案件</h3><button data-action="ccClearSearch">清除搜索</button></div>':'<div class="cc-empty-state"><h3>'+(filter==='watch'?'还没有已批准的处置进入 7 天回看':'当前没有符合条件的案件')+'</h3><div><button data-action="ccOpenHome">返回经营指挥台</button>'+(filter==='watch'?'<button data-action="ccCaseFilter" data-val="all">查看全部案件</button>':'<button data-action="ccStartAnalysis">从经营异常开始分析</button>')+'</div></div>';
 return compactTitle('调查中心','<div class="cc-title-actions"><select id="cc-case-source" class="cc-source-filter" aria-label="按来源筛选"><option value="all" '+(sourceFilter==='all'?'selected':'')+'>全部来源</option><option value="投放分析" '+(sourceFilter==='投放分析'?'selected':'')+'>投放分析</option><option value="多源渠道" '+(sourceFilter==='多源渠道'?'selected':'')+'>多源渠道</option><option value="企微 / CRM" '+(sourceFilter==='企微 / CRM'?'selected':'')+'>企微 / CRM</option></select><label class="cc-search"><span>⌕</span><input id="cc-case-search" type="search" aria-label="搜索案件、商品或判断" placeholder="搜索案件、商品或判断" value="'+html(S.ccCaseSearch||'')+'"></label></div>','<span class="cc-title-sub">案件队列 · Agent 调查 · 人工决策</span>')+
 '<section class="case-center"><div class="cc-center-stats">'+filters.map(([id,label])=>'<button class="'+(filter===id?'is-active':'')+'" data-action="ccCaseFilter" data-val="'+id+'"><strong>'+counts[id]+'</strong><span>'+label+'</span></button>').join('')+'</div>'+
  '<div class="cc-center-layout"><section class="cc-case-list"><div class="cc-list-heading"><strong>案件</strong><span>'+visibleRows.length+(q?' / '+rows.length:'')+' 条</span></div><div class="cc-case-rows" id="cc-case-rows">'+empty+'</div></section>'+ccCasePreview(selected)+'</div></section>';
}

function ccHistoryRows(){
 return ccCaseSummaries().filter(r=>r.kind==='campaign-record'||r.kind==='member-record'||r.kind==='member'&&['approved','completed'].includes(r.status)||r.kind==='channel'&&['approved','watch','rejected','completed'].includes(r.status)).sort((a,b)=>String(b.updatedAt||'').localeCompare(String(a.updatedAt||'')));
}
function ccHistoryView(){
 const all=ccHistoryRows(),filter=S.ccHistoryFilter||'all',sourceFilter=S.ccHistorySourceFilter||'all',base=all.filter(r=>(sourceFilter==='all'||r.source===sourceFilter));
 const rows=base.filter(r=>filter==='all'||filter==='approved'?filter==='all'||['approved','watch'].includes(r.status):['completed','rejected'].includes(r.status));
 const q=String(S.ccHistorySearch||'').trim().toLowerCase();
 const visible=rows.filter(r=>!q||[r.title,r.source,ccScopeText(r.scope),r.sku&&r.sku!=='all'?name(D.skus,r.sku):'全部商品',r.judgement].join(' ').toLowerCase().includes(q));
 const selected=visible.find(r=>r.kind+'::'+r.id===S.ccSelectedHistoryCase)||visible[0]||null;
 const counts={all:all.length,approved:all.filter(x=>['approved','watch'].includes(x.status)).length,completed:all.filter(x=>['completed','rejected'].includes(x.status)).length};
 const filters=[['all','全部记录'],['approved','已批准'],['completed','已归档']];
 const list=visible.map(r=>'<button class="cc-case-row '+(selected&&selected.id===r.id&&selected.kind===r.kind?'is-selected':'')+'" data-action="ccSelectHistoryCase" data-val="'+r.kind+'::'+r.id+'"><span class="cc-case-type">'+html(r.source)+'</span><span class="cc-case-copy"><strong>'+html(r.title)+'</strong><small>'+html(ccScopeText(r.scope))+' · '+html(r.sku&&r.sku!=='all'?name(D.skus,r.sku):'全部商品')+'</small><em>'+html(r.judgement)+'</em></span><span class="cc-case-state '+r.status+'">'+ccStatusText[r.status]+'</span></button>').join('');
 const empty=visible.length?list:q?'<div class="cc-empty-state"><h3>没有匹配的调查记录</h3><button data-action="ccClearHistorySearch">清除搜索</button></div>':'<div class="cc-empty-state"><h3>暂无已结束的调查记录</h3><button data-action="ccOpenCenter">查看调查中心</button></div>';
 return compactTitle('调查记录','<div class="cc-title-actions"><select id="cc-history-source" class="cc-source-filter" aria-label="按来源筛选"><option value="all" '+(sourceFilter==='all'?'selected':'')+'>全部来源</option><option value="投放分析" '+(sourceFilter==='投放分析'?'selected':'')+'>投放分析</option><option value="多源渠道" '+(sourceFilter==='多源渠道'?'selected':'')+'>多源渠道</option><option value="企微 / CRM" '+(sourceFilter==='企微 / CRM'?'selected':'')+'>企微 / CRM</option></select><label class="cc-search"><span>⌕</span><input id="cc-history-search" type="search" aria-label="搜索调查记录" placeholder="搜索调查记录" value="'+html(S.ccHistorySearch||'')+'"></label></div>','<span class="cc-title-sub">投放调查 · 多源渠道 · 会员激活</span>')+
 '<section class="case-center cc-history"><div class="cc-center-stats">'+filters.map(([id,label])=>'<button class="'+(filter===id?'is-active':'')+'" data-action="ccHistoryFilter" data-val="'+id+'"><strong>'+counts[id]+'</strong><span>'+label+'</span></button>').join('')+'</div>'+
 '<div class="cc-center-layout"><section class="cc-case-list"><div class="cc-list-heading"><strong>调查档案</strong><span>'+visible.length+(q?' / '+rows.length:'')+' 条</span></div><div class="cc-case-rows" id="cc-history-rows">'+empty+'</div></section>'+ccCasePreview(selected)+'</div></section>';
}
function ccSelectFullGraphNode(nodeId){const g=invState();g.selectedNodeId=nodeId;g.activeClaimId=null;g.filterClaim=false;g.selectedEvidenceId=null;g.rawOpen=false;S.invMobileDeskTab='graph';draw();}
function ccOpenGraphNode(value){
 const [kind,id,nodeId]=String(value||'').split('::');
 if(kind==='channel'){const c=xs();ccBaseAct('crossOpen',id);if(!c.run)return;invSetCase('channel');S.view='agent';S.jump='top';draw();ccSelectFullGraphNode(nodeId);return;}
 if(kind==='campaign-record'){const r=S.records?.find(x=>x.caseId===id);if(!r)return;invSetCase('campaign-workflow');Object.assign(S,r.scope||{},{analysis:r.analysis,runPlan:r.runPlan||r.scope?.plan||null,runMaterial:r.runMaterial||r.only||null,caseId:r.caseId,progress:r.progress??3,steps:r.steps||[],needsFollowup:!!r.needsFollowup,decision:r.status,review:false,view:'result',activeDraftId:null});S.view='result';S.jump='top';draw();ccSelectFullGraphNode(nodeId);return;}
 if(kind==='member-record'){const r=S.invMemberDossiers?.find(x=>x.caseId===id);if(!r)return;invSetCase('member-activation');const m=invMemberState();m.approved=String(r.status||'').includes('已批准');m.decision=m.approved?'approved':String(r.status||'').includes('驳回')?'rejected':null;m.decidedAt=r.decidedAt||null;S.view='result';S.jump='top';draw();ccSelectFullGraphNode(nodeId);return;}
 ccOpenCase(kind+'::'+id);if(['agent','result'].includes(S.view)&&nodeId)ccSelectFullGraphNode(nodeId);
}
function ccOpenCase(value){
 const [kind,id,nodeId]=String(value||'').split('::');
 if(kind==='campaign'){
  if(S.drafts?.some(x=>x.caseId===id)){ccBaseAct('resume',id);return;}
  if(S.records?.some(x=>x.caseId===id)){ccBaseAct('recordRead',id);return;}
 }
 if(kind==='campaign-record'){const rec=S.records?.find(x=>x.caseId===id);if(rec?.status==='approved')ccBaseAct('recordWatch',id);else ccOpenGraphNode('campaign-record::'+id);return;}
 if(kind==='channel'){
  const c=xs(),run=c.run?.id===id?c.run:c.saved?.find(x=>x.id===id);if(!run)return;
  ccBaseAct('crossOpen',id);invSetCase('channel');
  if(c.run?.review==='approved'&&c.run?.result?.eligible){S.view='channels';ccBaseAct('crossWatch');return;}
  S.view='agent';S.jump='top';draw();return;
 }
 if(kind==='member'){
  invSetCase('member-activation');S.analysis=null;S.caseId=null;S.view=S.invMemberState?.approved||S.invMemberState?.decision==='rejected'?'result':'agent';S.jump='top';draw();return;
 }
 if(kind==='member-record'){ccOpenGraphNode('member-record::'+id);return;}
 if(kind==='roi-candidate'){ccBaseAct('gelDrill','roi');return;}
 if(kind==='member-candidate'){invSetCase('member-activation');invMemberState();S.analysis=null;S.caseId=null;S.view='agent';S.jump='top';draw();return;}
}
const ccBaseHome=home;
home=()=>ccHome();
historyView=()=>ccHistoryView();
const ccBaseAct=act;
act=function(k,v=''){
 if(k==='ccSelectCase'){S.ccSelectedCase=v;draw();return;}
 if(k==='ccSelectHistoryCase'){S.ccSelectedHistoryCase=v;draw();return;}
 if(k==='ccHistoryFilter'){S.ccHistoryFilter=v;S.ccSelectedHistoryCase=null;draw();return;}
 if(k==='ccClearHistorySearch'){S.ccHistorySearch='';S.ccSelectedHistoryCase=null;draw();return;}
 if(k==='ccClearSearch'){S.ccCaseSearch='';S.ccSelectedCase=null;draw();return;}
 if(k==='ccCaseFilter'){S.ccCaseFilter=v;S.ccSelectedCase=null;S.view='cases';S.jump='top';draw();return;}
 if(k==='ccOpenCenter'){S.ccCaseFilter='all';S.view='cases';S.jump='top';draw();return;}
 if(k==='ccStartAnalysis'){ccBaseAct('gelDrill','roi');return;}
 if(k==='ccOpenHome'){if(['agent','review'].includes(S.view))keepRun();S.view='home';S.jump='top';draw();return;}
 if(k==='ccOpenCase'){ccOpenCase(v);return;}
 if(k==='ccOpenGraphNode'){ccOpenGraphNode(v);return;}
 if(k==='ccOpenChannelSource'){const c=xs();c.source=v;c.sku=S.sku!=='all'?S.sku:(c.sku||'SKU-315');c.start=Math.max(1,Math.min(35,S.start));c.end=Math.min(35,S.end);if(c.start>c.end){c.start=29;c.end=35;}c.point=null;S.view='channels';S.jump='top';draw();return;}
 return ccBaseAct(k,v);
};
const ccBaseRoute=wbRouteHandler;
wbRouteHandler=function(v){
 if(v==='watch'){
  const c=xs(),approvedChannel=c.run?.review==='approved'&&c.run?.result?.eligible?c.run:c.saved?.find(x=>x.review==='approved'&&x.result?.eligible);
  if(approvedChannel){ccBaseAct('crossOpen',approvedChannel.id);invSetCase('channel');S.view='channels';ccBaseAct('crossWatch');return true;}
  const approvedCampaign=(S.records||[]).filter(x=>x.status==='approved').sort((a,b)=>String(b.reviewedAt||'').localeCompare(String(a.reviewedAt||'')))[0];
  if(approvedCampaign){ccBaseAct('recordWatch',approvedCampaign.caseId);return true;}
  S.ccCaseFilter='watch';S.view='cases';S.jump='top';draw();return true;
 }
 if(v==='cases'){if(['agent','review'].includes(S.view))keepRun();S.showFilters=false;S.view='cases';S.jump='top';draw();return true;}
 if(v==='agent'){
  const active=!!(S.analysis&&S.caseId)||S.invCase==='member-activation'&&!!S.invMemberState||S.invCase==='channel'&&!!xs().run;
  if(!active){S.view='cases';S.jump='top';draw();return true;}
 }
 return ccBaseRoute?ccBaseRoute(v):false;
};
const ccBaseAgentView=agentView;
agentView=function(){if(!invModel()){S.view='cases';return caseCenterView();}return ccBaseAgentView();};
document.addEventListener('change',e=>{if(e.target.id==='cc-case-source'){S.ccCaseSourceFilter=e.target.value||'all';S.ccSelectedCase=null;draw();}else if(e.target.id==='cc-history-source'){S.ccHistorySourceFilter=e.target.value||'all';S.ccSelectedHistoryCase=null;draw();}});
document.addEventListener('input',e=>{
 if(e.target.id!=='cc-case-search')return;
 const input=e.target,caret=input.selectionStart,scroll=document.querySelector('.cc-case-rows')?.scrollTop||0;S.ccCaseSearch=input.value;
 const q=S.ccCaseSearch.trim().toLowerCase(),rows=ccCaseSummaries().filter(r=>ccFilterMatch(r,S.ccCaseFilter||'all')&&((S.ccCaseSourceFilter||'all')==='all'||r.source===S.ccCaseSourceFilter));
 const visible=rows.filter(r=>!q||[r.title,r.source,ccScopeText(r.scope),r.sku&&r.sku!=='all'?name(D.skus,r.sku):'全部商品',r.judgement].join(' ').toLowerCase().includes(q));S.ccSelectedCase=visible[0]?visible[0].kind+'::'+visible[0].id:null;
 draw();const next=document.querySelector('#cc-case-search');if(next){next.focus({preventScroll:true});next.setSelectionRange(caret,caret);}const list=document.querySelector('.cc-case-rows');if(list)list.scrollTop=scroll;
});

document.addEventListener('keydown',e=>{const node=e.target.closest?.('.cc-mini-node[data-action="ccOpenGraphNode"]');if(!node||!['Enter',' '].includes(e.key))return;e.preventDefault();act('ccOpenGraphNode',node.dataset.val);});
document.addEventListener('input',e=>{
 if(e.target.id!=='cc-history-search')return;
 const input=e.target,caret=input.selectionStart,scroll=document.querySelector('#cc-history-rows')?.scrollTop||0;S.ccHistorySearch=input.value;
 const q=S.ccHistorySearch.trim().toLowerCase(),base=ccHistoryRows().filter(r=>(S.ccHistorySourceFilter||'all')==='all'||r.source===S.ccHistorySourceFilter),filter=S.ccHistoryFilter||'all';
 const rows=base.filter(r=>filter==='all'||filter==='approved'?filter==='all'||['approved','watch'].includes(r.status):['completed','rejected'].includes(r.status));
 const visible=rows.filter(r=>!q||[r.title,r.source,ccScopeText(r.scope),r.sku&&r.sku!=='all'?name(D.skus,r.sku):'全部商品',r.judgement].join(' ').toLowerCase().includes(q));S.ccSelectedHistoryCase=visible[0]?visible[0].kind+'::'+visible[0].id:null;
 draw();const next=document.querySelector('#cc-history-search');if(next){next.focus({preventScroll:true});next.setSelectionRange(caret,caret);}const list=document.querySelector('#cc-history-rows');if(list)list.scrollTop=scroll;
});
function ccUpdateNavCounts(){const rows=ccCaseSummaries(),active=rows.filter(r=>['candidate','investigating','review','more'].includes(r.status)).length,history=ccHistoryRows().length;const c=document.querySelector('#caseCount'),h=document.querySelector('#historyCount');if(c)c.textContent=active?' '+active:'';if(h)h.textContent=history?' '+history:'';}
const ccBaseDraw=draw;draw=function(){const result=ccBaseDraw.apply(this,arguments);ccUpdateNavCounts();return result;};
if(S.view==='agent'&&!invModel())S.view='cases';
draw();
