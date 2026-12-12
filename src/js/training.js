const tgKey='castle_training_grounds_1',tgArt=/* @json compact split-icons.json */ null;
let tgMode='keep';
const tgImg=k=>'<img alt="" src="'+tgArt[k]+'">',tgPct=x=>signed(x*100)+'%',tgMoney=x=>num(x)=== '0'?'0 金':signed(x)+' 金',tgLink=(k,label)=>link('effects/'+k,label+' ↗','tgLink');
const tgRules=d=>d.extra.filter(r=>r.kind==='供货'&&matches(r)),tgNames=d=>d.extra.find(r=>r.good==='马'&&!r.tests[0].exclude).tests[0].ids;
function tgRecord(d,inventory){
 const rules=tgRules(d),values=new Map(),use={};
 function add(k,v){sumAdd(values,k,v)}
 for(let [k,v] of d.base)add(k,v);
 for(let r of d.extra.filter(matches)){
  let q=1;if(r.good){
   q=inventory==='max'?r.times:inventory?Math.min(r.times,Math.floor((inventory[r.good]||0)/r.need)):quantityOf(r);
   use[r.good]=q*r.need;
  }
  for(let [k,v] of r.effects)add(k,v*q)
 }
 const get=k=>values.get(k)||0;
 function unit(id){
  const k='stationed_'+id+'_';
  return [get('stationed_maa_damage_mult')+get(k+'damage_mult'),get('stationed_maa_toughness_mult')+get(k+'toughness_mult'),get(k+'maintenance_high_modifier')]
 }
 return {use,get,rules,unit,ele:rules.some(r=>r.good==='象牙'),horse:rules.find(r=>r.good==='马').effects.length>3}
}
const tgOn=(key,name)=>'<label class="tgFlag"><input type="checkbox" data-flag="'+key+'" '+(picked.has(key)?'checked':'')+'>'+esc(name)+'</label>';
function tgFilters(d,n,s,expanded){
 const names=tgNames(d),chosen=names.filter(k=>picked.has(k)),culture=Object.entries(D.cultures).sort(byName).map(([k,x])=>option(k,x.name,preset===k)).join('');
 const flags=names.map(k=>tgOn(k,D.choices[k].name)).join('');
 const advanced=()=>{const t=document.createElement('template');t.innerHTML=filters();const f=t.content;
  f.querySelector('#preset')?.closest('label').remove();f.querySelector('.filters>small')?.remove();
  for(let el of f.querySelectorAll('[data-flag]'))if([...names,'innovation_elephantry'].includes(el.dataset.flag))el.closest('label').remove();
  f.querySelector('.filterHead h3')?.remove();
  return '<details id="tgAdvanced" class="tgExp"><summary>其他城堡共用条件 · 不改变训练场收益</summary>'+t.innerHTML+'</details>'};
 return '<div class="tgFilters"><div class="tgTop"><label class="tgPreset">文化<select id="preset" aria-label="按文化名载入">'+option('','自选组合',!preset)+culture+'</select></label><button class="tgChoose" data-tg="trad" aria-expanded="'+expanded+'">'+(chosen.length?'传统 · '+chosen.map(k=>D.choices[k].name).join('、'):'选择骑兵传统 · 12 项')+' '+(expanded?'▴':'▾')+'</button>'+tgOn('innovation_elephantry','革新 · 象兵')+'<button class="tgText" data-tg="clear">清除相关条件</button></div>'+
 (expanded?'<div class="tgTrad"><div class="tgLabel">具备以下任一传统，供马额外增加骑兵伤害。多选只触发一次。</div><div class="tgFlags">'+flags+'</div><div class="tgSub">按文化名载入原版基础支柱和传统，革新按存档单独勾选。可继续手动调整。</div></div>':'')+
 (sectionTab==='rules'?advanced():'')+'</div>'
}
function tgPrice(d,s){
 return '<div class="tgMarket"><b>所在市场</b>'+[['铁','iron'],['马','horses'],['象牙','ivory']].filter(([g])=>g!=='象牙'||s.ele).map(([g,key])=>{
  const k='trade_good_'+key+'_sell_price_mult';
  return '<span>'+tgImg(g)+tgLink(k,g+'售价')+' <strong>'+tgPct(s.get(k))+'</strong></span>'
 }).join('')+'<small>售价不受断供影响</small></div>'
}
function tgTotals(d,s){
 const units=[['all','通用'],['light_cavalry','轻骑兵'],['heavy_cavalry','重骑兵'],['archer_cavalry','弓骑兵'],...(s.ele?[['elephant_cavalry','象骑兵']]:[])];
 const stat=(id,i)=>{let v=s.unit(id)[i],diff=v-s.unit('all')[i];
  const key='stationed_'+(id==='all'||(i!==2&&Math.abs(diff)<1e-8)?'maa':id)+'_'+['damage_mult','toughness_mult','maintenance_high_modifier'][i];
  if(i===2&&id==='all')return '—';
  const label=i===2?tgMoney(v):tgPct(v);
  return '<a class="tgValue" title="反查'+esc(E[key]?.[0]||'效果')+'" href="#'+esc(publicAlias.encode('effects/'+key))+'">'+label+'</a>'};
 const txt=units.map(([id,n])=>'<tr data-unit="'+id+'"><th>'+n+'</th>'+[0,1,2].map(i=>'<td>'+stat(id,i)+'</td>').join('')+'</tr>').join('');
 const dmg=d.base.find(x=>x[0]==='stationed_maa_damage_mult')[1],total=s.unit('all')[0],iron=total-dmg,horse=s.unit('light_cavalry')[0]-total;
 const status=s.rules.every(r=>!fills.has(ruleKey(r)))?'默认满配':s.rules.every(r=>quantityOf(r)===r.times)?'满配':s.rules.every(r=>!quantityOf(r))?'未供货':'自定供货';
 return '<section class="tgBox tgTotal"><div class="tgTitle"><h2>此处驻扎兵士</h2><span class="tgBadge">'+status+'</span></div><div class="tgHero"><div><small>通用伤害与坚韧各</small><strong>'+tgPct(total)+'</strong></div><div class="tgArithmetic">建筑 '+tgPct(dmg)+'　铁 '+tgPct(iron)+'<br><b>'+(!s.use['马']?'未供马 · 无骑兵加成':s.horse?'三类骑兵伤害另加 '+tgPct(horse):'供马仅减维护费')+'</b></div></div>'+
 '<table aria-label="驻扎兵士最终加成"><thead><tr><th>兵种</th><th>伤害</th><th>坚韧</th><th>全额维护费</th></tr></thead><tbody>'+txt+'</tbody></table><div class="tgSub">各兵种已含通用加成。点击数值可反查对应修正。</div></section>'
}
function tgSupplies(d,s){
 const rows=s.rules.map(r=>{
  const q=quantityOf(r),g=r.good,unit=r.effects[0][1],bonus=r.effects.find(x=>x[0].endsWith('damage_mult'))?.[1];
  const describe=m=>g==='铁'?'伤害、坚韧各 '+tgPct(unit*m):'维护费 '+tgMoney(unit*m)+(bonus?' · '+(g==='马'?'伤害 ':'伤害、坚韧各 ')+tgPct(bonus*m):'');
  return '<section class="need tgNeed" data-good="'+g+'"><div class="tgLine"><b>'+tgImg(g)+g+'</b><span>'+r.need+' 单位 / 份</span><strong>'+(d.id===tgKey?'试算上限 ':'最多 ')+r.times+' 份 · '+r.times*r.need+' 单位</strong></div>'+
  '<div class="tgDesc">'+(g==='铁'?'所有驻扎兵士':g==='马'?'轻骑、重骑、弓骑':'象骑兵')+' · 每份'+describe(1)+'</div>'+
  '<div class="tgStep">'+fillControl(r,q)+'</div>'+
  '<div class="tgSub">本次 <b>'+r.need*q+' 单位</b>　'+(q===r.times?(r.times===1?'已满配':'满配 · '+describe(r.times)):'满配可得 '+describe(r.times))+'</div></section>'
 }).join('');
 return '<section class="tgBox tgGoods"><div class="tgTitle"><h2>供货试算</h2><div class="tgActions"><button data-tg="zero">清零</button><button data-tg="max">全部满配</button></div></div>'+rows+(!s.ele?'<button class="tgUnlock" data-tg="unlock">'+tgImg('象牙')+'启用「象兵」革新，查看象牙需求与售价 →</button>':'')+(d.id===tgKey?'<small class="tgSub">I 级没有写明重复次数，按每种 1 份试算。</small>':'')+'</section>'
}
function tgCompare(d,n,s){
 const levels=annexLevels[tgKey],to=Math.min(n+1,5),from=n===5?4:n,
  a=levels[from-1],b=levels[to-1],inventory=tgMode==='keep'?s.use:'max',x=tgRecord(a,inventory),y=tgRecord(b,inventory);
 const bill=l=>Object.entries(l.costs).map(([k,v])=>v+' '+k).join('、');
 const change=(u,v,kind)=>Math.abs(v-u)<1e-7?'不变':kind==='金'?tgMoney(v-u):signed((v-u)*100)+' 个百分点';
 const stats=[['通用伤害、坚韧各','all',0],['三类骑兵伤害','light_cavalry',0],['三类骑兵全额维护费','light_cavalry',2],...(s.ele?[['象骑兵伤害、坚韧各','elephant_cavalry',0],['象骑兵全额维护费','elephant_cavalry',2]]:[])];
 const rows=stats.map(([label,id,i])=>{const v=x.unit(id)[i],w=y.unit(id)[i],f=i===2?tgMoney:tgPct;return '<tr><th>'+label+'</th><td>'+f(v)+'</td><td>'+f(w)+'</td><td>'+change(v,w,i===2?'金':'%')+'</td></tr>'}).join('');
 const use=z=>Object.entries(z.use).map(([k,v])=>k+' '+v).join(' · ');
 return '<section class="tgBox tgCompare"><div class="tgTitle"><h2>升级对照　'+rom[from]+' → '+rom[to]+'</h2><div class="tgActions"><button data-tg="keep" aria-pressed="'+(tgMode==='keep')+'">固定供货</button><button data-tg="full" aria-pressed="'+(tgMode==='full')+'">两级满配</button></div></div>'+
 '<div class="tgDesc">升至 '+rom[to]+' 级需 <b>'+bill(b)+'</b> · '+b.days+' 天 · 城堡 '+rom[b.host]+' 级　'+(tgMode==='keep'?'沿用上方投入，按各级上限计入。':'分别按两级最大需求计算，不改上方投入。')+'</div>'+
 '<table id="tgUpgrade"><thead><tr><th>比较项</th><th>'+rom[from]+' 级</th><th>'+rom[to]+' 级</th><th>升级变化</th></tr></thead><tbody><tr><th>用货</th><td>'+use(x)+'</td><td>'+use(y)+'</td><td>'+Object.keys(x.use).map(k=>[k,y.use[k]-x.use[k]]).filter(v=>v[1]).map(v=>v[0]+' '+signed(v[1])).join(' · ').replace(/^$/,'不变')+'</td></tr>'+rows+'</tbody></table></section>'
}
function tgExplanation(d,s){
 const iron=d.extra.find(r=>r.good==='铁'),horse=d.extra.find(r=>r.good==='马'&&!r.tests[0].exclude),ele=d.extra.find(r=>r.good==='象牙');
 const condition=(enabled,name,txt)=>'<div class="tgBranch"><b class="'+(enabled?'tgYes':'')+'">'+(enabled?'适用':'未启用')+'</b><span><b>'+name+'</b>　'+txt+'</span></div>';
 return '<section class="tgBox"><div class="tgTitle"><h2>供货条件</h2><small>两条马需求只取一条</small></div>'+condition(true,'铁',iron.need+' 单位一份，所有驻扎兵士的伤害与坚韧各 '+tgPct(iron.effects[0][1])+'。')+
 condition(!s.horse,'马 · 无相关传统','每 '+horse.need+' 单位使驻扎轻骑兵、重骑兵和弓骑兵全额维护费各 '+tgMoney(horse.effects[0][1])+'。')+
 condition(s.horse,'马 · 有相关传统','同样的 '+horse.need+' 单位保留维护费减免，并使这三类骑兵伤害各 '+tgPct(horse.effects[3][1])+'。')+
 condition(s.ele,'象兵革新','所在市场象牙售价 '+tgPct(d.extra.find(r=>!r.good).effects[0][1])+'，无需供货。每 '+ele.need+' 单位象牙另使驻扎象骑兵全额维护费 '+tgMoney(ele.effects[0][1])+'，伤害与坚韧各 '+tgPct(ele.effects[1][1])+'。')+'</section>'
}
function tgBreakdown(d,s){
 const block=(label,fs,q)=>'<div><h4>'+label+'</h4>'+fs.map(([k,v])=>'<div class="tgFx">'+tgLink(k,E[k][0])+'<b>'+fmt(k,v*q)+'</b></div>').join('')+'</div>';
 return '<details class="tgExp" id="tgBreak"><summary>按来源查看本级数值与效果反查</summary><div class="tgBreak">'+block('建筑基础',d.base,1)+d.extra.filter(matches).map(r=>block(r.good?r.good+' · '+quantityOf(r)+' 份':'象兵革新 · 所在市场',r.effects,r.good?quantityOf(r):1)).join('')+'</div></details>'
}
let tgOpen=false,tgCloseRules=window.innerWidth<=760,tgTree=false;
function tgDirectory(){
 if(view==='oath_faithful_building_01'||generalRequest?.chain==='grindstone_maker_1')return directory();
 const toggle='<button type="button" id="tgTree" aria-expanded="'+tgTree+'">'+(tgTree?'收起目录 ▴':'搜索与目录 ▾')+'</button>';
 return directory().replace('</h2>','</h2>'+toggle)
}
function tgContent(d,n){
 const s=tgRecord(d),rules=sectionTab==='rules';
 const gate=n===1?'首建需要 1 个空余附属槽':'从训练场 '+rom[n-1]+' 升级，沿用原槽位';
 const g='<div class="tgGate"><b>建造与生效条件</b>　城堡 '+rom[d.host||1]+' 级起　·　'+gate+'　·　断供保留基础效果</div>';
 const content=rules?tgSplit(d,n,s):tgFilters(d,n,s,tgOpen)+
 '<div class="tgGrid">'+tgTotals(d,s)+tgSupplies(d,s)+'</div>'+tgPrice(d,s)+tgBreakdown(d,s)+tgCompare(d,n,s)+
 '<div class="tgAll">'+annexCompare()+'</div>';
 return g+content+
 '<details id="tgAbout" class="tgExp"><summary>游戏数据与计算方法</summary><p>训练场 I–V 级按本机游戏 Build 27144411 核对。驻扎数值只计这栋建筑，通用与兵种专属修正按加法试算，未读取存档。铁、马、象牙的售价修正按市场列出。</p><p>切换等级前未调过的需求默认满配。手调后保留份数，降级超出上限时截断。切换马的条件只改变收益，不增加需求。象牙停用时不计用货，重新启用会沿用此前设置。</p><p>其他页面保留 v0.1.1 数据范围，Build 26928163 和部分 27064095。</p></details>'
}
function tgSheet(header,d,n){
 header=header.replace('基础造价',n===1?'首建造价':'本次升级').replace('宿主 <b>城堡地产区</b>','最低宿主 <b>城堡 I 级</b>').replace('<h1>','<h1>'+tgImg('训练场'));
 return header+'<div id="tg" class="scenario">'+tgContent(d,n)+'</div>'
}
function tgRefresh(){
 const root=$('tg');if(!root)return;
 const railTop=root.querySelector('.spRail')?.scrollTop||0;
 const flagScroll=[...root.querySelectorAll('#tgAdvanced .flags')].map(x=>x.scrollTop);
 const open=[...root.querySelectorAll('details[open]')].map(x=>x.id||'tgAll');
 const focus=document.activeElement;
 const selector=focus.id?'#'+CSS.escape(focus.id):['flag','group','tg'].map(k=>focus.dataset[k]?'[data-'+k+'="'+CSS.escape(focus.dataset[k])+'"]':'').find(Boolean);
 normalizeFills();
 root.innerHTML=tgContent(currentLevel(),levelMemory[tgKey]||1);
 for(const id of open){const el=id==='tgAll'?root.querySelector('.tgAll details'):$(id);if(el)el.open=true}
 const rail=root.querySelector('.spRail');if(rail)rail.scrollTop=railTop;
 root.querySelectorAll('#tgAdvanced .flags').forEach((x,i)=>x.scrollTop=flagScroll[i]||0);
 if(selector)root.querySelector(selector)?.focus({preventScroll:true});
}
document.addEventListener('click',ev=>{
 if(ev.target.closest('#tgTree')){
  tgTree=!tgTree;const btn=$('tgTree');btn.setAttribute('aria-expanded',String(tgTree));btn.textContent=tgTree?'收起目录 ▴':'搜索与目录 ▾';
  if(tgTree)$('treeItems').scrollTop=scrollYByPage[directoryPage];return
 }
 if(ev.target.closest('#treeItems a'))tgTree=false;
 const action=ev.target.closest('[data-tg]')?.dataset.tg;if(!action||view!==tgKey)return;
 const d=currentLevel();
 if(action==='trad'){
  if(sectionTab==='rules'){tgCloseRules=!tgCloseRules;tgRefresh();return}
  tgOpen=!tgOpen
 }
 if(action==='unlock')picked.add('innovation_elephantry');
 if(action==='clear'){for(const id of [...tgNames(d),'innovation_elephantry'])picked.delete(id);preset=''}
 if(action==='keep'||action==='full')tgMode=action;
 if(action==='zero'||action==='max')for(const r of tgRules(d))fills.set(ruleKey(r),action==='zero'?0:r.times);
 tgRefresh()
});


