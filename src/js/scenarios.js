const nativeScenario={picked,preset,scale,fills};
let activeScenario=nativeScenario;
function useScenarioForRoute(request){
 let next=nativeScenario;
 if(request){
  const key=JSON.stringify([request.district,request.chain]);
  if(!generalScenarios.has(key))generalScenarios.set(key,{picked:new Set(),preset:'',scale:1,fills:new Map()});
  next=generalScenarios.get(key);
 }
 if(next===activeScenario)return;
 Object.assign(activeScenario,{picked,preset,scale,fills});
 activeScenario=next;({picked,preset,scale,fills}=activeScenario);
}
const byName=(a,b)=>a[1].name.localeCompare(b[1].name,'zh-CN');
const choicesIn=group=>Object.entries(D.choices).filter(([id,v])=>v.category===group&&choiceAvailableOnThisPage(id)).sort(byName);
function option(id,label,active){return '<option value="'+esc(id)+'"'+(active?' selected':'')+'>'+esc(label)+'</option>'}
function chooser(group,label,empty){
 return '<label>'+label+'<select data-group="'+group+'">'+option('',empty,false)+choicesIn(group).map(([id,v])=>option(id,v.name,picked.has(id))).join('')+'</select></label>';
}
function checks(group){
 return choicesIn(group).map(([id,v])=>'<label class="flag"><input type="checkbox" data-flag="'+id+'" '+(picked.has(id)?'checked':'')+'>'+esc((group==='革新'||group==='信条'?group+' · ':'')+v.name)+'</label>').join('');
}
function filters(){
 const native=Object.entries(D.cultures).sort(byName).map(([id,v])=>option(id,v.name,id===preset)).join('');
 return '<div class="filters"><div class="filterHead"><h3>我的条件</h3><button type="button" id="clearScenario">重置条件与全部供货</button></div><div class="fields"><label>聚落规模<select id="scale">'+Array.from({length:10},(_,i)=>option(String(i+1),String(i+1),scale===i+1)).join('')+'</select></label>'+chooser('地形','地形','其他地形')+'</div>'+checks('沿海')+
 '<label>按文化名载入<select id="preset">'+option('','自选组合',!preset)+native+'</select></label><small>载入原版基础支柱与传统，DLC 分支取回退项；可按存档调整。</small>'+chooser('文化支柱','文化支柱','其他支柱')+
 '<fieldset><legend>文化传统 · 可多选</legend><div class="flags">'+checks('传统')+'</div></fieldset><div class="fields">'+chooser('dietary_restrictions','饮食教义','无相关限制')+chooser('alcohol_restrictions','饮酒教义','无相关限制')+'</div>'+chooser('政体','政体','其他政体')+b19CountyGovFilter()+e26CountyDynastyFilter()+additionalGeneralFilters()+generalPotentialFilter()+'<div class="flags">'+checks('革新')+checks('信条')+'</div></div>';
}
function matches(r){
 if((r.aR26Terrain||r.c29Hills||r.c30Guide)&&[...picked].filter(id=>D.choices[id]?.category==="地形").length!==1)return false;
 return (!r.scale||r.scale===scale)&&r.tests.every(t=>b19TestMatch(t,picked));
}
function reason(r){
 return r.tests.map(t=>{
  const names=(t.exclude?t.ids:t.ids.filter(id=>picked.has(id))).map(id=>D.choices[id].name);
  return t.exclude?'未采用'+names.map(n=>'「'+n+'」').join('、'):names.join(' / ');
 }).join(' · ');
}
function sumAdd(map,key,v){map.set(key,(map.get(key)||0)+v)}
const ruleKey=r=>view==='castle_training_grounds_1'&&r.good==='马'?view+'-马':view==='general'?'g-'+encodeURIComponent(JSON.stringify([generalRequest.district,generalRequest.chain,r.fillIdentity||['level-only',generalRequest.n,r.line,r.identity]])):view+'-'+r.good+'-'+r.tests.map(t=>(t.exclude?'no':'yes')+t.ids.join('.')).join(':');
function quantityOf(r){return fills.get(ruleKey(r))??r.times}
function normalizeFills(){
 for(const r of currentLevel().extra){
  if(r.kind!=='供货'||castleSupplyHasNoCap(r)||(view==='general'&&!usableRule(r))||(r.scale&&r.scale!==scale))continue;
  const key=ruleKey(r);
  if(fills.has(key))fills.set(key,Math.min(fills.get(key),r.times));
 }
}
function fillControl(r,qty){
 const key=ruleKey(r), id='fill-'+key;
 function step(delta,label,symbol,disabled){
  return '<button type="button" data-step="'+delta+'" aria-label="'+label+esc(r.good)+'一份"'+(disabled?' disabled':'')+'>'+symbol+'</button>';
 }
 const options=Array.from({length:r.times+1},(_,i)=>option(String(i),i+' 份',i===qty)).join('');
 const steps=r.times<=5?Array.from({length:r.times+1},(_,i)=>i):[0,1,Math.floor(r.times/2),r.times];
 const choices=steps.map(i=>'<button type="button" data-portion="'+i+'" aria-pressed="'+(i===qty)+'">'+(i*r.need)+'</button>').join('');
 const quick='<div class="quickAmounts"><span>快捷用量（单位）</span><div class="choice" role="group" aria-label="'+esc(r.good)+'快捷用量">'+choices+'</div></div>';
 return quick+'<div class="fillControl"><label for="'+id+'">本次满足</label>'+step(-1,'减少','−',qty===0)+'<select id="'+id+'" data-fill="'+key+'" aria-label="'+esc(r.good)+'本次满足份数">'+options+'</select>'+step(1,'增加','＋',qty===r.times)+'</div>';
}
const c37SupplyConvention=r=>r.kind==='供货'&&r.capStatus==='no_explicit_multiplier'&&r.times===1&&!r.cR20Guide&&!r.nativeCapMode;
const c37CapLabel='工作台按单份试算';
function demandRow(r){
  const cR20Info=r.cR20Guide?'<p class="scopeNote">'+esc(cR20GuideNote)+(r.cR20Guide.capDeclared===null?' 一级单份仅为工作台试算规则，原版未写份数上限。':'')+'</p>':'';
  const cR16Info=r.cR16HorseState==='not_applied'?'<p class="scopeNote">'+esc(cR16HorseNote)+'</p>':'';
  const cR15Info=(r.cR15State==='unknown'?'<p class="scopeNote">'+esc(cR15StateNote)+'</p>':'')+cR16Info;
  if(r.cR15State==='unknown'&&!r.effects.length)return '<section class="need" data-line="'+r.line+'"><div class="needhead"><h4>'+esc(r.good)+'</h4><strong>政体未确认</strong></div><p>每份 '+r.need+' 单位；此条没有可独立试算的无条件收益。</p>'+cR15Info+'</section>';
  if(castleSupplyHasNoCap(r))return '<section class="need" data-line="'+r.line+'"><div class="needhead"><h4>'+esc(r.good)+'</h4><strong>上限未能静态确认</strong></div><p>'+esc(reason(r))+'</p>'+cR15Info+cR20Info+'<div class="each">每份 '+r.need+' 单位　'+r.effects.map(([k,v,scope])=>esc(scope)+' · '+link('effects/'+k,E[k][0])+' '+cR20RowFmt(r,k,v)).join('；')+'</div><p class="scopeNote">原版没有填写份数上限。这条保留每份效果，不计入试算总计、满配或本次供货。</p></section>';
  const cap=r.times,qty=quantityOf(r),c37Trial=view==='general'&&c37SupplyConvention(r);
  return '<section class="need" data-line="'+r.line+'"><div class="needhead"><h4>'+esc(r.good)+'</h4><strong>'+(r.nativeCapMode==='court_trial'?'0／5 单位试算':((c37Trial?c37CapLabel:'最多 '+cap+' 份')+' · '+(cap*r.need)+' 单位'))+'</strong></div><p>'+esc(reason(r))+'</p>'+cR15Info+cR20Info+'<div class="each">每份 '+r.need+' 单位　'+r.effects.map(([k,v,scope])=>esc(scope)+' · '+link('effects/'+k,E[k][0])+' '+cR20RowFmt(r,k,v)).join('；')+'</div><div class="cap">'+(r.nativeCapMode==='court_trial'?'投入 5 单位试算 ':r.cR20Guide?'参考上限时 ':c37Trial?'按单份试算 ':'满配 ')+r.effects.map(([k,v])=>E[k][0]+' <b>'+cR20RowFmt(r,k,v*cap)+'</b>').join(' · ')+'</div>'+fillControl(r,qty)+'<div class="actual">本次用货 '+(r.need*qty)+' 单位 · '+r.effects.map(([k,v])=>E[k][0]+' '+cR20RowFmt(r,k,v*qty)).join('、')+'</div></section>'
}
function c30GuideNote(r){return r.effects.map(([k,v])=>'<p class="scopeNote"><b>攻略口径试算</b> '+link('effects/'+k,E[k][0])+' '+esc(cR20SignedValue(v))+'；不并入已核小计，非游戏实测。</p>').join('')}
const r43ResaleKeys=/* @json compact rules/r43ResaleKeys.json */ null;
function r43ResaleOverview(d,snapshot){
 const keys=r43ResaleKeys[d.id];if(!keys)return "";const eligible=new Set(keys.map(x=>x.join("|")));
 const rows=snapshot.filter(([k,v,s,stage,input])=>stage==="当前供货"&&v>0&&input&&eligible.has(input.line+"|"+k)).map(([k,v,s,stage,input])=>row(k,v,s)+"<p>本次投入："+esc(input.good)+" "+esc(input.qty*input.need)+" 单位（"+esc(input.qty)+" 份）</p>").join("");
 return rows?card("商品转售量",rows+"<p>按当前供货试算；这是同一种商品的转售，不是新增生产，也不代表已售出或已获利。</p>","resaleBrief"):"";
}
function a45IsProduction(k){return /^trade_(good|category)_.+_production_(add|mult)$/.test(k);}
function a45ProductionOverview(d,snapshot){
 const cols=new Map(), inputs=new Map();
 function record(k,v,scope,stage,input){
  if(!a45IsProduction(k)||!isNumeric(v)||v===0||!Object.hasOwn(E,k))return;
  const id=stage+'|'+(k.endsWith('_add')?'固定数量':'产量倍率');
  if(!cols.has(id))cols.set(id,new Map());sumAdd(cols.get(id),scope+'|'+k,v);if(input){const key=scope+'|'+k;if(!inputs.has(key))inputs.set(key,[]);inputs.get(key).push(input);}
 }
 for(const [k,v,s] of d.base)record(k,v,s,'基础效果');
 for(const [k,v,s,stage,input] of snapshot)record(k,v,s,stage,input);
 const names=['基础效果','当前条件','当前供货'], units=['固定数量','产量倍率'];
 const groups=names.flatMap(stage=>units.map(unit=>{
  const cur=cols.get(stage+'|'+unit);if(!cur)return '';
  const rows=[...cur].filter(([,v])=>v!==0).map(([id,v])=>{const [scope,k]=id.split('|');const trace=stage==='当前供货'?(inputs.get(id)||[]):[];return row(k,v,scope)+(trace.length?'<p class="scopeNote">本次投入：'+trace.map(q=>esc(q.good)+' '+esc(q.need*q.qty)+' 单位（'+esc(q.qty)+' 份）').join('；')+'</p>':'');}).join('');
  return rows?'<div class="rule"><b>'+stage+' · '+unit+'</b>'+rows+'</div>':'';
 })).join('');
 return groups?card('商品产出与产量修正',groups+'<p class="scopeNote">基础效果和当前试算分列；固定数量与倍率不能相加。不代表市场实际结算。</p>','productionBrief'):'';
}
function scenarioResults(summaryOnly=false,productionSnapshot=null){
 const active=currentLevel().extra.filter(r=>(view!=='general'||usableRule(r))&&matches(r)).map(r=>cR15ScenarioSupply(r,picked)), demands=active.filter(r=>r.kind==='供货'), direct=active.filter(r=>r.kind!=='供货');
 const goods=new Map(),totals=new Map(),cR20Totals=new Map();
 function addEffect(k,v,scope,stage,input){sumAdd(totals,scope+'|'+k,v);if(productionSnapshot&&(a45IsProduction(k)||/^trade_good_.+_production_flat$/.test(k)))productionSnapshot.push([k,v,scope,stage,input]);}
 for(const r of direct)for(const [k,v,scope] of r.effects)if(r.c32GuideTrial)sumAdd(cR20Totals,scope+'|'+k,v);else addEffect(k,v,scope,'当前条件');
 for(const r of demands){
  if(castleSupplyHasNoCap(r)||(r.cR15State==='unknown'&&!r.effects.length))continue;
  const qty=quantityOf(r);
  sumAdd(goods,r.good,r.need*qty);
  for(const [k,v,scope] of r.effects)if(r.cR20Guide?.effects[k])sumAdd(cR20Totals,scope+'|'+k,v*qty);else addEffect(k,v*qty,scope,'当前供货',{good:r.good,need:r.need,qty,line:r.line});
 }
 const names=[...picked].map(id=>D.choices[id].name),summary=(preset?D.cultures[preset].name+' · ':'')+'规模 '+scale+(names.length?' · '+names.join('、'):' · 未选择附加条件');
 const chips=[...totals].map(([id,v])=>{const [scope,k]=id.split('|');return '<a class="total" href="#'+esc(publicAlias.encode('effects/'+k))+'"><span>'+esc(scope)+' · '+E[k][0]+'</span><b>'+fmt(k,v)+'</b></a>'}).join('');
 const cR20Chips=[...cR20Totals].map(([id,v])=>{const [scope,k]=id.split('|');return '<a class="total" href="#'+esc(publicAlias.encode('effects/'+k))+'"><span>'+esc(scope)+' · '+esc(E[k][0])+'</span><b>'+cR20SignedValue(v)+'</b></a>'}).join('');
 const cR20Section=cR20Chips?'<div class="totals"><b>攻略显示口径试算</b> '+cR20Chips+'</div><p class="scopeNote">'+'采用与游戏脚本对象和值核对一致的 B 站攻略显示口径；与已核小计分开，不代表游戏实测。'+'</p>':'';
 const potentialSummary=summaryOnly?'':potentialMatchNote(currentLevel());
 const goodsText=[...goods].map(([good,n])=>esc(good)+' <b>'+n+'</b>').join('　');
 const note=view==='general'?uncomputedNote(currentLevel())+cR19CeremonyStatus(currentLevel())+(summaryOnly&&demands.some(r=>r.cR15State==='unknown')?'<p class="scopeNote">当前小计仅含可确认的供货收益；所属伯爵领持有者的政体未确认，相关税收未计入。</p>':''):'';
 const summaryHtml='<div class="resultHead"><div>'+(summaryOnly?'':'<h3>当前条件效果</h3>')+'<p>'+esc(summary)+'</p></div></div><div class="totals">'+(view==='general'?'<b>已核可计算小计</b> ':'')+(chips||(cR20Chips?'当前没有纳入已核小计的额外加值；下方另列攻略试算':note?'暂无可确认加值；未计算项不等于零':'当前可计算项目没有额外加值'))+'</div>'+cR20Section+note+potentialSummary+(goodsText?'<div class="used">本次用货　'+goodsText+'</div>':'');
 if(summaryOnly)return summaryHtml;
 const demandsHtml=demands.map(demandRow).join('');
 return summaryHtml+'<p class="scopeNote">'+(view==='general'?'小计只包含可核规则和已满足份数，其他见条件分支。':'合计包含已满足的供货份数与当前条件效果。')+'</p><h3 class="subhead">当前适用的供货规则 <small>'+demands.length+' 条'+(demands.some(castleSupplyHasNoCap)?'，其中 '+demands.filter(castleSupplyHasNoCap).length+' 条上限未确认、未计入小计':'')+'</small></h3>'+demandsHtml+
 (direct.length?'<h3 class="subhead">同时生效的条件效果</h3>'+direct.map(r=>'<div class="direct"><b>'+esc(reason(r))+'</b>'+(r.c32GuideTrial?c30GuideNote(r):r.effects.map(([k,v,scope])=>row(k,v,scope)).join(''))+'</div>').join(''):'');
}
function rulesForCastle(){
 return '<section class="scenario"><h2>条件与供货</h2><button class="filterToggle" aria-expanded="'+editing+'" type="button">编辑条件</button><div class="scenarioGrid '+(editing?'editing':'')+'">'+filters()+'<div id="scenarioResults" aria-live="polite">'+scenarioResults()+'</div></div></section>';
}
function refreshScenario(){
 normalizeFills();
 if(view==='court'){
  $('supplyResult').innerHTML=courtDemand();
  return;
 }
 $('scenarioResults').innerHTML=scenarioResults();
 document.querySelectorAll('[data-group]').forEach(el=>el.value=choicesIn(el.dataset.group).find(([id])=>picked.has(id))?.[0]||'');
 document.querySelectorAll('[data-flag]').forEach(el=>el.checked=picked.has(el.dataset.flag));
 $('preset').value=preset;$('scale').value=scale;
}
document.addEventListener('change',ev=>{
 const el=ev.target;if(!el.closest('.scenario')&&!el.dataset.fill)return;
 if(el.id==='scale')scale=Number(el.value);
 if(el.id==='preset'){
  preset=el.value;
  for(const id of [...picked])if(['传统','文化支柱'].includes(D.choices[id].group))picked.delete(id);
  for(const id of D.cultures[preset]?.ids||[])picked.add(id);
 }
 if(el.dataset.group){
  for(const [id] of (view==='general'?Object.entries(D.choices).filter(([,c])=>c.category===el.dataset.group):choicesIn(el.dataset.group)))picked.delete(id);
  if(el.value)picked.add(el.value);
  if(el.dataset.group==='文化支柱')preset='';
 }
 if(el.dataset.flag){const id=el.dataset.flag;if(el.checked)picked.add(id);else picked.delete(id);if(D.choices[id].group==='传统')preset=''}
 if(el.dataset.fill)fills.set(el.dataset.fill,Number(el.value));
 refreshScenario();
 if(el.dataset.fill)document.querySelector('[data-fill="'+el.dataset.fill+'"]').focus({preventScroll:true});
});
document.addEventListener('click',ev=>{if(ev.target.closest('#clearScenario')){picked.clear();fills.clear();preset='';scale=1;refreshScenario()}});


