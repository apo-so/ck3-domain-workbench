/* Shared rules reader. All selections and quantities use the original workbench state. */
(()=>{
'use strict';
const baseGeneral=window.renderGeneralBuilding, baseNative=window.buildingSheet, previousRefresh=window.refreshScenario;
// The original scenario state is authoritative on every page.
const tribal=()=>view==='general'&&generalRequest?.chain==='tribe_01'&&generalRequest.district==='tribal_holding_district';
const trKey=()=>activeDistrict+'|'+key(),trLevel=d=>trKey()+'|'+d.id;
const trState={groups:new Map(),undo:null,notice:''};
const trName=k=>D.choices[k]?.name||k,trCat=k=>D.choices[k]?.category;
const trSaved=()=>JSON.stringify([[...picked].sort(),preset,scale]);
const trSelected=cat=>[...picked].find(id=>trCat(id)===cat);
const trMulti=cat=>['革新','信条','传统','沿海','潜在商品','伯爵领持有者的宗族传承'].includes(cat);
const trCategory=cat=>cat==='传统'?'传统':categories[cat]||({'沿海':'地块','伯爵领持有者的宗族传承':'宗族传承'}[cat])||cat;
const trGovRule=r=>r.tests.some(t=>t.requireCategory===gov);
const trFood=r=>!!r.scale&&r.effects.some(e=>e[0]==='food_supply_add');
function trRail(d,n,f){
 const base=rail(d,n,f);
 if(!base.includes('axFields'))return base;
 const tools='<div class="trMobile"><button class="trToggle" type="button" aria-expanded="false" data-tr-toggle>展开我的条件</button><button data-tr-jump="'+(trItems(d).length?'trBook':'axResult')+'">查看效果 ↓</button></div>';
 return base.replace('spRail axRail','spRail axRail trRail').replace('<div class="spRailHead">',tools+'<div class="spRailHead">')
}
function trGroup(r){
 const k=r.effects[0]?.[0]||'';
 if(view===tgKey)return '训练与供货';
 if(trFood(r))return '食物供应';
 if(/damage|toughness|fort_level|defender|stationed_|levy|garrison|soldier/.test(k))return '防御与驻军';
 if(/prestige/.test(k))return '威望';
 if(/tax|sell_price|trade_|income|barter/.test(k))return '税收与市场';
 if(r.good)return '供货加成';
 if(/piety|faith|religio|clergy/.test(k))return '信仰';
 return '地产与领主'
}
const trOrder=['防御与驻军','税收与市场','食物供应','威望','供货加成','信仰','地产与领主','训练与供货'];
function trItems(d){
 const result=[],terrain=new Map();
 for(const r of d.extra){
  if(!can(r)||trGovRule(r)||!r.effects.length||trFood(r)&&r.scale!==scale)continue;
  if(r.tests.length||r.scale){
   const place=r.tests.find(t=>!t.exclude&&t.ids.length===1&&trCat(t.ids[0])==='地形');
   const item={r,group:trGroup(r),tests:r.tests,live:matches(r),lines:[r.line],line:r.line};
   if(place&&!r.good){
    const rest=r.tests.filter(t=>t!==place);
    const sig=JSON.stringify([rest,r.effects,r.scale,!!r.c30Guide,!!r.c31Guide,!!r.c32GuideTrial]);
    const prev=terrain.get(sig);
    if(prev){
     prev.lines.push(r.line);
     prev.tests.at(-1).ids.push(...place.ids);
     if(item.live){prev.r=r;prev.live=true}
     continue
    }
    item.tests=[...rest,{...place,ids:place.ids.slice()}];terrain.set(sig,item)
   }
   result.push(item)
  }
  if(r.cR16Horse!=null){
   const tests=[...r.tests,{ids:cR16HorseProviders,exclude:false}];
   result.push({r:{...r,effects:[r.effects[r.cR16Horse]],cR15Pair:null,cR16Horse:null},tests,live:matches(r)&&cR16HorseProviders.some(id=>picked.has(id)),line:r.line+'-rider',lines:[r.line],group:'防御与驻军',bonus:true})
  }
 }
 if(tribal())result.sort((a,b)=>Number(a.r.effects[0][0]==='monthly_religious_tax')-Number(b.r.effects[0][0]==='monthly_religious_tax'));
 return result
}
function trPlan(item){
 let choose=null;
 const {r,tests}=item,changes=[],parts=[],next=new Set(picked);
 const status=(ok,text)=>parts.push('<span class="trChip '+(ok?'trYes':'trNo')+'">'+(ok?'✓ ':text.startsWith('取消')?'需 ':'缺 ')+esc(text)+'</span>');
 const denied=new Set(tests.filter(t=>t.exclude).flatMap(t=>t.ids));
 const allow=tests.filter(t=>!t.exclude).flatMap(t=>t.ids).filter(x=>!denied.has(x));
 if(r.scale&&!trFood(r)){
  status(r.scale===scale,'聚落规模 '+r.scale);
  if(r.scale!==scale)changes.push('规模 '+scale+' → '+r.scale)
 }
 for(const t of tests){
  const cat=trCat(t.ids[0]),multi=trMulti(cat);
  if(t.exclude){
   if(!multi&&allow.some(k=>trCat(k)===cat))continue;
   const bad=t.ids.filter(id=>picked.has(id));
   if(!bad.length)status(true,t.ids.length>5?'未采用相关骑兵传统':'未采用「'+t.ids.map(trName).join('、')+'」');
   for(const id of bad){next.delete(id);changes.push('取消'+trName(id));status(false,'取消「'+trName(id)+'」')}
   continue
  }
  const valid=t.ids.filter(id=>!denied.has(id)),has=valid.find(id=>picked.has(id));
  const label=valid.some(k=>trCat(k)!==cat)?'信仰':trCategory(cat);
  if(valid.length>1&&!has){
   choose ||= {cat,valid,label};
   status(false,label+' · '+(valid.length>5?valid.slice(0,3).map(trName).join('、')+'等 '+valid.length+' 项':valid.map(trName).join(' / '))+' 任选一项');
   continue
  }
  const target=has||valid[0];
  if(!target)continue;
  status(!!has,(cat==='沿海'?'地块':trCategory(trCat(target)))+' · '+trName(target));
  if(has)continue;
  const old=multi?null:trSelected(cat);
  if(old){next.delete(old);changes.push(trName(old)+' → '+trName(target))}
  else changes.push(trName(target));
  next.add(target)
 }
 return {next,parts,changes,choose}
}
function trRow(item,d){
 const {r,live,line}=item,plan=trPlan(item),qty=live&&r.good?quantityOf(r):0;
 const scenario=cR15ScenarioSupply(r,picked);
 const fx=scenario.effects.map(([k,n,s])=>{
  const guide=r.c30Guide||r.c31Guide||r.c32GuideTrial||r.cR20Guide?.effects[k];
  return '<span>'+linkFx(k)+' <b>'+esc(guide?cR20SignedValue(n):showNum(k,n,d,true))+'</b>'+(guide?'（攻略试算）':'')+'</span>'
 }).join('');
 const horse=view===tgKey&&r.good==='马';
 const horseEffect=horse?'<span>轻骑兵、重骑兵、弓骑兵 · 全额维护费各 <b>'+tgMoney(r.effects[0][1])+'</b>'+(r.effects.length>3?'，伤害各 <b>'+tgPct(r.effects[3][1])+'</b>':'')+'</span>':'';
 const head=(r.good?icon(r.good)+esc(r.good)+' · 每 '+r.need+' 单位　':'')+(horseEffect||fx||'供货税额见政体对照');
 const diff=plan.changes.filter(t=>t.includes(' → '));
 const label=live?(r.good?(qty?'已供 ':'未供 ')+qty+'/'+r.times+' 份':'✓ 已生效'):plan.choose?'选择'+plan.choose.label:'应用条件';
 const action=live?'<span class="trLive">'+label+'</span>':'<button class="trApply'+(plan.choose?' trLocate':'')+'" type="button" data-tr-apply="'+line+'">'+label+'</button>';
 if(plan.choose&&!trMulti(plan.choose.cat)&&trSelected(plan.choose.cat))diff.push('当前'+plan.choose.label+'为'+trName(trSelected(plan.choose.cat)));
 const full=scenario.effects.length===1&&!r.c30Guide&&!r.c31Guide&&!r.c32GuideTrial&&!r.cR20Guide?' · 满配 '+esc(showNum(scenario.effects[0][0],scenario.effects[0][1]*r.times,d,true)):'';
 const scope=[...new Set(scenario.effects.map(e=>byScope(e[2])))].map(esc).join('、');
 const note=r.good?(horse?(r.effects.length>3?'传统增强 · 替代常规供马':'常规供马 · 与增强分支互斥')+' · ':'')+(item.bonus?'同一笔供货的额外收益 · ':'')+(trial(r)?'试算上限 ':'最多 ')+r.times+' 份 · '+(r.times*r.need)+' 单位'+full+(scope?' · '+scope:''):scope;
 return '<div class="trRow'+(live?' trOn':'')+'" data-tr-line="'+line+'" data-lines="'+item.lines.join(' ')+'"><div class="trMain"><div class="trFx">'+head+'</div><small>'+note+'</small><div class="trParts">'+plan.parts.join('')+'</div>'+
 (diff.length?'<div class="trWarn">'+(plan.choose?'':'将替换　')+esc(diff.join('，'))+'</div>':'')+'</div>'+action+'</div>'
}
function trGov(d){
 const direct=d.extra.filter(r=>can(r)&&trGovRule(r)),pairs=d.extra.filter(r=>can(r)&&r.cR15Pair);
 if(!direct.length&&!pairs.length)return '';
 const id=trSelected(gov),buckets=new Map(),cols=new Map();
 for(const raw of Object.keys(b19GovChoices)){
  const k=generalRole+raw,one=new Set([k]),cells=new Map();
  const add=(scope,eff,v)=>{
   const tag=scope+'|'+eff;cols.set(tag,scope+keyTitle(eff));cells.set(tag,(cells.get(tag)||0)+v)
  };
  for(const r of direct)if(r.tests.every(t=>b19TestMatch(t,one)))for(const [e,v] of r.effects)add('',e,v);
  for(const r of pairs){
   const sub=b19Flags.government_is_tribal.includes(raw)?'tribal':'nonTribal';
   const [e,v]=r.effects[r.cR15Pair[sub]];
   add('每份'+r.good+' · ',e,v)
  }
  if(!cells.size)continue;
  const sig=JSON.stringify([...cells]);if(!buckets.has(sig))buckets.set(sig,{cells,ids:[]});buckets.get(sig).ids.push(k)
 }
 const rows=[...buckets.values()];
 if(!rows.length)return '';
 const govName=ids=>ids.length>7?'其他政体':ids.map(trName).join('、');
 const line=rows.sort((a,b)=>Number(b.ids.includes(generalRole+'tribal_government'))-Number(a.ids.includes(generalRole+'tribal_government'))).map(({cells,ids})=>{
  const on=ids.includes(id);
  return '<tr class="'+(on?'trChosen':'')+'"><th scope="row">'+esc(govName(ids))+(on?' <span>当前</span>':'')+'</th>'+[...cols.keys()].map(tag=>'<td>'+(cells.has(tag)?esc(showNum(tag.split('|').at(-1),cells.get(tag),d,true)):'—')+'</td>').join('')+'</tr>'
 }).join('');
 const label=!id?'未选政体 · 以下仅供对照':rows.some(row=>row.ids.includes(id))?'已选'+esc(trName(id))+(pairs.length?' · 供货按实际投入计算':' · 不受供货影响'):esc(trName(id))+'无以下加成';
 return '<section class="trGov"><div><h3>政体收益对照</h3><small>'+label+'</small></div><table><thead><tr><th>伯爵领持有者</th>'+[...cols.values()].map(t=>'<th>'+esc(t)+'</th>').join('')+'</tr></thead><tbody>'+line+'</tbody></table></section>'
}
function trOverview(root,d,n){
 const summary=root.querySelector('.gx-summary'),to=isGeneral()?generalRoute(activeDistrict,key(),n,'rules'):view+'/'+n+'/rules';
 root.querySelectorAll('.gx-inactive,.gx-govlabel,.mw-govlabel').forEach(x=>x.remove());
 for(const el of root.querySelectorAll('select[data-group]'))el.closest('label')?.remove();
 const jump='<div class="trGoto">'+link(to,'前往我的条件与供货 →')+'</div>';
 if(summary){
  summary.querySelector('.gx-tax')?.remove();
  summary.querySelector('.gx-context')?.insertAdjacentHTML('afterend',trGov(d)+(d.extra.length?jump:''))
 }else if(d.extra.some(r=>r.tests.length||r.cR15Pair)){
  (root.querySelector('.mw-build,.buildGates')||root.querySelector('.readingTabs')).insertAdjacentHTML('afterend',jump)
 }
}
function trScales(d){
 const scaled=d.extra.filter(r=>r.scale),nums=[...new Set(scaled.map(r=>r.scale))].sort((a,b)=>a-b);
 if(!nums.length)return '';
 const food=scaled.some(trFood);
 return '<details id="trSizes"><summary>聚落规模 '+scale+' · '+(food?'查看 1–10 的每项食物用量':'查看额外供货适用规模')+'</summary><div class="trSizes">'+nums.map(n=>{
 const r=scaled.find(x=>x.scale===n),[k,v]=r.effects[0];
 return '<div class="'+(n===scale?'trHere':'')+'"><b>规模 '+n+'</b><span>'+r.times+' 份 · '+r.times*r.need+' 单位</span><strong>'+(food?'食物':esc(keyTitle(k)))+' '+esc(showNum(k,r.times*v,d,true))+'</strong></div>'
 }).join('')+'</div><small>每项单独计算。'+(food?'规模 1 按单份试算。':'')+'修改规模请到「我的条件」。</small></details>'
}
function trBook(d){
 const list=trItems(d);if(!list.length)return '';
 const names=trOrder.filter(k=>list.some(x=>x.group===k)),group=names.includes(trState.groups.get(trKey()))?trState.groups.get(trKey()):names[0];
 const tabs=names.map((label,i)=>{
  const entries=list.filter(x=>x.group===label);
  return '<button data-tr-tab="'+i+'" data-tab-name="'+label+'" aria-pressed="'+(label===group)+'">'+label+' <small>'+entries.filter(x=>x.live).length+'/'+entries.length+'</small></button>'
 }).join('');
 const current=list.filter(x=>x.group===group),rows=current.map(x=>trRow(x,d)).join('');
 const hint=current.some(x=>x.r.scale)?(group==='食物供应'?'<p>选教义会改变食物种类。两条肉类需求同时生效时，分别计量。</p>':''):current.filter(x=>x.r.effects.some(e=>e[0]==='trade_good_fish_sell_price_mult')).length===2?'<p>两项鱼售价修正可叠加。</p>':tribal()&&group==='威望'?'<p>文化支柱决定可供商品。威望按实际投入的整份计算。</p>':'';
 const count=current.filter(x=>x.live).length;
 return '<section class="tgBox trBook" id="trBook"><div class="trTop"><h2>条件效果</h2><small>'+(names.length>1?'已满足 / 全部':'已满足 '+count+' / '+current.length)+'</small></div>'+trScales(d)+(names.length>1?'<div class="trTabs" style="--tabs:'+names.length+'">'+tabs+'</div>':'')+hint+rows+'</section>'
}
function trReceipt(d){
 const u=trState.undo;
 return u&&u.after===trSaved()&&u.id===trLevel(d)?'<div class="trNotice" role="status"><span>已应用　'+esc(trState.notice)+'</span><button data-tr-undo>撤销</button></div>':''
}
function trOutput(s,n){
 const d=s.d,book=trBook(d),stock=supply(s),next=compare(s,n),g=trGov(d);
 const jump=book&&(stock||next)?'<div class="trJump">'+(stock?'<button data-tr-jump="tgGoods">供货明细 '+s.demand.length+' 项 ↓</button>':'')+(next?'<button data-tr-jump="tgCompare">升级对照 ↓</button>':'')+'</div>':'';
 const summary=tribal()?trSummary(s):result(s);
 return '<div class="trPane">'+currentGoods(s)+trReceipt(d)+summary+g+jump+book+stock+more(s)+next+'</div>'
}

function trRefresh(el){
 const sel=el.closest('.trRow')?'[data-tr-line="'+el.closest('.trRow').dataset.trLine+'"]':el.closest('.trBook')?'#trBook':'.trNotice';
 const y=document.querySelector(sel)?.getBoundingClientRect().top;
 if(view===tgKey)tgRefresh();else refreshScenario();
 const node=document.querySelector(sel);
 if(node&&y!=null&&y>0&&y<innerHeight)window.scrollBy(0,node.getBoundingClientRect().top-y)
}
let guidance=null;
function trClearGuide(){
 if(!guidance)return;
 for(const field of guidance.fields){
  field.removeAttribute('aria-describedby');field.closest('label')?.classList.remove('trSpot')
 }
 guidance.hint.remove();document.querySelector('.trWaiting')?.classList.remove('trWaiting');guidance=null
}
function trLocate(el,item,plan){
 const {valid,label}=plan.choose;
 const mobile=document.querySelector('.trToggle');
 if(mobile&&mobile.offsetWidth&&mobile.getAttribute('aria-expanded')==='false')mobile.click();
 if(view===tgKey&&tgCloseRules){tgCloseRules=false;tgRefresh()}
 const rail=document.querySelector('.spRail');
 const fields=[...rail.querySelectorAll('select[data-group],input[data-flag]')].filter(x=>x.dataset.flag?valid.includes(x.dataset.flag):valid.some(k=>x.dataset.group===trCat(k)));
 if(!fields.length)return;
 const field=fields[0],hint=document.createElement('div');
 const dest=field.closest('.tgFlags')||field.closest('label');
 hint.id='trTarget';hint.setAttribute('role','status');
 const goal=keyTitle(item.r.effects[0][0])+(item.r.good?' · '+item.r.good:'');
 const names=valid.map(trName);
 hint.innerHTML='<div><b>'+esc(goal)+'</b><button type="button" data-tr-cancel aria-label="取消定位">取消</button></div>'+esc(label)+'任选一项　'+esc(names.length>6?'已标出 '+names.length+' 个选项':names.join('、'))+(plan.changes.length?'<small>还需'+esc(plan.changes.join('、'))+'</small>':'');
 dest.before(hint);
 for(const x of fields){x.closest('label')?.classList.add('trSpot');x.setAttribute('aria-describedby',hint.id)}
 if(field.dataset.flag)field.closest('label').scrollIntoView({block:'nearest'});
 document.querySelector('[data-tr-line="'+item.line+'"]')?.classList.add('trWaiting');
 guidance={fields,hint,valid,line:item.line,level:trLevel(currentLevel())};
 field.focus({preventScroll:true});
 rail.scrollTop+=hint.getBoundingClientRect().top-rail.getBoundingClientRect().top-26;
 if(hint.getBoundingClientRect().top<12||field.getBoundingClientRect().bottom>innerHeight-14)hint.scrollIntoView({block:'center'})
}
function trReturn(target){
 if(!document.querySelector('.trBook')||trLevel(currentLevel())!==target.level)return;
 const row=document.querySelector('[data-tr-line="'+target.line+'"]');if(!row)return;
 const box=row.getBoundingClientRect();
 if(box.top<10||box.bottom>innerHeight-12)row.scrollIntoView({block:'center'});
 row.classList.add('trReturn');row.tabIndex=-1;row.focus({preventScroll:true});
 setTimeout(()=>row.classList.remove('trReturn'),1600)
}
document.addEventListener('change',ev=>{
 if(ev.target.closest('.spRail'))trState.undo=null;
 const prev=guidance;if(!prev)return;
 trClearGuide();
 if(prev.fields.includes(ev.target)&&prev.valid.includes(ev.target.dataset.flag||ev.target.value))requestAnimationFrame(()=>trReturn(prev))
},true);
window.addEventListener('hashchange',trClearGuide);
document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&guidance){const prev=guidance;trClearGuide();trReturn(prev)}});
document.addEventListener('click',ev=>{
 const el=ev.target.closest('button');if(!el)return;
 const a=el.dataset;
 if(a.trCancel!=null&&guidance){const prev=guidance;trClearGuide();trReturn(prev);return}
 trClearGuide();
 if(a.trToggle!=null){const open=el.getAttribute('aria-expanded')!=='true';el.setAttribute('aria-expanded',open);el.textContent=open?'收起我的条件':'展开我的条件';return}
 if(a.ax==='reset'||a.ax==='clear'||a.tg==='clear')trState.undo=null;
 if(a.trJump){document.querySelector('.trPane .'+a.trJump)?.scrollIntoView({block:'start'});return}
 if(a.trTab!=null){trState.groups.set(trKey(),a.tabName);trRefresh(el);return}
 if(a.trUndo!=null){
  const u=trState.undo;if(!u||u.after!==trSaved()||u.id!==trLevel(currentLevel()))return;
  picked.clear();for(const id of u.ids)picked.add(id);
  preset=u.preset;scale=u.scale;trState.undo=null;trRefresh(el);return
 }
 if(!a.trApply)return;
 const d=currentLevel(),item=trItems(d).find(x=>String(x.line)===a.trApply);
 if(!item||item.live)return;
 const plan=trPlan(item);
 if(plan.choose){trLocate(el,item,plan);return}
 const undo={id:trLevel(d),ids:[...picked],preset,scale};
 for(const id of new Set([...picked,...plan.next]))if(picked.has(id)!==plan.next.has(id)&&['文化支柱','传统'].includes(trCat(id)))preset='';
 picked.clear();for(const id of plan.next)picked.add(id);
 if(item.r.scale)scale=item.r.scale;
 trState.notice=plan.changes.join('、');trState.undo={...undo,after:trSaved()};trRefresh(el);
 const noticeEl=document.querySelector('.trNotice');
 if(noticeEl&&noticeEl.getBoundingClientRect().top<0)noticeEl.scrollIntoView({block:'start'});
});
window.tgSplit=function(d,n,s){
 const used=Object.entries(s.use).map(([name,q])=>'<span>'+tgImg(name)+name+' <b>'+q+'</b></span>').join('');
 return '<div class="spGrid">'+tgSplitFilter(d,n,s).replace('class="spRail"','class="spRail trRail trTraining"')+'<div class="spOutput trPane">'+
 '<div class="spUsed" aria-live="polite"><b>本次用货</b>'+used+'<small>单位</small></div>'+
 trReceipt(d)+tgTotals(d,s)+tgPrice(d,s)+'<div class="trJump"><button data-tr-jump="tgGoods">供货明细 ↓</button><button data-tr-jump="tgCompare">升级对照 ↓</button></div>'+trBook(d)+tgSplitSupply(d,s)+
 '<details class="tgExp" id="spExplain"><summary>查看全部供货分支与互斥条件</summary>'+tgExplanation(d,s)+'</details>'+
 tgBreakdown(d,s)+tgCompare(d,n,s)+'<div class="tgAll">'+annexCompare()+'</div></div></div>'
};