function tgSplitFilter(d,n,s){
 const names=tgNames(d),selected=names.filter(k=>picked.has(k));
 const t=document.createElement('template');
 t.innerHTML=tgFilters(d,n,s,true);
 const old=t.content;
 const presetField=old.querySelector('.tgPreset').outerHTML;
 const flags=old.querySelector('.tgFlags').outerHTML;
 const more=old.querySelector('#tgAdvanced');
 more.querySelector('summary').textContent='其他城堡条件';
 more.querySelector('summary').insertAdjacentHTML('afterend','<p class="tgSub">地形、政体与教义等选择供其他城堡建筑使用，不计入训练场收益。</p>');
 const reset=more.querySelector('#clearScenario');if(reset)reset.textContent='重置所有条件与供货';
 return '<section class="spRail"><div class="spRailHead"><h2>我的条件</h2><button class="tgText" data-tg="clear">清除选择</button></div>'+
 '<div class="spPick">'+presetField+'</div>'+
 '<div class="spSegment"><button class="spLegend" data-tg="trad" aria-expanded="'+(!tgCloseRules)+'"><b>骑兵传统</b><span>已选 '+selected.length+' / '+names.length+'　'+(tgCloseRules?'▾':'▴')+'</span></button>'+
 (!tgCloseRules?'<div class="tgTrad"><p class="tgSub">可多选，任一项即可增强供马效果。</p>'+flags+'</div>':'<p class="tgSub">'+(selected.length?selected.map(k=>D.choices[k].name).join('、'):'未选择相关传统')+'</p>')+'</div>'+
 '<div class="spSegment spInnovation"><b>文化革新</b>'+tgOn('innovation_elephantry','象兵')+'<p class="tgSub">开启象牙供货与市场售价加成。</p></div>'+
 more.outerHTML+'<p class="tgSub spHint">按文化载入基础支柱和传统。革新需按存档另选。</p></section>'
}
function tgSplitSupply(d,s){
 const rows=s.rules.map(r=>{
  const q=quantityOf(r),g=r.good,metal=g==='铁',horse=g==='马',cost=r.effects[0][1],damage=r.effects.find(x=>x[0].endsWith('damage_mult'))?.[1];
  const desc=m=>metal?'伤害、坚韧各 '+tgPct(cost*m):'全额维护费 '+tgMoney(cost*m)+(damage?' · '+(horse?'伤害 ':'伤害、坚韧各 ')+tgPct(damage*m):'');
  const unit=metal?'全体驻扎兵士':horse?'轻骑兵、重骑兵、弓骑兵':'象骑兵';
  const label=metal?'':horse?(s.horse?'传统增强':'常规'):'象兵革新';
  return '<section class="need tgNeed" data-good="'+g+'"><div class="spName"><div>'+tgImg(g)+'<b>'+g+'</b>'+(label?'<em>'+label+'</em>':'')+'</div><strong>'+(d.id===tgKey?'试算上限 ':'本级上限 ')+r.times+' 份 · '+r.need*r.times+' 单位</strong></div>'+
  '<div class="spRate">'+unit+'　每 '+r.need+' 单位'+desc(1)+'</div>'+
  '<div class="tgStep">'+fillControl(r,q)+'</div>'+
  '<div class="spResult"><b>计入 '+q*r.need+' 单位</b><span>'+(q?desc(q):'无供货加成')+'</span>'+(q===r.times?'<small>已满配</small>':'')+'</div>'+
  (q<r.times?'<div class="tgSub">满配可得 '+desc(r.times)+'</div>':'')+'</section>'
 }).join('');
 return '<section class="tgBox tgGoods"><div class="tgTitle"><h2>供货明细</h2><div class="tgActions"><button data-tg="zero">清零</button><button data-tg="max">全部满配</button></div></div>'+rows+(d.id===tgKey?'<p class="tgSub">I 级未写明重复次数，每种按 1 份试算。</p>':'')+'</section>';
}

function tgSplit(d,n,s){
 const used=Object.entries(s.use).map(([name,q])=>'<span>'+tgImg(name)+name+' <b>'+q+'</b></span>').join('');
 return '<div class="spGrid">'+tgSplitFilter(d,n,s)+'<div class="spOutput">'+
 '<div class="spUsed" aria-live="polite"><b>本次用货</b>'+used+'<small>单位</small></div>'+
 tgTotals(d,s)+tgPrice(d,s)+tgSplitSupply(d,s)+
 '<details class="tgExp" id="spExplain"><summary>查看全部供货分支与互斥条件</summary>'+tgExplanation(d,s)+'</details>'+
 tgBreakdown(d,s)+tgCompare(d,n,s)+'<div class="tgAll">'+annexCompare()+'</div></div></div>'
}