document.addEventListener('click',ev=>{
 const quick=ev.target.closest('[data-portion]');
 if(quick){
  const select=quick.closest('.need').querySelector('select[data-fill]');
  select.value=quick.dataset.portion;
  select.dispatchEvent(new Event('change',{bubbles:true}));
  document.getElementById(select.id).closest('.need').querySelector('[data-portion="'+quick.dataset.portion+'"]').focus({preventScroll:true});
  return;
 }
 const button=ev.target.closest('button[data-step]');
 if(!button || button.disabled)return;
 const select=button.parentElement.querySelector('select');
 const id=select.id;
 select.selectedIndex=Math.min(select.length-1,Math.max(0,select.selectedIndex+Number(button.dataset.step)));
 select.dispatchEvent(new Event('change',{bubbles:true}));
 const next=document.getElementById(id).parentElement.querySelector('[data-step="'+button.dataset.step+'"]');
 if(!next.disabled)next.focus({preventScroll:true});
});

function evidence(kind,n,d){
 const pos='<div class="gate"><em>游戏面板</em>伯爵领建造面板读取当前造价、工期；资源需求栏有商品与满足情况。本页列原版基础造价与工期。界面位置依据原版 GUI 定义。</div>';
 return details('游戏提示与完工效果',pos+completion(d,n),'other')+
  '<div class="end">'+source()+'<p>供货试算仅按满足的整份数换算。</p></div>';
}
function records(){
 const hits=[];
 for(const kind of ['castle','court'])D[kind].forEach((d,i)=>{
  const n=i+1;
  const put=(k,v,context)=>hits.push({kind,n,k,v,context});
  for(const [k,v] of Object.entries(d.base))put(k,v,k==='monthly_control_change_when_below_baseline_add'?'低于基准值时 · 此处地产':'地产基础效果');
  if(kind==='court'){
   put(fabricKey,d.bonus,('每 '+d.need+' 单位一份，'+(i===0?'0／5 单位试算，'+castleSupplyTrialNote:'最多 '+amount(d)+' 份，满配 '+points(d.bonus*amount(d)))));
   put('trade_category_fabrics_sell_price_mult',d.price,'所属市场 · 法庭生效时');
  }else{
   for(const r of d.extra)for(const [k,v,scope] of r.effects)put(k,v,scope+' · '+r.cond+(r.kind==='供货'?castleSupplyBoundaryText(r,k,v):'')+(r.scale?' · 规模 '+r.scale:''));
   put('parochial_opinion',d.opinion.value,'完工 · 本乡本土封臣，'+d.opinion.years+' 年内衰减');
   if(d.oathAttempts)put('oath_build',d.oathAttempts,'首建完工 · 需发展领地修正及地产区划');
  }
 });
 for(const [kind,levels] of Object.entries(D.annex)){
  if(kind===courtRoot)continue;
  levels.forEach((d,i)=>{
   for(const [k,v,scope] of d.base)hits.push({kind,n:i+1,k,v,context:scope+' · 基础效果'});
   for(const r of d.extra)for(const [k,v,scope] of r.effects)hits.push({kind,n:i+1,k,v,context:scope+' · '+r.cond+(r.kind==='供货'?castleSupplyBoundaryText(r,k,v):'')});
  });
 }
 return hits;
}
const aR26TerrainOptions={"hills":"丘陵","desert":"沙漠","drylands":"旱地"};
const aR26TerrainPick=Object.fromEntries(Object.entries(aR26TerrainOptions).map(([k,name])=>{const existing=Object.entries(D.choices).filter(([,x])=>x.category==="地形"&&x.name===name);const id=existing[0]?.[0]||"a26_terrain_"+k;if(!existing.length)D.choices[id]={name,group:"地形",category:"地形"};return [k,id];}));