function trSummary(s){
 const totals=[...s.totals.values()].filter(x=>x.parts.some(p=>p.where!=='base'));
 const rows=totals.map(x=>'<span><small>'+esc(x.s)+'</small> '+linkFx(x.k)+' <b>'+esc(showNum(x.k,x.total,s.d))+'</b></span>').join('');
 return '<section class="tgBox axResult trNow"><div class="trTop"><h2>当前条件收益</h2>'+status(s)+'</div><div class="trTotals" aria-live="polite">'+(rows||'当前条件和供货没有额外收益。')+'</div><details id="trBase"><summary>查看固定效果与本级合计</summary>'+listFx(s)+listFx(s,true)+'</details></section>'
}

const byScope=s=>({'地产':'此处地产','伯爵领':'所属伯爵领','所属市场':'所在市场'}[s]||s||'此处地产');
const isGeneral=()=>view==='general', key=()=>isGeneral()?generalRequest.chain:view;
const district=()=>D.districts[activeDistrict], keyTitle=k=>E[k]?.[0]||full.confirmedEffectNames?.[k]||'其他效果';
const cost=d=>d.costs?Object.entries(d.costs).map(([unit,v])=>esc(v)+' '+esc(unit)).join('、'):d.cost!=null?esc(d.cost)+' 金':'';
const gov='伯爵领持有者政体', generalRole='county-government:';
const categories={'dietary_restrictions':'饮食教义','alcohol_restrictions':'饮酒教义','doctrine_clerical_function':'神职职能','christian_tradition_classification':'基督宗教传统','is_christian_faith':'基督教信仰','is_islamic_faith':'伊斯兰信仰','doctrine_funeral':'葬礼传统','doctrine_pilgrimage':'朝圣规定','政体':'政体','传统':'文化传统','信条':'信仰信条','革新':'文化革新'};
const baseOf=d=>Array.isArray(d.base)?d.base:Object.entries(d.base||{}).map(([k,v])=>[k,v,'此处地产']);
const can=r=>isGeneral()?usableRule(r):r.kind!=='供货'||!castleSupplyHasNoCap(r);
const trial=r=>r.capStatus==='no_explicit_multiplier'||!!r.r45Trial;
const qKey=r=>key()==='entrepot_aromatic_market_1'?'r45-spice-'+generalRequest.chain+'-'+generalRequest.n+'-'+(r.line||r.good):ruleKey(r);
function showNum(k,v,d,raw=false){
 if(!isNumeric(v))return '由游戏结算';
 if(!raw&&isGeneral()){
  const exact=r44SourceDisplay(d.id,k,v);if(exact!==null)return exact;
 }
 if(!E[k])return signed(v);
 return fmt(k,Number(v.toFixed(7)));
}
function linkFx(k){return E[k]?tgLink(k,esc(keyTitle(k))):esc(keyTitle(k))}
function icon(name){
 const a=tgArt[name]||tgArt[name?.replace(/类$/,'')];return a?'<img src="'+a+'" alt="">':'';
}
function ruleText(r){
 const text=String(r.cond||'').replace(/^适用规则：/,'');
 return [r.scale?'聚落规模 '+r.scale:'',/^(通用|建筑生效|无条件)$/.test(text)?'':text].filter(Boolean).join(' · ')
}
function evaluate(d,stock){
 const totals=new Map(),goods=new Map(),active=[],idle=[],indirect=[],guides=[],demand=[],missingGov=[];
 function add(k,v,s,where,r){
  if(!isNumeric(v))return;
  s=byScope(s);const id=s+'|'+k;
  if(!totals.has(id))totals.set(id,{s,k,base:0,rule:0,supply:0,parts:[]});
  const x=totals.get(id);x[where]+=v;
  x.parts.push({where,v,r});
 }
 for(const [k,v,scope] of baseOf(d))add(k,v,scope,'base');
 for(const orig of d.extra){
  if(!can(orig)){indirect.push(orig);continue}
  const r=cR15ScenarioSupply(orig,picked);
  if(!matches(orig)){
   if(orig.tests.some(t=>t.requireCategory===gov)&&![...picked].some(id=>id.startsWith(generalRole)))missingGov.push(orig);
   else idle.push(orig);
   continue
  }
  active.push(r);
  const supply=r.kind==='供货';
  if(supply&&r.cR15State==='unknown')missingGov.push(orig);
  let qty=1;
  if(supply){
   if(stock==='max')qty=r.times;
   else if(stock instanceof Map){
    const units=stock.get(r.good)||0;qty=Math.min(r.times,Math.floor(units/r.need));stock.set(r.good,Math.max(0,units-r.need*qty));
   }else qty=quantityOf(r);
   demand.push({r,qty});goods.set(r.good,(goods.get(r.good)||0)+qty*r.need)
  }
  for(const [k,v,scope] of r.effects){
   if(r.c32GuideTrial||r.cR20Guide?.effects[k]||r.c30Guide||r.c31Guide){guides.push([r,k,v*qty,scope]);continue}
   if(supply&&!qty&&view!=='court')continue;
   add(k,v*qty,scope,supply?'supply':'rule',r)
  }
 }
 for(const x of totals.values())x.total=Number((x.base+x.rule+x.supply).toFixed(7))
 return {d,totals,goods,demand,active,idle,indirect,guides,missingGov}
}
function filterInfo(d){
 const ids=new Set(),groups=new Map(),scales=new Set();
 for(const r of d.extra){
  if(!can(r))continue;
  if(r.scale)scales.add(r.scale);
  for(const t of r.tests||[])for(const k of t.ids||[])ids.add(k);
  if(r.cR16Horse!=null)for(const k of cR16HorseProviders)ids.add(k);
  if(r.cR15Pair||r.tests.some(t=>t.requireCategory===gov))for(const k of Object.keys(D.choices))if(k.startsWith(generalRole))ids.add(k)
 }
 for(const k of ids){const c=D.choices[k];if(!c)continue;const group=c.category;
  if(!groups.has(group))groups.set(group,[]);groups.get(group).push(k)
 }
 const culture=['传统','文化支柱'].some(k=>groups.has(k));
 return {groups,ids,scales,culture}
}
let cultureOptions,comparison='keep';
function rail(d,n,f){
 const {ids,scales,groups,culture}=f;
 let fields='';
 if(culture){
  if(!cultureOptions)cultureOptions=Object.entries(D.cultures).sort(byName);
  fields+='<label>按文化名载入<select id="preset">'+option('','自选组合',!preset)+cultureOptions.map(([k,v])=>option(k,v.name,k===preset)).join('')+'</select></label>'
 }
 if(scales.size)fields+='<label>聚落规模<select id="scale">'+Array.from({length:Math.max(10,...scales)},(_,i)=>option(i+1,i+1,scale===i+1)).join('')+'</select></label>';
 const order=[gov,'文化支柱','传统','革新','信条','dietary_restrictions','alcohol_restrictions','政体','地形','沿海','潜在商品'];
 for(const group of [...new Set([...order,...groups.keys()])]){
  if(!groups.has(group))continue;
  const ids=groups.get(group),title=categories[group]||group;
  if(trMulti(group)){
   fields+='<div class="spSegment"><b>'+esc(title)+'</b>'+(ids.length>1?'<small>　可多选</small>':'')+'<div class="tgFlags">'+ids.map(k=>tgOn(k,D.choices[k].name)).join('')+'</div></div>';
  }else{
   const entries=group===gov?Object.keys(b19GovChoices).map(i=>generalRole+i).filter(k=>D.choices[k]):ids;
   fields+='<label>'+esc(title)+'<select data-group="'+esc(group)+'">'+option('',group===gov?'请选择政体':'其他 / 未选择',!entries.some(k=>picked.has(k)))+entries.map(k=>option(k,D.choices[k].name,picked.has(k))).join('')+'</select></label>'
  }
 }
 let hint='';
 if(groups.has(gov))hint+='<p class="tgSub">此项用于计算伯爵领政体效果。建造资格请另看地产持有者。</p>';
 if(culture)hint+='<p class="tgSub">按原版文化载入支柱与传统，革新按存档另选。</p>';
 const subject=key()==='castle'?'城堡':isGeneral()?district()?.name:'城堡地产区';
 const prerequisite=d.host?'城堡 '+romanAny(d.host)+' 级':d.gates?.find(g=>g.phase==='所需区划等级')?.text;
 const price=cost(d),duration=isGeneral()?dR21Duration(d):d.days?d.days+' 天':'';
 const overview='<div class="spSpec"><b>所属区划 · '+esc(district()?.name||subject)+'</b>'+
 (price?'<div>'+(n===1?'首建':'升级')+' <strong>'+price+'</strong></div>':'')+(duration?'<div>工期 <strong>'+esc(duration)+'</strong></div>':'')+
 (prerequisite?'<p>'+esc(prerequisite)+'</p>':'')+'</div>';
 const fixed=fields?'':d.extra.some(r=>r.kind==='供货')?'调整供货份数可查看收益变化。':'本级没有可切换的收益条件。';
 return '<section class="spRail axRail"><div class="spRailHead"><h2>'+(fields?'我的条件':'本级信息')+'</h2>'+(fields?'<button class="tgText" data-ax="clear">清除选择</button>':'')+'</div>'+
 (fields?'<div class="axFields">'+fields+'</div>':'')+hint+(fixed?'<p class="tgSub">'+fixed+'</p>':'')+overview+
 (d.extra.length?'<button type="button" class="axReset" data-ax="reset">重置条件与供货</button>':'')+'</section>'
}
function currentGoods(s){
 if(!s.goods.size)return '';
 return '<div class="spUsed"><b>本次用货</b>'+[...s.goods].map(([name,q])=>'<span>'+icon(name)+esc(name)+' <b>'+num(q)+'</b></span>').join('')+'<small>单位</small></div>'
}
function status(s){
 if(!s.demand.length)return '';
 return '<span class="tgBadge">'+(s.demand.every(({r,qty})=>qty===r.times)?(s.demand.some(({r})=>fills.has(qKey(r)))?'满配':'默认满配'):s.demand.every(({qty})=>!qty)?'未供货':'自定供货')+'</span>'
}
function listFx(s,onlyMarket=false){
 let sectors=new Map();
 for(const item of s.totals.values()){
  if((item.s==='所在市场')!==onlyMarket)continue;
  if(!sectors.has(item.s))sectors.set(item.s,[]);sectors.get(item.s).push(item)
 }
 let html='';
 for(const [scope,items] of sectors){
  const fixed=x=>x.parts.every(p=>p.where==='base');
  items.sort((a,b)=>Number(fixed(a))-Number(fixed(b)));
  const detail=items.some(x=>x.parts.some(p=>p.where==='supply'));
  const v=(x,n)=>esc(showNum(x.k,n,s.d,true));
  html+='<div class="axScope"><h3>'+esc(scope)+'</h3><table><thead><tr><th>效果</th>'+(detail?'<th>不供货</th><th>供货增加</th>':'')+'<th>本级合计</th></tr></thead><tbody>'+
   items.map(x=>'<tr'+(items.length>7&&fixed(x)&&detail?' class="axExtra"':'')+'><th>'+linkFx(x.k)+'</th>'+(detail?'<td>'+(x.parts.some(p=>p.where!=='supply')?v(x,x.base+x.rule):'—')+'</td><td>'+(x.supply?v(x,x.supply):'—')+'</td>':'')+'<td><strong'+(view==='court'&&x.k===fabricKey?' id="currentGain"':'')+'>'+esc(showNum(x.k,x.total,s.d))+'</strong></td></tr>').join('')+
   '</tbody></table>'+(detail&&items.length>7&&items.some(fixed)?'<button class="tgText axExpand" aria-expanded="false">展开固定效果 · '+items.filter(fixed).length+' 项</button>':'')+'</div>'
 }
 return html
}
function effects(r,m=1){
 return r.effects.map(([k,v,o],i)=>{
 const guide=r.cR20Guide?.effects[k]||r.c30Guide||r.c31Guide||r.c32GuideTrial;
 return '<span class="axFx">'+(o?'<small>'+esc(byScope(o))+' </small>':'')+linkFx(k)+' <b>'+esc(guide&&isNumeric(v)?cR20SignedValue(v*m):showNum(k,isNumeric(v)?v*m:v,currentLevel(),true))+'</b>'+(guide?'（攻略口径）':'')+'</span>'
 }).join(' ')
}
function result(s){
 const main=listFx(s),market=listFx(s,true),awaiting=s.missingGov.length&&!(main||market)?'<p class="tgSub">选择伯爵领持有者政体后计算税额，供货用量可先调整。</p>':"";
 const extra=s.guides.length?'<div class="axGuide"><b>攻略试算 · 单列</b>'+s.guides.map(([r,k,v,scope])=>'<p>'+esc(scope)+' · '+linkFx(k)+' '+esc(cR20SignedValue(v))+'</p>').join('')+'</div>':'';
 const title=s.demand.length?'当前收益':s.d.extra.length?'当前条件效果':'本级效果';
 const empty=main||market||s.missingGov.length||extra?'':'<p class="tgSub">'+(s.demand.length?'当前投入未产生加成。':s.idle.length?'尚未满足下方的条件。':'其他效果按原定义分列。')+'</p>';
 return '<section class="tgBox axResult"><div class="tgTitle"><h2>'+title+'</h2>'+status(s)+'</div>'+awaiting+main+empty+extra+market+'</section>'
}


