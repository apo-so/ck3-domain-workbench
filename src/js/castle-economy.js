
(function(){
'use strict';
const R45=JSON.parse(document.getElementById('r45-data').textContent);
const ROM=['','I','II','III','IV','V'];
let castleLevel=1;

function isCharcoal(r){return !!(r&&String(r.chain||'').startsWith('charcoal_production'));}
function isSpice(r){return !!(r&&String(r.chain||'').startsWith('entrepot_aromatic_market'));}
function isCastlePage(){return view==='castle'||view==='court'||!!(D.annex&&D.annex[view]);}
function batchBanner(){return '<div class="r45-banner"><b>本批三场景按 Build 27064095 核对</b><span>其余页面沿用 r44（Build 26928163）</span></div>';}
function versionNote(){return '<p class="versionNote">原版 Florin 1.21.1 · 游戏构建 27064095 · 本批三场景已按新版核对；其余页面沿用 r44（26928163）。</p>';}
function money(v){
  const a=Math.abs(v);
  const r3=Math.round(a*1000)/1000;
  const d=Math.abs(r3-a)<1e-9?((Math.abs(Math.round(a*100)/100-a)<1e-9)?2:3):4;
  return (v>0?'+':'')+Number(v).toFixed(d)+'／月';
}
function chainName(id,fallback){
  if(String(id).startsWith('castle_training_grounds'))return '训练场';
  return fallback;
}
function ensureTrainingName(){
  for(const meta of Object.values(D.districts)){
    for(const c of meta.children||[]){
      if(String(c.id).startsWith('castle_training_grounds'))c.name='训练场';
    }
  }
  if(D.annex&&D.annex['castle_training_grounds_1'])titles['castle_training_grounds_1']='训练场';
  const chain=generalGraph&&generalGraph.chains&&generalGraph.chains['castle_training_grounds_1'];
  if(chain)for(const id of chain)if(titles[id])titles[id]='训练场';
}
ensureTrainingName();

/* ---------- 城堡地产区：等级切换 + 门槛表 ---------- */
const r45OrigDistrictSheet=districtSheet;
window.districtSheet=function(){
  if(activeDistrict!==castleDistrict)return r45OrigDistrictSheet();
  const d=D.districts[castleDistrict];
  const slots=R45.castle.levels[castleLevel-1].slots;
  const levelButtons=R45.castle.levels.map(x=>'<button type="button" class="r45-pill '+(x.level===castleLevel?'active':'')+'" data-r45-castle-level="'+x.level+'" aria-pressed="'+(x.level===castleLevel)+'">'+ROM[x.level]+'</button>').join('');
  const rows=R45.castle.chains.map(chain=>{
    const lv=(D.annex&&D.annex[chain.id]&&D.annex[chain.id][0])||{};
    const gates=lv.gates||[];
    const candidate=gates.filter(g=>g.phase==='候选条件').map(g=>g.text);
    const effective=gates.filter(g=>g.phase==='生效条件').map(g=>g.text);
    const build=gates.filter(g=>g.phase==='建造资格').map(g=>g.text);
    const minHost=chain.host;
    const met=minHost==null||castleLevel>=minHost;
    const hostText=minHost==null?'城堡 I 即可（无额外等级）':'城堡 '+ROM[minHost]+' 级';
    const hostState=minHost==null?'<span class="r45-ok">本级可用</span>':(met?'<span class="r45-ok">已达标</span>':'<span class="r45-bad">不足</span>');
    const candText=candidate.length?candidate.map(esc).join('；')+'<small>未输入时按待核</small>':'<span class="r45-muted">无额外候选条件</span>';
    let buildText='';
    if(!met)buildText='<span class="r45-bad">宿主等级不足</span>：需城堡 '+ROM[minHost]+' 级';
    else buildText='需 1 个空余附属槽；<b>剩余空槽未知</b>'+(build.length?'<small>'+build.map(esc).join('；')+'</small>':'');
    if(candidate.length)buildText='候选条件未满足时不会出现；'+buildText;
    const effText=effective.length?effective.map(esc).join('；'):'<span class="r45-muted">无额外生效条件</span>';
    const name=chainName(chain.id,chain.name);
    return '<tr>'+
      '<td data-label="附属建筑"><b>'+esc(name)+'</b></td>'+
      '<td data-label="最低宿主">'+esc(hostText)+'</td>'+
      '<td data-label="宿主">'+hostState+'</td>'+
      '<td data-label="候选条件">'+candText+'</td>'+
      '<td data-label="建造">'+buildText+'</td>'+
      '<td data-label="生效条件">'+effText+'</td>'+
      '<td data-label="详情">'+link(routeFor(keyFor(chain.id)),'进入 →')+'</td>'+
    '</tr>';
  }).join('');
  return batchBanner()+
    '<div class="workhead"><div><small>地产区划</small><h1>'+esc(d.name)+'</h1></div><div class="r45-levelpick" role="group" aria-label="所选城堡宿主等级">'+levelButtons+'</div></div>'+
    '<div class="statstrip"><span>所选宿主 <b>城堡 '+ROM[castleLevel]+'</b></span><span>该级附属槽 <b>'+slots+' 格</b></span><span>剩余空槽 <b>未知</b></span></div>'+
    '<p class="scopeNote">剩余空槽需要存档中的已有附属建筑；本页没有该输入，因此只判断宿主等级与静态条件，不判定“现在一定能建”。</p>'+
    card('主建筑',link(routeFor('castle'),esc(d.mainName)+' →'))+
    card('附属建筑门槛','<div class="tableScroll"><table class="r45-table"><thead><tr><th>附属建筑</th><th>最低宿主</th><th>宿主</th><th>候选条件</th><th>建造</th><th>生效条件</th><th>详情</th></tr></thead><tbody>'+rows+'</tbody></table></div>'+
      '<p class="scopeNote">候选、建造、生效是三件事。候选条件（誓言／共和）决定是否出现在菜单；建造还受宿主等级与空槽限制；生效条件（如信仰一致）在建成后检查。当前存档未输入时，带“待核”的行不能判定为可建。</p>')+
    versionNote();
};

/* ---------- 通用页头与条件卡 ---------- */
function generalHead(r,d){
  const n=r.n,rt=(level=n,section=r.section)=>generalRoute(r.district,r.chain,level,section);
  const host=D.districts[r.district],chain=generalGraph.chains[r.chain];
  const title=esc(treeHint(generalBareLevelName(d.name,n),e29VerifiedHint(r)));
  const cost=Object.entries(d.costs||{}).map(([k,v])=>esc(v)+' '+esc(k)).join('、')||'无明示基础造价';
  return '<div class="workhead"><div><small>'+link('district/'+r.district,esc(host.name))+'　›　'+(r.chain===(host.primary??host.main)?'主建筑':'附属建筑')+'</small><h1>'+title+' <i>'+ROM[n]+'</i></h1></div><div class="gradepick" role="group" aria-label="建筑等级">'+chain.map((_,i)=>'<a class="pill" aria-current="'+(i+1===n?'page':'false')+'" href="#'+esc(publicAlias.encode(rt(i+1)))+'" aria-label="'+title+' '+ROM[i+1]+' 级">'+ROM[i+1]+'</a>').join('')+'</div></div>'+
    '<div class="statstrip"><span>基础造价 <b>'+cost+'</b></span><span>工期 <b>'+esc(dR21Duration(d))+'</b></span><span>宿主 <b>'+esc(host.name)+'</b></span></div>'+
    '<nav class="readingTabs" aria-label="建筑详情"><a class="pill" aria-current="'+(r.section!=='rules'?'page':'false')+'" href="#'+esc(publicAlias.encode(rt(n,'overview')))+'">建筑概览</a><a class="pill" aria-current="'+(r.section==='rules'?'page':'false')+'" href="#'+esc(publicAlias.encode(rt(n,'rules')))+'">条件与供货</a></nav>';
}
function generalConditions(r,d){
  const gates=(d.gates||[]).map(g=>'<p><b>'+esc(g.phase)+'</b>　'+esc(g.text)+'</p>').join('');
  const gd=full.conditions.districts[r.district];
  const dg=(gd?.conditions||[]).filter(g=>g.text).map(g=>'<p><b>区划 · '+esc(g.phase)+'</b>　'+esc(g.text)+'</p>').join('');
  return card('建造与生效条件',(r.n===1?'<p>首建须有空余附属建筑槽。</p>':'<p>从本建筑 '+ROM[r.n-1]+' 级升级。</p>')+(gates+dg||'<p>原版定义未列出额外条件。</p>'),'buildGates');
}

/* ---------- 烧炭厂：税额计算 ---------- */
function ensureCharcoalTrial(d){
  const supply=(d.extra||[]).find(x=>x.kind==='供货'&&String(x.good||'').includes('木料'));
  if(supply&&!Number.isInteger(supply.times)){
    supply.times=1;
    supply.capStatus='no_explicit_multiplier';
    supply.r45Trial=true;
  }
}
function charcoalTaxInner(d){
  const n=(generalRequest&&generalRequest.n)||1;
  ensureCharcoalTrial(d);
  const lv=R45.charcoal.levels[n-1]||R45.charcoal.levels[0];
  const gov=[...picked].find(k=>k.startsWith('county-government:'));
  const tribal=!!gov&&['county-government:tribal_government','county-government:wanua_government'].includes(gov);
  const base=tribal?lv.baseTribal:lv.baseNonTribal;
  const per=tribal?lv.perTribal:lv.perNonTribal;
  const supply=(d.extra||[]).find(x=>x.kind==='供货'&&String(x.good||'').includes('木料'));
  const qty=supply?quantityOf(supply):0;
  const select=chooser(b19Role,'所属伯爵领持有者政体','请选择伯爵领持有者政体');
  if(!gov){
    return '<p class="r45-ask">请选择伯爵领持有者政体以计算税额。</p>'+select+
      '<p class="scopeNote">未选时税额未计算，不等于 0。下面两栏是原版条件对照，只能取其一。</p>'+
      govBranchPreview41(d);
  }
  const govLabel=D.choices[gov]?.name||gov;
  const buildCond=(full.conditions.buildings[d.id]?.conditions||[]).find(c=>c.phase==='建造资格');
  const distReq=(full.conditions.buildings[d.id]?.conditions||[]).find(c=>c.phase==='所需区划等级');
  return '<div class="r45-govline">所属伯爵领持有者政体：<b>'+esc(govLabel)+'</b> '+select+'</div>'+
    '<div class="r45-formula"><b>野地税合计 '+money(base+per*qty)+'</b> = 基础 <b>'+money(base)+'</b> + 供货 <b>'+money(per*qty)+'</b></div>'+
    '<p class="r45-input">本次投入 木料 '+(qty*(supply?supply.need:lv.need))+' 单位（'+qty+' 份；'+(n===1?'I 级工作台按 1 份试算':'本级最多 '+(supply?supply.times:lv.cap)+' 份')+'）</p>'+
    '<p class="scopeNote">基础部分已包含在合计内，不再另加。'+(n===1?' I 级原版没有填写可多份上限，1 份是工作台试算，不是引擎硬上限。':'')+'</p>'+
    '<p class="scopeNote"><b>建造资格（另查地产持有者）：</b>'+esc(R45.charcoal.buildCondition)+' 本页不判断存档。</p>'+
    (n>1&&distReq?'<p class="scopeNote"><b>所需区划等级：</b>'+esc(distReq.text)+'</p>':'');
}
function charcoalTaxCard(d){
  return card('野地税计算','<div data-r45-tax>'+charcoalTaxInner(d)+'</div>');
}
function charcoalDemandRow(supply,d){
  const n=(generalRequest&&generalRequest.n)||1;
  const lv=R45.charcoal.levels[n-1]||R45.charcoal.levels[0];
  const gov=[...picked].find(k=>k.startsWith('county-government:'));
  const tribal=!!gov&&['county-government:tribal_government','county-government:wanua_government'].includes(gov);
  const per=gov?(tribal?lv.perTribal:lv.perNonTribal):null;
  const qty=quantityOf(supply);
  const cap=supply.times;
  return '<section class="need" data-line="'+supply.line+'">'+
    '<div class="needhead"><h4>木料</h4><strong>'+(n===1?'工作台按单份试算 · 5 单位':'最多 '+cap+' 份 · '+(cap*supply.need)+' 单位')+'</strong></div>'+
    '<p>每份 '+supply.need+' 单位　此处地产 · '+link('effects/monthly_woodland_tax','野地税 ↗')+' '+(per==null?'<span class="r45-muted">政体未选，税额未计算</span>':money(per))+'</p>'+
    fillControl(supply,qty)+
    '<div class="actual">本次用货 '+(supply.need*qty)+' 单位 · 野地税 '+(per==null?'未计算':money(per*qty))+'</div>'+
  '</section>';
}
function charcoalResults(summaryOnly){
  const d=currentLevel();
  ensureCharcoalTrial(d);
  const supply=(d.extra||[]).find(x=>x.kind==='供货'&&String(x.good||'').includes('木料'));
  if(!supply)return '<p class="scopeNote">本级没有木料供货规则。</p>';
  if(summaryOnly)return '<p class="scopeNote">税额见上方“野地税计算”。</p>';
  return '<p class="scopeNote">上方合计已包含基础税与供货加成；下面只调整木料投入，不会再单独列一笔基础税。</p>'+
    charcoalDemandRow(supply,d)+
    '<p class="scopeNote">'+(d.id==='charcoal_production_1'?'I 级原版没有填写可多份上限，工作台按 1 份试算。':'本级按原版明确上限试算。')+'</p>';
}
function charcoalPage(r){
  const d=getGeneralLevel(r);
  if(!d)return r45OrigRenderGeneralBuilding(r);
  ensureCharcoalTrial(d);
  const head=generalHead(r,d),conditions=generalConditions(r,d),focus=r.focus?generalHitOrigin(r):'';
  if(r.section==='rules'){
    let rules=rulesForCastle();
    rules=rules.replace('<h2>条件与供货</h2>','<h2>条件与供货</h2>'+charcoalTaxCard(d));
    return batchBanner()+head+conditions+focus+rules+versionNote();
  }
  const supply=d.extra.find(x=>x.kind==='供货'&&x.good==='木料');
  const wood=supply?card('木料供货','<div data-charcoal-supply>'+charcoalDemandRow(supply,d)+'</div>'):'';
  return batchBanner()+head+conditions+focus+'<div class="deskgrid"><div>'+charcoalTaxCard(d)+'</div><div>'+wood+'</div></div>'+versionNote();
}

/* ---------- 香料货栈：默认满配 / 投入 / 上限 ---------- */
function spiceSupply(d){return (d.extra||[]).filter(r=>r.kind==='供货');}
function spiceMode(d){
  const s=spiceSupply(d);if(!s.length)return 'empty';
  const qs=s.map(r=>quantityOf(r));
  if(qs.every((q,i)=>q===s[i].times))return 'max';
  if(qs.every(q=>q===0))return 'zero';
  return 'custom';
}
function spiceBanner(d){
  d=d||currentLevel();
  const mode=spiceMode(d);
  const adjusted=spiceSupply(d).some(r=>fills.has(r45SpiceKey(r)));
  const text=mode==='max'?(adjusted?'当前满配 · 各项均已达到本级上限':'默认满配 · 各项按本级上限试算'):mode==='zero'?'当前四项供货已清零；基础售价修正仍生效':'当前按自定义投入试算（不是满配）';
  return '<p class="r45-banner-inline">'+text+'</p>';
}
function spiceTable(d){
  const rows=spiceSupply(d).map(r=>{
    const q=quantityOf(r),eff=(r.effects||[]).find(e=>String(e[0]).includes('_production_flat'));
    const k=eff?eff[0]:'',v=eff?eff[1]:0;
    const name=E[k]?E[k][0]:esc(r.good)+'转售';
    const linkText=link('effects/'+k,name+' ↗');
    return '<tr><td data-label="商品 / 转售效果">'+linkText+'<small>'+esc(r.good)+'</small></td>'+
      '<td data-label="当前投入">'+q+' 份 / '+(q*r.need)+' 单位</td>'+
      '<td data-label="每份用量">'+r.need+' 单位</td>'+
      '<td data-label="投入份数 / 本级上限"><div class="need spice-entry">'+fillControl(r,q)+
        '<small>本级最多 '+r.times+' 份</small></div></td>'+
      '<td data-label="当前转售量"><b>'+fmt(k,v*q)+'</b></td>'+
      '<td data-label="满配转售">'+fmt(k,v*r.times)+'</td></tr>';
  }).join('');
  return '<div class="tableScroll"><table class="r45-table"><thead><tr><th>商品 / 转售效果</th><th>当前投入</th><th>每份用量</th><th>投入份数 / 本级上限</th><th>当前转售量</th><th>满配转售</th></tr></thead><tbody>'+rows+'</tbody></table></div>';
}
function spiceToolbar(){return '<div class="r45-toolbar"><b>供货快捷操作</b><button type="button" data-r45-restore>恢复默认满配</button><button type="button" data-r45-zero>全部供货清零</button></div>';}
function spicePage(r){
  const d=getGeneralLevel(r);
  if(!d)return r45OrigRenderGeneralBuilding(r);
  const head=generalHead(r,d),conditions=generalConditions(r,d),focus=r.focus?generalHitOrigin(r):'';
  if(r.section==='rules'){
    let rules=rulesForCastle();
    const toolbar=spiceToolbar();
    rules=rules.replace('<h2>条件与供货</h2>','<h2>条件与供货</h2><div data-r45-spice-banner>'+spiceBanner(d)+'</div>'+toolbar);
    return batchBanner()+head+conditions+focus+rules+versionNote();
  }
  const basic=card('基础效果',(d.base||[]).map(([k,v,scope])=>row(k,v,scope)).join('')+'<p class="scopeNote">上述售价修正单独生效，不随供货份数变化；它不是转售量。</p>');
  const table=card('商品转售与供货','<div data-r45-spice-banner>'+spiceBanner(d)+'</div>'+spiceToolbar()+'<div data-spice-table>'+spiceTable(d)+'</div><p class="scopeNote">表中为本次投入对应的转售数量。'+link(generalRoute(r.district,r.chain,r.n,'rules'),'调整条件与供货 →')+'</p>');
  return batchBanner()+head+conditions+focus+basic+table+versionNote();
}
function r45SpiceKey(r){return 'r45-spice-'+generalRequest.chain+'-'+generalRequest.n+'-'+(r.line||r.good);}
function r45SupplyKey(r){return isSpice(generalRequest)?r45SpiceKey(r):ruleKey(r);}
const r45OrigFillControl=fillControl;
window.fillControl=function(r,qty){
  if(!isSpice(generalRequest))return r45OrigFillControl(r,qty);
  const key=r45SpiceKey(r),id='fill-'+key;
  function step(delta,label,symbol,disabled){
    return '<button type="button" data-step="'+delta+'" aria-label="'+label+esc(r.good)+'一份"'+(disabled?' disabled':'')+'>'+symbol+'</button>';
  }
  const options=Array.from({length:r.times+1},(_,i)=>option(String(i),i+' 份',i===qty)).join('');
  const steps=r.times<=5?Array.from({length:r.times+1},(_,i)=>i):[0,1,Math.floor(r.times/2),r.times];
  const choices=steps.map(i=>'<button type="button" data-portion="'+i+'" aria-pressed="'+(i===qty)+'">'+(i*r.need)+'</button>').join('');
  const quick='<div class="quickAmounts"><span>快捷用量（单位）</span><div class="choice" role="group" aria-label="'+esc(r.good)+'快捷用量">'+choices+'</div></div>';
  return quick+'<div class="fillControl"><label for="'+id+'">本次满足</label>'+step(-1,'减少','−',qty===0)+'<select id="'+id+'" data-fill="'+key+'" aria-label="'+esc(r.good)+'本次满足份数">'+options+'</select>'+step(1,'增加','＋',qty===r.times)+'</div>';
};
const r45OrigQuantityOf=quantityOf;
window.quantityOf=function(r){
  if(!isSpice(generalRequest))return r45OrigQuantityOf(r);
  return fills.get(r45SpiceKey(r))??r.times;
};

/* ---------- 覆写渲染与情景刷新 ---------- */
const r45OrigRenderGeneralBuilding=renderGeneralBuilding;
window.renderGeneralBuilding=function(r){
  if(isCharcoal(r))return charcoalPage(r);
  if(isSpice(r))return spicePage(r);
  return r45OrigRenderGeneralBuilding(r);
};
const r45OrigBuildingSheet=buildingSheet;
window.buildingSheet=function(){
  const html=r45OrigBuildingSheet();
  return isCastlePage()&&view!==tgKey?batchBanner()+html:html;
};
const r45OrigSource=source;
window.source=function(){
  const html=r45OrigSource.apply(this,arguments);
  return isCastlePage()?html.replace('游戏构建 '+D.build,'游戏构建 27064095 · 本批三场景按新版核对'):html;
};
const r45OrigFilters=filters;
window.filters=function(){
  let html=r45OrigFilters();
  if(isSpice(generalRequest)){
    html=html.replace('<button type="button" id="clearScenario">重置条件与全部供货</button>','');
  }
  return html;
};
const r45OrigGovernmentalFilter=b19CountyGovFilter;
window.b19CountyGovFilter=function(){
  if(isCharcoal(generalRequest))return '';
  return r45OrigGovernmentalFilter();
};
const r45OrigScenarioResults=scenarioResults;
window.scenarioResults=function(summaryOnly,productionSnapshot){
  if(isCharcoal(generalRequest))return charcoalResults(summaryOnly);
  return r45OrigScenarioResults.apply(this,arguments);
};
const r45OrigRefreshScenario=refreshScenario;
window.refreshScenario=function(){
  if(view===tgKey)return tgRefresh();
  normalizeFills();
  if(view==='court'){const el=$('supplyResult');if(el)el.innerHTML=courtDemand();return;}
  const box=$('scenarioResults');
  if(box)box.innerHTML=scenarioResults();
  document.querySelectorAll('[data-group]').forEach(el=>{
    const v=choicesIn(el.dataset.group).find(([id])=>picked.has(id))?.[0]||'';
    if(el.value!==v)el.value=v;
  });
  document.querySelectorAll('[data-flag]').forEach(el=>el.checked=picked.has(el.dataset.flag));
  const presetEl=$('preset');if(presetEl)presetEl.value=preset;
  const scaleEl=$('scale');if(scaleEl)scaleEl.value=scale;
  if(isCharcoal(generalRequest))document.querySelectorAll('[data-r45-tax]').forEach(el=>el.innerHTML=charcoalTaxInner(currentLevel()));
  const woodBox=document.querySelector('[data-charcoal-supply]');
  if(woodBox){
    const d=currentLevel(), supply=d.extra.find(x=>x.kind==='供货'&&x.good==='木料');
    if(supply)woodBox.innerHTML=charcoalDemandRow(supply,d);
  }
  const table=document.querySelector('[data-spice-table]');
  if(table)table.innerHTML=spiceTable(currentLevel());
  document.querySelectorAll('[data-r45-spice-banner]').forEach(el=>el.innerHTML=spiceBanner(currentLevel()));
};

/* ---------- 搜索旧名“操练场” ---------- */
const r45OrigTreeItems=treeItems;
window.treeItems=function(){
  const q=searchText[directoryPage].trim();
  if(q==='操练场'){
    const old=searchText[directoryPage];
    searchText[directoryPage]='训练场';
    try{return r45OrigTreeItems();}finally{searchText[directoryPage]=old;}
  }
  return r45OrigTreeItems();
};

/* ---------- 交互 ---------- */
document.addEventListener('click',ev=>{
  const lv=ev.target.closest('[data-r45-castle-level]');
  if(lv){castleLevel=Number(lv.dataset.r45CastleLevel);paint();return;}
  if(ev.target.closest('[data-r45-restore]')){
    const d=currentLevel();
    for(const r of d.extra||[])if(r.kind==='供货')fills.set(r45SupplyKey(r),r.times);
    refreshScenario();return;
  }
  if(ev.target.closest('[data-r45-zero]')){
    const d=currentLevel();
    for(const r of d.extra||[])if(r.kind==='供货')fills.set(r45SupplyKey(r),0);
    refreshScenario();return;
  }
});

document.addEventListener('change',ev=>{
  const el=ev.target;
  if(!el.dataset.group||el.closest('.scenario'))return;
  for(const [id] of Object.entries(D.choices).filter(([,c])=>c.category===el.dataset.group))picked.delete(id);
  if(el.value)picked.add(el.value);
  if(el.dataset.group==='文化支柱')preset='';
  refreshScenario();
});

sync();
})();

