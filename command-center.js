/* Command Center V2 integration. Original business engines stay unchanged. */
(function commandCenterV2(){
  'use strict';
  const ccBaseDraw=draw, ccBaseAct=act;
  let ccCenter=false, ccFilter='all';
  const e=html, btn=(label,action,value='',cls='plain')=>b(e(label),action,e(value),cls);
  const short=(t,n=10)=>Array.from(String(t||'')).length>n?Array.from(String(t)).slice(0,n).join('')+'…':String(t||'');
  const draftStatus=d=>d.phase==='review'?'待签批':d.phase==='more'?'待补查':'调查中';
  const stageStatus=(phase,review)=>review==='approved'?'已批准':review==='rejected'?'已驳回':phase==='review'?'待签批':phase==='more'?'待补查':'调查中';
  const caseRows=()=>{
    const a=(S.drafts||[]).map(d=>({key:'draft:'+d.caseId,kind:'投放',title:'投放 ROI 异常',scope:rangeName(d.scope.start,d.scope.end)+' · '+(d.runPlan?lot(d.runPlan):'当前筛选范围'),status:draftStatus(d),phase:d.phase,run:d}));
    const records=(S.records||[]).map(d=>({key:'record:'+d.caseId,kind:'投放',title:'投放 ROI 异常',scope:rangeName(d.scope.start,d.scope.end)+' · '+(d.runPlan?lot(d.runPlan):'当前筛选范围'),status:stageStatus(null,d.status),phase:d.status,run:d}));
    const c=xs(), unique=new Map((c.saved||[]).map(r=>[r.id,r]));
    if(c.run)unique.set(c.run.id,{...c.run,phase:c.step});
    const channels=[...unique.values()].map(r=>({key:'channel:'+r.id,kind:'多源',title:r.result?.title||'多源渠道异常调查',scope:xDate(r.scope.start,r.scope.end)+' · '+xProd(r.scope.sku),status:stageStatus(r.phase,r.review),phase:r.review||r.phase||'inspect',run:r}));
    const m=invMemberState(), ms=invMemberStats();
    const member={key:'member',kind:'会员',title:'会员 7 日激活断层',scope:ms.total+' 条独立会员样本 · 7 日激活',status:stageStatus(S.ccMemberReview?'review':m.decision==='more'?'more':'inspect',m.decision),phase:m.decision==='approved'||m.decision==='rejected'?m.decision:m.decision==='more'?'more':S.ccMemberReview?'review':'inspect'};
    return [...a,...channels.filter(r=>!['approved','rejected'].includes(r.phase)),member,...records,...channels.filter(r=>['approved','rejected'].includes(r.phase))];
  };
  const closed=r=>['approved','rejected'].includes(r.phase);
  function previewModel(row){
    if(!row)return null;
    if(row.key==='member')return invMemberModel();
    if(row.key.startsWith('channel:')){
      const c=xs();if(c.run?.id!==row.run.id)return null;
      return invChannelModel();
    }
    if(row.key.startsWith('draft:')||row.key.startsWith('record:')){
      const d=row.run, patch={...d.scope,analysis:d.analysis,runPlan:d.runPlan,runMaterial:d.runMaterial,caseId:d.caseId,progress:d.progress,view:d.status?'result':d.phase==='review'?'review':'agent',decision:d.status||null,needsFollowup:d.needsFollowup,invCase:'campaign-workflow',invGraph:invNewGraphState()};
      const old=Object.fromEntries(Object.keys(patch).map(k=>[k,S[k]]));
      try{Object.assign(S,patch);return invCampaignModel();}finally{Object.assign(S,old);}
    }
    return null;
  }
  function miniGraph(model){
    if(!model)return '<div class="cc-graph-empty">打开案件查看已保存的证据关系。</div>';
    const maxX=Math.max(1,...model.nodes.map(n=>n.x+n.w)),maxY=Math.max(1,...model.nodes.map(n=>n.y+n.h));
    const p=new Map(model.nodes.map(n=>[n.id,{...n,cx:65+(n.y+n.h/2)/maxY*550,cy:36+(n.x+n.w/2)/maxX*160}]));
    const edges=model.edges.map(l=>{const a=p.get(l.from),z=p.get(l.to);if(!a||!z)return '';const x1=a.cx+43,x2=z.cx-43,m=(x1+x2)/2;return '<path d="M '+x1+' '+a.cy+' C '+m+' '+a.cy+', '+m+' '+z.cy+', '+x2+' '+z.cy+'" class="'+(l.pending?'cc-edge pending':'cc-edge')+'"/>';}).join('');
    const nodes=[...p.values()].map(n=>'<g class="cc-node '+(n.isGate?'gate':n.kind==='signal'?'signal':n.kind==='diagnosis'?'diagnosis':'')+'"><title>'+e(n.title)+'</title><rect x="'+(n.cx-43)+'" y="'+(n.cy-17)+'" width="86" height="34" rx="5"/><text x="'+n.cx+'" y="'+(n.cy+4)+'">'+e(short(n.title,7))+'</text></g>').join('');
    return '<svg class="cc-mini-svg" viewBox="0 0 700 230" role="img" aria-label="'+e(model.title)+'证据路径缩略图"><g>'+edges+nodes+'</g></svg>';
  }
  function ccKpis(){
    const [v,p]=compare();
    const values=[['投放 ROI',N(v.roi,2),change(v.roi,p.roi)],['投放花费',money(v.sp),change(v.sp,p.sp)],['归因成交额',money(v.gmv),change(v.gmv,p.gmv)],['支付转化率',Number.isFinite(v.cvr)?N(v.cvr*100,2)+'%':'无法计算',change(v.cvr,p.cvr)]];
    return '<div class="cc-kpis">'+values.map(([label,value,delta])=>'<div class="cc-kpi"><span>'+label+'</span><strong>'+e(value)+'</strong><small>'+e(pct(delta))+' <span>较前期</span></small></div>').join('')+'</div>';
  }
  function ccFocus(rows){
    const row=rows.find(r=>r.key.startsWith('draft:'))||rows.find(r=>r.key.startsWith('channel:')&&r.run.id===xs().run?.id&&!closed(r))||rows.find(r=>r.key==='member');
    const model=previewModel(row);
    const n=model?.nodes.length||0, count=model?.evidence.length||0;
    return '<section class="cc-card cc-focus"><div class="cc-card-head"><h2>调查焦点</h2>'+btn('全部案件 →','ccCenter')+'</div><div class="cc-focus-title"><div><strong>'+e(row.title)+'</strong><small>'+e(row.scope)+'</small></div><span class="cc-status">'+e(row.status)+'</span></div><button type="button" class="cc-graph-button" data-action="ccOpen" data-val="'+e(row.key)+'" aria-label="打开'+e(row.title)+'完整调查">'+miniGraph(model)+'</button><div class="cc-focus-foot"><span>'+ (model?n+' 个关系节点 · '+count+' 条证据记录':'已保存案件')+'</span>'+btn('打开调查 →','ccOpen',row.key,'primary')+'</div></section>';
  }
  function ccQueue(rows){
    const actionable=rows.filter(r=>['review','more'].includes(r.phase));
    const reviewed=rows.filter(r=>r.phase==='approved'&&r.kind!=='会员');
    const q=actionable.slice(0,3).map(r=>'<div class="cc-queue-row"><div><strong>'+e(r.title)+'</strong><small>'+e(r.status)+'</small></div>'+btn(r.phase==='review'?'签批 →':'补查 →','ccOpen',r.key)+'</div>');
    if(!q.length)q.push('<div class="cc-empty">当前没有待签批或待补查案件</div>');
    if(reviewed.length){const r=reviewed[0];q.push('<div class="cc-queue-row"><div><strong>'+e(r.title)+'</strong><small>已批准 · 可经营回看</small></div>'+btn('回看 →',r.kind==='投放'?'recordWatch':'ccWatch',r.run.caseId||r.run.id)+'</div>');}
    return '<section class="cc-card cc-queue"><div class="cc-card-head"><h2>决策队列</h2><span class="cc-count">'+actionable.length+'</span></div>'+q.join('')+'</section>';
  }
  function ccHome(){
    const shell=root.querySelector('.wb-shell'), pane=shell?.querySelector('[data-pane-key="home-overview"]');
    if(!pane)return;
    const old=pane.querySelector('.wb-homegrid'), chart=old?.querySelector('.roi-surface'), group=old?.querySelector('.wb-group');
    if(!chart||!old)return;
    const rows=caseRows(), wrap=document.createElement('div');
    wrap.className='cc-home';
    wrap.innerHTML=ccKpis()+'<div class="cc-home-main"><section class="cc-trends"><div class="cc-card-head"><h2>经营态势</h2>'+btn('投放分析 →','wbNavigate','roi')+'</div><div class="cc-chart-slot"></div><div class="cc-signals-slot"></div></section><div class="cc-right">'+ccFocus(rows)+ccQueue(rows)+'</div></div>';
    wrap.querySelector('.cc-chart-slot').append(chart);
    if(group){group.classList.add('cc-signals');wrap.querySelector('.cc-signals-slot').append(group);}
    else {const signalsTab=shell.querySelector('[data-pane-key="home-signals"] .wb-group');if(signalsTab){wrap.querySelector('.cc-signals-slot').append(signalsTab.cloneNode(true));}}
    old.replaceWith(wrap);
    const title=shell.querySelector('.page-title h1');if(title)title.textContent='经营指挥台';
    const tab=shell.querySelector('.wb-tab[data-val="overview"]');if(tab)tab.textContent='经营总览';
  }
  function ccCenterDraw(){
    const rows=caseRows(), counts={all:rows.length,active:rows.filter(r=>!closed(r)).length,review:rows.filter(r=>r.phase==='review').length,closed:rows.filter(closed).length};
    const visible=rows.filter(r=>ccFilter==='all'||ccFilter==='active'&&!closed(r)||ccFilter==='review'&&r.phase==='review'||ccFilter==='closed'&&closed(r));
    const shell=root.querySelector('.wb-shell');if(!shell)return;
    const h=shell.querySelector('.wb-toolbar'),deck=shell.querySelector('.wb-deck');
    if(!h||!deck)return;
    h.innerHTML='<div class="page-title"><div class="titlecopy"><h1>调查中心</h1></div><div class="cc-center-actions">'+btn('查看调查记录','wbNavigate','history')+btn('新建投放调查','wbNavigate','roi','primary')+'</div></div>';
    shell.querySelector('.wb-context')?.replaceChildren();
    const tabs=shell.querySelector('.wb-tabs');if(tabs){tabs.replaceChildren();tabs.classList.add('wb-one');}
    const pane=document.createElement('section');pane.className='wb-pane cc-center-pane';pane.setAttribute('aria-label','调查案件列表');
    pane.innerHTML='<div class="cc-center-summary">'+[['all','全部案件'],['active','进行中'],['review','待签批'],['closed','已结案']].map(([id,label])=>'<button class="cc-summary '+(ccFilter===id?'selected':'')+'" data-action="ccFilter" data-val="'+id+'" aria-pressed="'+(ccFilter===id)+'"><span>'+label+'</span><strong>'+counts[id]+'</strong></button>').join('')+'</div>'+
      '<section class="cc-card cc-case-list"><div class="cc-card-head"><h2>案件列表</h2>'+btn('多源渠道查证 →','wbNavigate','channels')+'</div><div class="cc-table-head"><span>案件 / 调查范围</span><span>来源</span><span>状态</span><span>操作</span></div>'+
      (visible.length?visible.map(r=>'<div class="cc-case-row"><div><strong>'+e(r.title)+'</strong><small>'+e(r.scope)+'</small></div><span>'+e(r.kind)+'</span><span class="cc-status '+(closed(r)?'closed':'')+'">'+e(r.status)+'</span>'+btn(closed(r)?'查看档案 →':r.phase==='review'?'人工签批 →':'打开调查 →','ccOpen',r.key)+'</div>').join(''):'<div class="cc-empty">当前筛选没有案件</div>')+'</section>';
    deck.replaceChildren(pane);shell.dataset.workView='center';
    document.querySelectorAll('nav [aria-current="page"]').forEach(n=>n.removeAttribute('aria-current'));
    document.querySelector('[data-wb-route="agent"]')?.setAttribute('aria-current','page');
  }
  function rememberMember(){
    if(invIsMember()&&['agent','review','result'].includes(S.view)){S.ccMemberReview=S.view==='review';saveSession();}
  }
  function leaveCase(){
    rememberMember();
    if(S.view!=='home')ccBaseAct('home');
  }
  function openCase(key){
    const row=caseRows().find(r=>r.key===key);if(!row)return;
    ccCenter=false;leaveCase();
    if(key==='member'){
      if(!invIsMember())invSwitchCase('member-activation');
      const m=invMemberState();
      S.view=['approved','rejected'].includes(m.decision)?'result':S.ccMemberReview?'review':'agent';
      S.review=S.view==='review';draw();return;
    }
    if(key.startsWith('draft:')){ccBaseAct('resume',row.run.caseId);return;}
    if(key.startsWith('record:')){
      const rec=row.run;invSetCase('campaign-workflow');applyRun(rec,'result');S.decision=rec.status;S.review=false;draw();return;
    }
    if(key.startsWith('channel:')){
      ccBaseAct('crossOpen',row.run.id);ccBaseAct('crossGraph');return;
    }
  }
  function caseHeader(){
    const crumb=root.querySelector('.inv-breadcrumb');
    if(crumb){
      const last=crumb.lastElementChild?.textContent||'案件详情';
      crumb.innerHTML=btn('← 调查中心','ccCenter')+'<b>/</b><span>'+e(last)+'</span>';
    }
    root.querySelector('.inv-avatar')?.remove();
  }
  draw=function(){
    ccBaseDraw();
    if(S.view==='home'){if(ccCenter)ccCenterDraw();else ccHome();}
    else if(['agent','review','result'].includes(S.view))caseHeader();
  };
  act=function(k,v=''){
    if(k==='ccCenter'||k==='wbNavigate'&&v==='agent'){
      if(!ccCenter){leaveCase();ccCenter=true;ccFilter='all';}draw();return;
    }
    if(k==='ccFilter'){if(['all','active','review','closed'].includes(v)){ccFilter=v;draw();}return;}
    if(k==='ccOpen'){openCase(v);return;}
    if(k==='ccWatch'){ccCenter=false;leaveCase();ccBaseAct('crossOpen',v);ccBaseAct('crossWatch');return;}
    if(k==='wbNavigate'&&v==='home'&&ccCenter){ccCenter=false;draw();return;}
    if(k==='wbNavigate'||k==='home'||k==='history')rememberMember();
    if(ccCenter){ccCenter=false;}
    return ccBaseAct(k,v);
  };
  document.body.classList.add('command-center-v2');
  const homeNav=document.querySelector('[data-wb-route="home"] span');if(homeNav)homeNav.textContent='经营指挥台';
  const agentNav=document.querySelector('[data-wb-route="agent"] span');if(agentNav)agentNav.textContent='调查中心';
  document.title='企业营销 Agent · 经营指挥台';
  draw();
})();