function supply(s){
 if(!s.demand.length)return '';
 const rows=s.demand.map(({r,qty})=>{
  const label=ruleText(r),total=qty*r.need,m=r.times,cap=trial(r)?'试算上限':'本级上限';
  const pending=s.missingGov.find(x=>x.kind==='供货'&&x.line===r.line&&x.cR15Pair);
  const value=q=>effects(r,q)+(pending?' <span class="axFx">其他政体 '+effects({effects:[pending.effects[pending.cR15Pair.nonTribal]]},q)+'　部落制、村社制 '+effects({effects:[pending.effects[pending.cR15Pair.tribal]]},q)+'</span>':'');
  const flg=r.cR15State==='unknown'?'<small>政体未选，相关税额未计入。</small>':r.cR16HorseState==='not_applied'?'<small>另有骑兵传统加成，当前未启用。</small>':'';
  return '<section class="need tgNeed" data-line="'+r.line+'" data-good="'+esc(r.good)+'"><div class="spName"><div>'+icon(r.good)+'<b>'+esc(r.good)+'</b></div><strong>'+cap+' '+m+' 份 · '+num(m*r.need)+' 单位</strong></div>'+
  (label?'<div class="axCond">'+esc(label)+'</div>':'')+
  '<div class="spRate"><b>每份 '+r.need+' 单位</b>　'+value(1)+'</div>'+
  '<div class="tgStep">'+fillControl(r,qty)+'</div>'+
  '<div class="spResult"><b>计入 '+num(total)+' 单位</b>'+(qty?value(qty):'无供货加成')+(qty===m?'<small>已满配</small>':'')+'</div>'+
  (qty!==m?'<div class="tgSub">满配可得　'+value(m)+'</div>':'')+flg+'</section>'
 }).join('');
 return '<section class="tgBox tgGoods"><div class="tgTitle"><h2>供货明细 <small>'+s.demand.length+' 项</small></h2><div class="tgActions"><button data-ax="zero">清零</button><button data-ax="max">全部满配</button></div></div>'+
 (view==='court'?'<div class="goods">'+['羊毛','棉花','亚麻'].map((name,i)=>'<span><img src="'+D.images[['wool','cotton','flax'][i]]+'" alt="">'+name+'</span>').join('')+'</div>':'')+rows+
 (s.demand.some(({r})=>trial(r))?'<p class="tgSub">标为「试算上限」的需求没有写明重复次数，按单份计算。</p>':'')+'</section>'
}
function more(s){
 const uncounted=s.indirect.length?'<details class="tgExp" id="axUncounted"><summary>单列规则 · '+s.indirect.length+' 条不计入合计</summary>'+s.indirect.map(r=>'<div class="spExtra"><b>'+esc([r.good,ruleText(r)].filter(Boolean).join(' · ')||'附加条件')+'</b><p>'+[...new Set(r.effects.map(([k])=>linkFx(k)))].join('、')+'</p></div>').join('')+'</details>':'';
 const note=isGeneral()?uncomputedNote(s.d)+cR19CeremonyStatus(s.d)+potentialMatchNote(s.d):'';
 return uncounted+(note?'<div class="tgBox axOther">'+note+'</div>':'')
}
function readLevel(i){
 if(isGeneral()){
  const c=fullChains[generalRequest.chain],lv=c[i-1];
  return lv?getGeneralLevel({...generalRequest,n:i,lv}):null
 }
 return (view==='castle'?D.castle:annexLevels[view])[i-1];
}
function compare(s,n){
 const count=isGeneral()?fullChains[key()].length:(view==='castle'?D.castle:annexLevels[view]).length;
 if(count<2)return '';
 const left=n===count?n-1:n,right=left+1,a=readLevel(left),b=readLevel(right);
 if(!a||!b)return '';
 const fixed=comparison==='keep';
 const x=evaluate(a,fixed?new Map(s.goods):'max'),y=evaluate(b,fixed?new Map(s.goods):'max');
 const keys=new Set([...x.totals.keys(),...y.totals.keys()]);
 const quantities=[...new Set([...x.goods.keys(),...y.goods.keys()])];
 let rows=[],equal=[];
 const td=(k,v,d)=>v?esc(showNum(k,v.total,d)):'—';
 for(const id of keys){
  const p=x.totals.get(id),q=y.totals.get(id),item=p||q,k=item.k,delta=Number(((q?.total||0)-(p?.total||0)).toFixed(7));
  const pct=E[k]?.[1]==='%'&&!full.effectFormats?.[k]?.displayOnly;
  const change=!delta?'不变':pct?signed(delta*100)+' 个百分点':esc(showNum(k,delta,b,true));
  (delta?rows:equal).push('<tr><th>'+linkFx(k)+'<small>'+esc(item.s)+'</small></th><td>'+td(k,p,a)+'</td><td>'+td(k,q,b)+'</td><td>'+change+'</td></tr>');
 }
 const stock=quantities.map(k=>'<tr><th>投入 · '+esc(k)+'</th><td>'+(x.goods.get(k)||0)+'</td><td>'+(y.goods.get(k)||0)+'</td><td>'+signed((y.goods.get(k)||0)-(x.goods.get(k)||0))+'</td></tr>');
 const table=rs=>'<table><thead><tr><th>项目</th><th>'+romanAny(left)+' 级</th><th>'+romanAny(right)+' 级</th><th>变化</th></tr></thead><tbody>'+rs.join('')+'</tbody></table>';
 const limit=b.host?'城堡 '+romanAny(b.host)+' 级':b.gates?.find(g=>g.phase==='所需区划等级')?.text;
 const days=isGeneral()?dR21Duration(b):b.days+' 天';
 return '<section class="tgBox tgCompare"><div class="tgTitle"><h2>升级对照　'+romanAny(left)+' → '+romanAny(right)+'</h2>'+
 (quantities.length?'<div class="tgActions"><button data-ax="keep" aria-pressed="'+fixed+'">固定供货</button><button data-ax="full" aria-pressed="'+!fixed+'">两级满配</button></div>':'')+'</div>'+
 '<p class="tgSub">升至 '+romanAny(right)+' 级　'+[cost(b),esc(days),esc(limit||'')].filter(Boolean).join(' · ')+'</p>'+
 (quantities.length?'<small>'+(fixed?'沿用当前用货，按各级需求顺序分配整份。':'按各级分别满配，不改变实际投入。')+'</small>':'')+
 (stock.length||rows.length?table(stock.concat(rows)):'<p class="tgSub">当前条件下，列入试算的效果无变化。</p>')+
 (equal.length?'<details id="axSame"><summary>未变化的效果 · '+equal.length+' 项</summary>'+table(equal)+'</details>':'')+
 (x.missingGov.length||y.missingGov.length?'<p class="tgSub">未指定政体，相关税额未计入。</p>':'')+'</section>'
}
function output(s,n){
 return trOutput(s,n)
}
function overview(s,n){
 const goto=isGeneral()?generalRoute(activeDistrict,key(),n,'rules'):view+'/'+n+'/rules';
 const compact=[...s.totals.values()].filter(x=>x.supply||x.rule).slice(0,3);
 const items=[...s.goods].map(([g,q])=>esc(g)+' '+num(q)).join('　');
 return '<div class="axBrief"><div class="axHead"><b>'+(items?'本次用货　'+items:s.missingGov.length?'需选择伯爵领持有者政体':s.idle.length?'其他条件可查看 '+s.idle.length+' 条规则':'本级效果')+'</b>'+status(s)+link(goto,(s.d.extra.length?'调整条件与供货':'查看本级明细')+' →')+'</div>'+
 (compact.length?'<div class="axStrip">'+compact.map(x=>'<span><small>'+esc(x.s)+'</small> '+linkFx(x.k)+' <b>'+esc(showNum(x.k,x.total,s.d))+'</b></span>').join('')+'</div>':'')+'</div>'
}
const gateMarker=(d,n)=>{
 const text=d.host?'最低宿主 · 城堡 '+romanAny(d.host)+' 级':d.gates?.find(g=>g.phase==='所需区划等级')?.text;
 const main=isGeneral()?key()===district().primary:view==='castle',info=[text,n>1?'升级自 '+romanAny(n-1)+' 级':!main?'首建需空余附属槽':''].filter(Boolean);
 return info.length?'<span class="axGate">'+esc(info.join('　·　'))+'</span>':'';
};
function wrap(html,d,n,rules){
 if(!d||!html.includes('readingTabs')||view===tgKey)return html;
 normalizeFills();
 const doc=document.createElement('template');doc.innerHTML=html;
 const root=doc.content,gate=root.querySelector('.buildGates'),tabs=root.querySelector('.readingTabs');
 if(gate){
  gate.querySelector('summary')?.insertAdjacentHTML('beforeend',gateMarker(d,n));
  tabs.after(gate)
 }
 root.querySelectorAll('.r45-banner').forEach(el=>el.remove());
 if(!rules){
  trOverview(root,d,n);
  const summary=root.querySelector('.gx-summary'),desk=root.querySelector('.deskgrid');
  if(summary){
   if(!d.extra.length&&desk){
    summary.remove();
    const card=desk.querySelector('.scenarioBrief');
    if(card&&!card.querySelector('button,select')&&card.textContent.includes('本级未列额外条件效果'))card.remove();
    desk.classList.add('axFixed')
   }else if(desk){
    const fold=document.createElement('details');fold.className='axDetails';
    fold.innerHTML='<summary>基础效果与分项说明</summary>';desk.before(fold);fold.append(desk)
   }
  }else if(!['grindstone_maker_1','entrepot_aromatic_market_1','charcoal_production_1','court'].includes(key())&&d.extra.length&&!root.querySelector('.scenarioBrief')){
   (gate||tabs).insertAdjacentHTML('afterend',overview(evaluate(d),n))
  }
  return doc.innerHTML
 }
 root.querySelectorAll('.scenario,.mw-cards').forEach(x=>x.remove());
 if(view==='court')root.querySelector('#supplyResult')?.closest('.card')?.remove();
 for(const el of root.querySelectorAll('section.card'))if(el.querySelector('h2')?.textContent==='条件与供货')el.remove();
 const s=evaluate(d),f=filterInfo(d),focus=root.querySelector('.mw-build, .buildGates')||root.querySelector('.readingTabs');
 const body='<div class="scenario axPage" id="tg"><div class="spGrid">'+trRail(d,n,f)+'<div class="spOutput">'+output(s,n)+'</div></div></div>';
 focus.insertAdjacentHTML('afterend',body);
 const county=root.querySelector('[data-ar31-county]');
 if(county){
  const left=root.querySelector('.axRail'),result=county.querySelector('[data-ar31-result]');
  left.classList.add('trCounty');
  left.querySelector('.spRailHead h2').textContent='我的条件';
  left.querySelectorAll(':scope > .tgSub,:scope > .axReset').forEach(e=>e.remove());
  left.insertBefore(county,left.querySelector('.spSpec'));
  if(result){
   const block=document.createElement('section');block.className='tgBox trCountyOutput';
   block.innerHTML='<h2>目标伯爵领收益</h2>';block.append(result);
   root.querySelector('.spGrid > .spOutput').insertAdjacentElement('afterend',block)
  }
 }
 return doc.innerHTML
}
window.renderGeneralBuilding=function(r){const html=baseGeneral(r);return wrap(html,getGeneralLevel(r),r.n,r.section==='rules')};
window.buildingSheet=function(){const html=baseNative();return wrap(html,currentLevel(),levelMemory[view]||1,sectionTab==='rules')};
window.refreshScenario=function(){
 const panel=document.querySelector('.axPage');
 if(!panel)return previousRefresh.apply(this,arguments);
 normalizeFills();
 const actions=panel.querySelector('.spOutput'),open=[...actions.querySelectorAll('details[open]')].map(x=>x.id);
 const d=currentLevel(),n=generalRequest?.n||levelMemory[view]||1;
 const expanded=[...actions.querySelectorAll('.axExpand')].map(el=>el.getAttribute('aria-expanded')==='true');
 actions.innerHTML=output(evaluate(d),n);
 actions.querySelectorAll('.axExpand').forEach((el,i)=>{if(expanded[i])el.click()});
 for(const id of open){if(id&&$(id))$(id).open=true}
 panel.querySelectorAll('[data-group]').forEach(e=>e.value=[...e.options].find(o=>picked.has(o.value))?.value||'');
 panel.querySelectorAll('[data-flag]').forEach(e=>e.checked=picked.has(e.dataset.flag));
 if($('scale'))$('scale').value=scale;
 if($('preset'))$('preset').value=preset;
};
document.addEventListener('click',ev=>{
 const expand=ev.target.closest('.axExpand');
 if(expand){
  const on=expand.getAttribute('aria-expanded')==='true';
  expand.setAttribute('aria-expanded',!on);expand.textContent=expand.textContent.replace(on?'收起':'展开',on?'展开':'收起');return
 }
 const action=ev.target.closest('[data-ax]')?.dataset.ax;
 if(!action)return;
 const d=currentLevel();
 if(action==='zero'||action==='max')for(const {r} of evaluate(d).demand)fills.set(qKey(r),action==='zero'?0:r.times);
 if(action==='clear'||action==='reset'){
  const f=filterInfo(d);
  for(const id of [...picked])if(f.ids.has(id)||(f.culture&&['传统','文化支柱'].includes(D.choices[id]?.group)))picked.delete(id);
  if(f.culture)preset='';if(f.scales.size)scale=1;
  if(action==='reset')for(const r of d.extra)if(r.kind==='供货')fills.delete(qKey(r))
 }
 if(action==='keep'||action==='full')comparison=action;
 refreshScenario()
});
const oldDistrict=window.districtSheet;
window.districtSheet=function(){
 const html=oldDistrict(),meta=district();
 if(activeDistrict===castleDistrict||!meta||meta.withheld)return html;
 const one=(id,name)=>{
  const levels=fullChains[id];if(!levels?.length)return esc(name);
  const n=generalLevelMemory.get(activeDistrict+'/'+id)||1,d=getGeneralLevel({chain:id,n,lv:levels[n-1]});
  const goods=[...new Set(d.extra.filter(r=>r.kind==='供货').map(r=>r.good).filter(Boolean))];
  const hints=[cost(d),esc(dR21Duration(d)),goods.length?'可供 '+esc(goods.slice(0,4).join('、'))+(goods.length>4?' 等':''):d.extra.length?'有条件效果':''].filter(Boolean);
  return '<div class="axEntry"><div>'+link(generalRoute(activeDistrict,id,n),esc(name)+' →')+' <small>'+romanAny(n)+' / '+romanAny(levels.length)+'</small><div>'+hints.join(' · ')+'</div></div>'+link(generalRoute(activeDistrict,id,n,'rules'),(goods.length?'条件与供货':d.extra.length?'条件与收益':'效果明细')+' →')+'</div>'
 };
 const node=document.createElement('template');node.innerHTML=html;
 for(const section of node.content.querySelectorAll('section.card')){
  const label=section.querySelector('h2')?.textContent;
  if(label==='主建筑'||(label==='附属建筑'&&meta.children.length)){
   section.innerHTML='<h2>'+label+'</h2><div class="axList">'+(label==='主建筑'?one(meta.primary||meta.main,meta.mainName):meta.children.map(c=>one(c.id,c.name)).join(''))+'</div>'
  }
 }
 return node.innerHTML
};
window.paint()
})();

