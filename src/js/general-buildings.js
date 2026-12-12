function choiceAvailableOnThisPage(id){return view!=='general'?castleChoiceIds.has(id):(id.startsWith(b19Token)&&currentLevel()?.extra.some(r=>r.cR15Pair||r.tests.some(t=>t.requireCategory===b19Role)))||currentLevel()?.extra.some(r=>r.tests.some(t=>t.ids.includes(id))||r.cR16Horse!=null&&cR16HorseProviders.includes(id));}
function generalPotentialFilter(){
 if(view!=='general')return '';
 const options=checks('潜在商品');
 return options?'<fieldset><legend>当前地块潜在商品 · 可多选</legend><p class="scopeNote">按地块实际标记勾选，未勾选按没有该潜在商品试算。此项不代表产量、市场库存或供货是否已满足。</p><div class="flags">'+options+'</div></fieldset>':'';
}
function potentialMatchNote(d){
 if(view!=='general'||!d)return '';
 const groups=d.extra.map(r=>({r,test:r.tests.filter(t=>t.ids.some(x=>D.choices[x]?.category==='潜在商品'))})).filter(x=>x.test.length);
 if(!groups.length)return '';
 const matched=groups.filter(x=>x.test.every(t=>t.exclude!==t.ids.some(k=>picked.has(k))));
 return '<details class="panel" open><summary>符合当前地块潜在商品条件：'+matched.length+'／'+groups.length+' 条</summary><p class="scopeNote">只核对此地块有无相应潜在商品，不代表满足其他门槛或已产生收益。</p>'+matched.map(({r})=>'<p>'+esc(r.cond)+(r.good?'；供货商品：'+esc(r.good):'')+'</p>').join('')+'</details>';
}
function e26CountyDynastyFilter(){
 const options=view==='general'?checks('伯爵领持有者的宗族传承'):'';
 return options?'<fieldset><legend>伯爵领持有者的宗族传承</legend><p class="scopeNote">查所属伯爵领持有者的宗族，不查男爵领或建筑持有者自己的宗族。</p><div class="flags">'+options+'</div></fieldset>':'';
}
function additionalGeneralFilters(){if(view!=='general')return '';const classes=[...new Set(Object.entries(D.choices).filter(([id,c])=>c.group==='教义'&&choiceAvailableOnThisPage(id)).map(([,c])=>c.category))].filter(x=>!['dietary_restrictions','alcohol_restrictions'].includes(x));const labels={doctrine_gender:'性别教义',doctrine_clerical_function:'神职职能',doctrine_theocracy:'神职传统',doctrine_usury:'放贷规定',doctrine_pilgrimage:'朝圣规定',doctrine_funeral:'葬礼传统',doctrine_pluralism:'对外信仰态度',doctrine_head_of_faith:'信仰领袖'};return classes.map((c,i)=>chooser(c,labels[c]||('其他教义 '+(i+1)),'无相关教义')).join('');}
const levelCache=new Map();
const b19Role="伯爵领持有者政体", b19Token="county-government:";
const b19GovChoices={"feudal_government":"封建制","republic_government":"共和制","clan_government":"氏族制","tribal_government":"部落制","wanua_government":"村社制","mercenary_government":"佣兵团","holy_order_government":"军事修会","monastic_holy_order_government":"隐修修会","administrative_government":"行政制","landless_adventurer_government":"冒险者","nomad_government":"游牧制","herder_government":"牧民","celestial_government":"天朝制","mandala_government":"曼荼罗制","steppe_admin_government":"宫帐制","meritocratic_government":"贤能制","merchant_government":"商人","japan_administrative_government":"律令制","japan_feudal_government":"总领制","theocracy_government":"神权制","ecclesiastical_government":"教会制"}, b19Flags={"government_is_republic":["republic_government"],"government_is_tribal":["tribal_government","wanua_government"],"government_is_tribal_excluding_wanua":["tribal_government"],"government_is_wanua":["wanua_government"],"government_is_administrative":["administrative_government"],"government_uses_governor_efficiency":["administrative_government","celestial_government","steppe_admin_government","meritocratic_government","japan_administrative_government"],"government_is_mandala":["mandala_government"],"government_gets_theocratic_building_modifiers":["mandala_government","theocracy_government","ecclesiastical_government"],"government_extra_temple_district_building_slot":["mandala_government","theocracy_government","ecclesiastical_government"]};
const b19Exact=new Set(/* @json compact rules/b19Exact.json */ null);
function b19CountyEffectTest(building,path,wrapper,node,choices){
  const k=node.k,v=node.v;
  if(node.o!=="="||!b19Exact.has([building,path,wrapper,k,v,node.l].join("|")))return null;
  for(const [id,name] of Object.entries(b19GovChoices))choices[b19Token+id]||={name,group:b19Role,category:b19Role};
  return {ids:b19Flags[v].map(x=>b19Token+x),exclude:k==="not_parameter",requireCategory:b19Role};
}
function b19TestMatch(t,selected){
  const ids=t.requireCategory===b19Role?[...selected].filter(id=>id.startsWith(b19Token)&&Object.hasOwn(b19GovChoices,id.slice(b19Token.length))):null;
  if(ids&&ids.length!==1)return false;
  return t.exclude!==t.ids.some(id=>selected.has(id));
}
function b19CountyGovFilter(){
  return view==="general" && currentLevel()?.extra.some(r=>r.tests.some(t=>t.requireCategory===b19Role)) ? chooser(b19Role,b19Role,"未指定（不计入条件效果）") : "";
}
const adaptCtx={E,choices:D.choices,sourceChoices:{...full.choices,...D.providerIndex?.choices},params:{...D.providerIndex?.params},goodsLabels:full.goodsLabels||D.goodsLabels,full,effectLabels:full.effectLabels,effectFormats:full.effectFormats,confirmedEffectNames:full.confirmedEffectNames};
for(const [p,ids] of Object.entries(full.parameterChoices||full.paramIndex||{}))adaptCtx.params[p]=ids;
function getGeneralLevel(r){
 const id=r.lv||generalGraph.chains[r.chain]?.[r.n-1];if(!id)return null;
 if(!levelCache.has(id))levelCache.set(id,adaptFullLevel(id,full.effects.levels[id],full.conditions.buildings[id],adaptCtx));
 return levelCache.get(id);
}
const romanAny=n=>rom[n]||['','','','','','','VI','VII','VIII','IX','X'][n]||String(n);
const isNumeric=v=>typeof v==='number'&&Number.isFinite(v);
const usableRule=r=>!r.untested&&!r.displayOnly&&(r.kind!=='供货'||(Number.isInteger(r.times)&&r.times>=0&&r.times<=10000&&isNumeric(r.need)&&r.need>0))&&r.effects.every(t=>isNumeric(t[1]));
const safeEffect=(k,v,scope)=>isNumeric(v)?row(k,v,scope):'<div class="row"><div>'+esc(E[k]?.[0]||'原版效果')+(scope?'<small>'+esc(scope)+'</small>':'')+'</div><b>按条件结算，数值未确认</b></div>';
function generalBareLevelName(name,n){
 const tail=romanAny(n), value=String(name||'').trimEnd();
 return value.endsWith(' '+tail)||value.endsWith('　'+tail)?value.slice(0,-tail.length).trimEnd():value;
}
function generalLabel(name,n){return generalBareLevelName(name,n)+' '+romanAny(n);}
const e29PreviouslyProved=new Set(['iron_pillar_of_delhi_01_district','qutb_minar_01_district','angkor_wat_01_district','temples_angkor_01_district']);
function e29VerifiedHint(r){
 const host=D.districts[r.district];if(!host||r.chain!==(host.primary??host.main))return '';
 return e27PublicIdentityHints[r.district]||(e29PreviouslyProved.has(r.district)?fullTree.locationHints?.districts?.[r.district]||'':'');
}
function e29DocumentName(r,n){
 const hint=e29VerifiedHint(r);
 return hint?treeHint(generalBareLevelName(getGeneralLevel(r)?.name||treeBuildingName(r.lv),n),hint)+' '+romanAny(n):generalLabel(treeBuildingName(r.lv),n);
}
const dR21LifecycleStatus=/* @json compact rules/dR21LifecycleStatus.json */ null;
const dR21LifecycleLabels={
project_upgrades_existing:['通过工程升级','相关工程达到完工条件后，会升级符合条件的现有建筑，不是另排一项建筑施工。进度请看工程界面。'],
project_adds_building:['通过工程添加','相关工程完工时，在满足该项目分支条件时添加本级建筑；建筑本身未单列基础工期。'],
project_places_district_primary:['通过工程设立区划','相关工程完工时设置或添加对应区划，本级是该区划的主建筑；建筑本身未单列基础工期。'],
contribution_places_district_primary:['通过地块捐助设立','所在工程的特定地块捐助完成后，才在指定地块设立对应长城区段。不能把所有段落当作整个工程完工时统一出现。'],
event_conversion:['由事件转换','事件临时打开许可并尝试将普通比萨塔区划换成比萨斜塔区划，随后撤销许可；不是另排一项建筑施工。'],
start_preplaced:['新开局设置',"新开局时，原版脚本在35个指定地块添加长城区划，本级是其主建筑。这段属于开局设置，不用作为新的长城工程排队；建筑未单列基础工期。"]
};
const dR21Duration=(d)=>Number.isFinite(d.days)?esc(d.days)+' 天':dR21LifecycleLabels[dR21LifecycleStatus[d.id]]?'未单列天数 · '+dR21LifecycleLabels[dR21LifecycleStatus[d.id]][0]:'原版未单列基础工期';
const dR21LifecycleCard=d=>{const row=dR21LifecycleLabels[dR21LifecycleStatus[d.id]];return row&&!Number.isFinite(d.days)?card('如何建成', '<p>'+esc(row[1])+'</p>') :'';};
const aR31DuchyProof=/* @json compact rules/aR31DuchyProof.json */ null;
const aR31DuchyNames={tradition_metal_craftsmanship:"金属工人",innovation_coking:"炼焦"};
function aR31LocalCountyRules(d){
 if(d?.path!=="common/buildings/00_duchy_capital_buildings.txt" || !Object.hasOwn(aR31DuchyProof,d.id))return [];
 return aR31DuchyProof[d.id].filter(([line,provider,fx])=>{const r=d.extra.find(x=>x.line===line);return r&&r.kind==="条件"&&r.displayOnly&&!r.untested&&r.tests.length===1&&r.tests[0].exclude===false&&r.tests[0].ids.length===1&&r.tests[0].ids[0]===provider&&r.effects.length===fx.length&&r.effects.every((x,i)=>x[0]===fx[i][0]&&x[1]===fx[i][1]&&x[2]==="该公爵领内每个符合文化条件的法理伯爵领（公爵领首府建筑）");});
}
function aR31CountyEvaluate(d,target,member,pickedCulture){
 const lines=aR31LocalCountyRules(d),label=(typeof target==="string"?target.trim():"").slice(0,80);
 if(!label||member!=="yes")return {county:label,rows:[],status:member==="no"?"不在法理公国之内，不计入。":"请填写目标伯爵领，并确认属于该法理公国。"};
 const rows=lines.filter(([,provider])=>pickedCulture.includes(provider));return {county:label,rows,status:rows.length?"":"未选中该县适用的传统或革新，不计入。"};
}
function aR31CountyResult(d,target,member,values){
 const v=aR31CountyEvaluate(d,target,member,values);if(v.status)return "<p>"+esc(v.status)+"</p>";
 return "<h4>目标伯爵领："+esc(v.county)+"</h4>"+v.rows.map(([,provider,fx])=>"<div class=\"rule\"><b>"+esc("目标县文化 · "+(provider.startsWith("innovation_")?"革新「":"传统「")+aR31DuchyNames[provider]+"」")+"</b>"+fx.map(([k,x])=>row(k,x,"仅此目标伯爵领")).join("")+"</div>").join("");
}
function aR31CountyCard(d){
 const lines=aR31LocalCountyRules(d), providers=[...new Set(lines.map(x=>x[1]))]; if(!lines.length)return "";
 return "<section class=\"card\" data-ar31-county=\""+esc(d.id)+"\"><h3>逐县试算 · 公爵首府建筑</h3><p>在公爵首府建筑生效的前提下，只试算一个目标伯爵领。填入该县及其文化条件；当前地产、首府或持有者的文化不会代入，此处结果不计入当前地产小计。</p><div class=\"fields\"><label>目标伯爵领名称<input type=\"text\" autocomplete=\"off\" maxlength=\"80\" data-ar31-name></label><label>目标县是否属该法理公国<select data-ar31-member><option value=\"\">未确认</option><option value=\"yes\">是，属于法理公国</option><option value=\"no\">否，不属于法理公国</option></select></label></div><fieldset><legend>目标县文化</legend>"+providers.map(id=>"<label><input type=\"checkbox\" data-ar31-culture value=\""+esc(id)+"\">"+esc((id.startsWith("innovation_")?"已解锁革新「":"具备传统「")+aR31DuchyNames[id]+"」")+"</label>").join("")+"</fieldset><div aria-live=\"polite\" data-ar31-result>"+aR31CountyResult(d,"","",[])+"</div></section>";
}
function aR31CountyInput(event){
 const card=event.target?.closest?.("[data-ar31-county]");if(!card)return;const d=currentLevel();if(d?.id!==card.dataset.ar31County)return;
 const box=(card.closest(".spGrid")||card).querySelector("[data-ar31-result]");if(!box)return;
 box.innerHTML=aR31CountyResult(d,card.querySelector("[data-ar31-name]")?.value,card.querySelector("[data-ar31-member]")?.value,[...card.querySelectorAll("[data-ar31-culture]:checked")].map(x=>x.value));
}
document.addEventListener("input",aR31CountyInput);document.addEventListener("change",aR31CountyInput);
function govBranchPreview41(d){
 const group='伯爵领持有者政体';const ids=['county-government:tribal_government','county-government:wanua_government'];
 const supply=d.extra.filter(x=>x.kind==='供货'&&x.cR15Pair&&usableRule(x));if(!supply.length)return '';
 const fixed=d.extra.filter(x=>{const t=x.tests[0];return x.kind==='条件'&&usableRule(x)&&x.tests.length===1&&t.requireCategory===group&&t.ids.length===2&&ids.every(y=>t.ids.includes(y));});
 const fx=([k,v,o])=>esc(o)+' · '+link('effects/'+k,esc(E[k][0])+' ↗')+' '+esc(k==='monthly_woodland_tax'?(v>0?'+':'')+String(v)+'／月':fmt(k,v));
 const two=(fixedRows,branch)=>fixedRows.map(x=>'<p><b>不要求供货：</b>'+x.effects.map(fx).join('；')+'</p>').join('')+supply.map(x=>'<p><b>每份 '+esc(x.need)+' 单位'+esc(x.good)+'：</b>'+fx(x.effects[x.cR15Pair[branch]])+'（'+(c37SupplyConvention(x)?'工作台按 1 份试算':'最多 '+esc(x.times)+' 份')+'）</p>').join('');
 return card('按政体查看收益','<p class="scopeNote">看所属伯爵领持有者的政体。下列两栏只能取其一；这是原版条件对照，未自动计入当前试算小计。</p><div class="rule" data-r41-gov-branch="tribal"><b>部落制或村社制</b>'+two(fixed.filter(x=>!x.tests[0].exclude),'tribal')+'</div><div class="rule" data-r41-gov-branch="non-tribal"><b>其他政体</b>'+two(fixed.filter(x=>x.tests[0].exclude),'nonTribal')+'</div>');
}
function r44SourceDisplay(id,k,v){
 const inf=['stationed_skirmishers_control_value_add','stationed_heavy_infantry_control_value_add','stationed_pikemen_control_value_add'];
 const cav=['stationed_heavy_cavalry_control_value_add','stationed_archer_cavalry_control_value_add','stationed_camel_cavalry_control_value_add','stationed_elephant_cavalry_control_value_add','stationed_light_cavalry_control_value_add'];
 const x=/^(city_watch|ceremony_office)_([1-5])$/.exec(id);
 if(x&&Number(x[2])===v&&(x[1]==='city_watch'?inf:cav).includes(k))return '+'+String(v)+'（原版脚本加值）';
 const health={tomb_of_cyrus_01:0.1,hosios_loukas:0.05,kairouan_basins_01:0.1};
 if(k==='negate_health_penalty_add'&&Object.hasOwn(health,id)&&health[id]===v)return '+'+String(v)+'（脚本系数，不表示百分比）';
 return null;
}
function renderGeneralBuilding(r){
 const d=getGeneralLevel(r),n=r.n,rt=(level=n,section=r.section)=>generalRoute(r.district,r.chain,level,section),host=D.districts[r.district],chain=generalGraph.chains[r.chain];
 if(!d||!host)return card('建筑资料','该入口缺少可定位的原版定义。');
 const title=esc(treeHint(generalBareLevelName(d.name,n),e29VerifiedHint(r))),cost=Object.entries(d.costs||{}).map(([k,v])=>esc(v)+' '+esc(k)).join('、')||'无明示基础造价';
 const head='<div class="workhead"><div><small>'+link('district/'+r.district,esc(host.name))+'　›　'+(r.chain===(host.primary??host.main)?'主建筑':'附属建筑')+'</small><h1>'+title+' <i>'+romanAny(n)+'</i></h1></div><div class="gradepick" role="group" aria-label="建筑等级">'+chain.map((_,i)=>'<a class="pill" aria-current="'+(i+1===n?'page':'false')+'" href="#'+esc(publicAlias.encode(rt(i+1)))+'" aria-label="'+title+' '+romanAny(i+1)+' 级">'+romanAny(i+1)+'</a>').join('')+'</div></div>'+
 '<div class="statstrip"><span>基础造价 <b>'+cost+'</b></span><span>工期 <b>'+(esc(dR21Duration(d)))+'</b></span><span>宿主 <b>'+esc(host.name)+'</b></span></div>'+
 '<nav class="readingTabs" aria-label="建筑详情"><a class="pill" aria-current="'+(r.section!=='rules'?'page':'false')+'" href="#'+esc(publicAlias.encode(rt(n,'overview')))+'">建筑概览</a><a class="pill" aria-current="'+(r.section==='rules'?'page':'false')+'" href="#'+esc(publicAlias.encode(rt(n,'rules')))+'">条件与供货</a></nav>';
 const gd=full.conditions.districts[r.district],gates=(d.gates||[]).map(g=>'<p><b>'+esc(g.phase)+'</b>　'+esc(g.text)+'</p>').join('');
 const primaryPort=r.district==='port_district'&&r.chain===(host.primary??host.main);
 const explainPort=g=>{
  const t=String(g.text||'');
  const old='至少满足一项（地块沿海；地块临河）；是伯爵领首府';
  return primaryPort?t.replace(old,'地块必须是伯爵领首府，且沿海或被游戏判定为沿河地块。'):t;
 };
 const dg=(gd?.conditions||[]).filter(g=>g.text).map(g=>'<p><b>区划 · '+esc(g.phase)+'</b>　'+esc(explainPort(g))+'</p>').join('');
 const completionPhase=g=>/完工|竣工|on_(?:complete|built)/.test(g.phase||'');
 const readGate=g=>'<p><b>'+esc(g.phase)+'</b>　'+esc(explainPort(g))+'</p>';
 const cityFirst=r.district==='city_holding_district'&&r.chain===(host.primary??host.main)&&n===1;
 const aR35LocationCulture=/* @json compact rules/aR35LocationCulture.json */ null[d.id];
 const builtRules=(d.gates||[]).filter(g=>!completionPhase(g)).map(g=>{
   const prefix="满足（该对象的文化：已解锁革新：包买制）";
   if(!aR35LocationCulture || aR35LocationCulture[0]!==d.path || aR35LocationCulture[1]!==g.line || g.phase!=="建造或升级门槛" || !g.text?.startsWith(prefix+"；"))return g;
   return {...g,text:"满足（当前建造地块的文化已解锁革新「包买制」；不检查地产持有者的文化）"+g.text.slice(prefix.length)};
 });
 const eligibility=cityFirst?builtRules.map(g=>{
  if(/建造或升级门槛|游戏显示未达条件/.test(g.phase)&&['部落制','村社制','游牧制','牧民营地'].every(t=>g.text.includes(t))){
    return '<p><b>首建限制</b>　地产持有者不能是部落制（含村社制）、游牧制或牧民。整个伯爵领内不能有部落地产、游牧聚落或牧民营地。</p>';
  }
  return readGate(g);
 }).join(''):builtRules.map(readGate).join('');
 const finish=(d.gates||[]).filter(completionPhase);
 const reply=finish.length?details('完工后的触发效果（不影响建造资格）',finish.map(g=>{
   const a=String(g.text||'').split(/\s+同时还有以下分支需继续核对[：:]/u);
   const addition=String(g.text||'').split(/\s+补充[：:]/u);
   return a.length>1?'<p>'+esc(a[0])+'</p>'+details('展开该条的核对细节',readGate(g)):addition.length>1?'<p>'+esc(addition[0])+'</p>'+details('展开该条的核对细节',readGate(g)):readGate(g);
 }).join('')):'';
 const conditions=card('建造与生效条件',((r.chain!==(host.primary??host.main)&&n===1)?'<p>首建须有空余附属建筑槽。</p>':'')+(n>1?'<p>从本建筑 '+romanAny(n-1)+' 级升级。</p>':'')+(eligibility+dg||'<p>原版定义未列出额外建造或生效条件。</p>'),'buildGates');
 const aR20Shown=(k,v)=>{const exact=r44SourceDisplay(d.id,k,v);if(exact!==null)return exact;const w=/* @json compact rules/level-hints.json */ null[d.id]?.[k]; return Array.isArray(w)&&w[0]===v?w[1]+"（攻略同条对照；游戏单位未核）":null;};
 const additionalBase=(d.baseDetails||[]).map(q=>{
   const [k,v,scope]=q.effect;
   const label=E[k]?.[0]||'原版效果';
   const shown=(!q.cond&&aR20Shown(k,v))||q.display||(!isNumeric(v)?'表达式未解':fmt(k,v));
   return '<div class="row"><div>'+link('effects/'+k,label+' ↗')+'<small>'+esc([scope,q.cond].filter(Boolean).join(' · '))+'</small></div><b>'+esc(shown)+'</b></div>';
 }).join('');
 const basic=card('基础效果',(d.base.map(t=>{const w=aR20Shown(t[0],t[1]);return w===null?safeEffect(...t):row(...t,w);}).join('')||(additionalBase?'':'本级没有独立基础修正。'))+(additionalBase?details('原版附带效果与说明',additionalBase):''));
 const aR21TerrainLabel=(id,x)=>{const line={"pb_villages_01":6403,"pb_villages_02":6654,"pb_villages_03":6839,"pb_villages_04":7025}[id];return line===x.line&&x.cond==='适用规则：须满足沙漠旅者；地形细则待核'?'须具备文化传统「沙漠旅者」，且当前地产的地形是沙漠':x.cond||'通用';};
 const detailRules=d.extra.map(x=>'<div class="rule"><b>'+esc({"knights_stables_1":1652,"knights_stables_2":1781,"knights_stables_3":1921,"knights_stables_4":2061,"knights_stables_5":2200}[d.id]===x.line&&x.cond==='适用规则：须满足象兵'?'须由建筑拥有者所属文化解锁文化革新「象兵」':aR21TerrainLabel(d.id,x))+'</b>'+(x.good?'<p>'+esc(x.good)+(isNumeric(x.need)?'：每份 '+esc(x.need)+' 单位':'：每份耗量由游戏判定')+(isNumeric(x.times)?'，'+(c37SupplyConvention(x)?c37CapLabel:'最多 '+esc(x.times)+' 份'):'，上限未能静态确认')+'</p>':'')+x.effects.map(([k,v,s],i)=>(x.c30Guide||x.c31Guide)?c30GuideNote(x):x.cR20Guide?.effects[k]?'<p>'+link('effects/'+k,E[k][0]+' ↗')+' '+esc(s)+' · 每份 '+cR20SignedValue(v)+'（攻略显示口径）</p>':safeEffect(k,v,s+(x.good?' · 每份':'')+cR15BranchLabel(x,i))).join('')+d31TravelScope(d,x)+d32ElephantOwner(d,x)+d33OwnerGuide(d,x)+'</div>');
 const rules=detailRules.length?details('查看本级全部条件分支（'+detailRules.length+'）',detailRules.join('')):'';
 normalizeFills();
 const canCalc=d.extra.some(usableRule), canFilterPotential=d.extra.some(rule=>rule.tests.some(t=>t.ids.some(x=>D.choices[x]?.category==='潜在商品')));
 const a45Snapshot=[],a45Result=d.extra.length?scenarioResults(true,a45Snapshot):'本级未列额外条件效果。'; const detail=(r.section==='overview'?a45ProductionOverview(d,a45Snapshot)+r43ResaleOverview(d,a45Snapshot):'')+card('当前条件收益',a45Result+'<p>'+link(rt(n,'rules'),(canCalc||canFilterPotential?'调整':'查看')+'条件与供货 →')+'</p>','scenarioBrief');
 const focus=r.focus?generalHitOrigin(r):'';
 return head+conditions+focus+d30BurialCountyEligibility(d)+(r.section==='overview'?dR21LifecycleCard(d):'')+(r.section==='rules'?((canCalc||canFilterPotential)?rulesForCastle():'')+aR31CountyCard(d)+rules||card('条件与供货','本级未列额外条件效果。'):'<div class="deskgrid"><div>'+basic+govBranchPreview41(d)+'</div><div>'+detail+'</div></div>')+reply+annexSource(d);
}
