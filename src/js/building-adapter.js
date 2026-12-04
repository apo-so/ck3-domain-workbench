// Isolated Build 26928163 bridge from verified payload into native castle annex levels.
// C lane: Build 26928163 exact paired nested government tax selectors.
const cR16Evidence=/* @json compact rules/cR16Evidence.json */ null;
const cR16HorseProviders = Object.keys(cR16Evidence.horseProviders);
const cR16InfluenceIds = Object.keys(cR16Evidence.governments);
const cR16InfluenceFlags = new Set(Object.entries(cR16Evidence.influence).map(([key,v])=>key.slice(0,key.lastIndexOf(':'))+':'+v.flagLine));
const cR16HorseNote = '骑射补益检查所属伯爵领文化；选择马上领主或鞍马为家时才计入，同一条只计一次。';
for(const [id,g] of Object.entries(cR16Evidence.governments))D.choices[id] ||= {name:g.name,group:'政体',category:'政体'};
for(const [id,g] of Object.entries(cR16Evidence.horseProviders))D.choices[id] ||= {name:g.name,group:'传统',category:'传统'};
for(const [key,v] of Object.entries(cR16Evidence.equivalentMaintenanceFormats))E[key]=[v.name,v.unit];
function cR16HorseIndex(id,path,r){
 const p=cR16Evidence.horse[id+':'+r.line];if(!p||p.path!==path||r.kind!=='供货')return null;
 const idx=r.effects.findIndex(e=>e.key===p.key&&e.scope===p.scope&&e.line===p.effectLine&&e.raw===p.raw&&e.value===p.value&&e.tests?.length===1&&e.tests[0].k==='parameter'&&e.tests[0].o==='='&&e.tests[0].v==='unlock_maa_horse_archers'&&e.tests[0].l===p.testLine);
 return idx<0?null:idx;
}
function cR16PairedSaddler(id,path,r){
 const p=cR16Evidence.horse[id+':'+r.line];if(!p||p.path!==path||!/^saddlers_[1-5]$/.test(id)||p.otherNested.length!==2)return null;
 const verify=t=>p.otherNested.find(e=>e.scope==='province_government_modifier'&&e.tests.length===1&&e.tests[0].k===t&&e.tests[0].v==='government_is_tribal'&&e.tests[0].o==='='&&e.tests[0].l===e.line-1);
 const raw={path,tribal:verify('parameter'),nonTribal:verify('not_parameter')};
 if(!raw.tribal||!raw.nonTribal||raw.tribal.key!==raw.nonTribal.key)return null;
 return {path,tribal:{...raw.tribal,testLine:raw.tribal.tests[0].l},nonTribal:{...raw.nonTribal,testLine:raw.nonTribal.tests[0].l}};
}

const cR15SupplyRules=/* @json compact rules/cR15SupplyRules.json */ null,cR15Governments={"tribal_government":{"tribal":true,"line":258,"flagLine":311,"player":"部落制"},"wanua_government":{"tribal":true,"line":347,"flagLine":408,"player":"村社制"},"administrative_government":{"tribal":false,"line":573,"flagLine":null,"player":"行政制"},"celestial_government":{"tribal":false,"line":937,"flagLine":null,"player":"天朝制"},"steppe_admin_government":{"tribal":false,"line":1262,"flagLine":null,"player":"宫帐制"},"meritocratic_government":{"tribal":false,"line":1416,"flagLine":null,"player":"贤能制"}};
for(const [id,g] of Object.entries(cR15Governments))D.choices[id] ||= {name:g.player,group:'政体',category:'政体'};
function cR15SupplyPair(id,path,r,what){
 const p=cR15SupplyRules[id+':'+r.line]||cR16PairedSaddler(id,path,r);
 if(!p||r.kind!=='供货'||p.path!==path||!Number.isFinite(r.need?.value)||r.need.value<=0||!what.every(f=>f.calculationSafe))return null;
 const horse=cR16HorseIndex(id,path,r),nested=r.effects.map((e,i)=>({e,i})).filter(x=>x.e.tests?.length&&x.i!==horse);
 if(nested.length!==2)return null;
 const one=(type,proof)=>nested.find(({e})=>e.key===proof.key&&e.scope===proof.scope&&e.line===proof.line&&e.raw===proof.raw&&e.value===proof.value&&e.tests.length===1&&e.tests[0].k===type&&e.tests[0].o==='='&&e.tests[0].v==='government_is_tribal'&&e.tests[0].l===proof.testLine);
 const yes=one('parameter',p.tribal),no=one('not_parameter',p.nonTribal);
 if(!yes||!no||yes.i===no.i)return null;
 return {tribal:yes.i,nonTribal:no.i};
}
function cR15ScenarioSupply(r,selected){
 if(!r.cR15Pair&&r.cR16Horse==null)return r;
 const gov=[...selected].filter(key=>key.startsWith(b19Token)).map(key=>key.slice(b19Token.length));
 const chosen=gov.length===1&&Object.hasOwn(b19GovChoices,gov[0])?{tribal:b19Flags.government_is_tribal.includes(gov[0])}:null;
 const state=r.cR15Pair?(chosen?(chosen.tribal?'tribal':'nonTribal'):'unknown'):null;
 const p=r.cR15Pair,horse=r.cR16Horse,horseThanks=cR16HorseProviders.some(id=>selected.has(id));const effects=r.effects.filter((_,i)=>(i!==horse||horseThanks)&&(!p||i!==p.tribal&&i!==p.nonTribal||state!=='unknown'&&i===p[state]));
 return {...r,effects,cR15State:state,cR16HorseState:horse==null?null:horseThanks?'active':'not_applied'};
}
function cR15BranchLabel(r,i){
 if(r.cR16Horse===i)return ' · 伯爵领文化采用马上领主或鞍马为家';
 return !r.cR15Pair?'':i===r.cR15Pair.tribal?' · 伯爵领持有者为部落制或村社制':i===r.cR15Pair.nonTribal?' · 伯爵领持有者为已选的非部落政体':'';
}
const cR15StateNote='这里检查所属伯爵领持有者的政体。请在「伯爵领持有者政体」明确选择一项；未选或选择冲突时，未将该税收分支计入。';

const cR17SupplyFmtEvidence=/* @json compact rules/cR17SupplyFmtEvidence.json */ null;
function cR17EligibleSupplyEffect(id,path,r,row,context){
 const proof=cR17SupplyFmtEvidence.rows[id+':'+r.line+':'+row.key];
 if(!proof||r.kind!=='供货'||!Array.isArray(r.effects)||proof.path!==path||proof.effectLine!==row.line||proof.raw!==row.raw||proof.value!==row.value||proof.scope!==row.scope||row.tests?.length)return false;
 const display=context.effectFormats?.[row.key], format=cR17SupplyFmtEvidence.formats[row.key];
 return !!display?.verified&&display.displayOnly===true&&display.fixed===true&&Number.isFinite(row.value)&&format?.scale===display.scale&&format.decimals===display.decimals&&format.prefix===display.prefix&&format.suffix===display.suffix;
}

const cR19CeremonyIndex=/* @json compact rules/cR19CeremonyIndex.json */ null;
function cR19CeremonyBranch(id,path,r){
 const proof=cR19CeremonyIndex[id+':'+r.line];
 if(!proof||proof.path!==path||r.kind!=='供货'||r.good?.length!==1||r.good[0]!==proof.good||r.need?.value!==10)return null;
 const gate=r.tests.find(t=>t.k===proof.k&&t.o==='='&&t.v===proof.v&&t.l===proof.l);
 return gate?proof.branch:null;
}
const cR19CeremonyText={
 clothes:'衣物类：只在信仰没有抑制衣物需求时适用。「禁止杀生」或「自然原始主义」会关闭这条需求。',
 textiles:'纺织品：只在信仰禁止使用皮革时适用，本版由「禁止杀生」触发。只抑制衣物需求，并不会打开这条需求。'
};
function cR19CeremonyStatus(level){
 const rules=level?.extra?.filter(r=>r.cR19Branch)||[];
 if(rules.length!==2||!rules.some(r=>r.cR19Branch==='clothes')||!rules.some(r=>r.cR19Branch==='textiles'))return '';
 const active=rules.filter(matches).map(r=>r.cR19Branch==='clothes'?'衣物类':'纺织品');
 const failed=rules.filter(r=>!matches(r)).map(r=>r.cR19Branch==='clothes'?'衣物类':'纺织品');
 const result=active.length?'适用：'+active.join('、')+(failed.length?'；不适用：'+failed.join('、'):'')+'。':'衣物类、纺织品两条供货都不适用。';
 return '<p class="scopeNote"><b>按当前所选信仰条件：</b>'+esc(result)+' 两条分别检查；适用不等于已供货。兵种控制力如列入攻略口径试算，仍不代表游戏实测。</p>';
}

const cR20GuideProof=/* @json compact rules/cR20GuideProof.json */ null;
const cR20GuideNote='攻略标示（B站 1.21.0）×已满足份数；仅作工作台试算，不是游戏实测结算。';
function cR20GuideRule(id,path,r){
 const p=cR20GuideProof.records[id+':'+r.line];
 if(!p||p.path!==path||r.kind!=='供货'||r.good.length!==1||p.good!==r.good[0]||p.amount!==r.need?.value||p.amountExpression!==r.need?.raw||p.capDeclared!==(r.times?.value??null)||r.scale!=null)return null;
 const signature=x=>JSON.stringify([x.k,x.o,x.v,x.l]);
 const gate=r.tests.filter(t=>!['amount','trade_good','trade_good_category','can_be_filled_multiple_times'].includes(t.k)).map(signature).sort();
 if(JSON.stringify(gate)!==JSON.stringify(p.conditions.map(signature).sort())||r.effects.length!==Object.keys(p.effects).length)return null;
 if(r.effects.some(x=>{const e=p.effects[x.key];return !e||e.line!==x.line||e.value!==x.value||e.raw!==x.raw||e.scope!==x.scope||x.tests?.length||e.display!=='+1';}))return null;
 return p;
}
const cR20SignedValue=v=>Number.isFinite(v)?(v>0?'+':'')+String(Object.is(v,-0)?0:v):'—';
const cR20RowFmt=(r,k,v)=>r.cR20Guide?.effects[k]?cR20SignedValue(v):fmt(k,v);

const dR23TempleProof={"pb_temple_01":{"line":2421,"alias":"province_size_tier_1","value":10,"delta":0.02,"scalarLine":78,"growthLine":109},"pb_temple_02":{"line":2825,"alias":"province_size_tier_2","value":20,"delta":0.04,"scalarLine":79,"growthLine":110},"pb_temple_03":{"line":3215,"alias":"province_size_tier_3","value":30,"delta":0.06,"scalarLine":80,"growthLine":111},"pb_temple_04":{"line":3610,"alias":"province_size_tier_4","value":40,"delta":0.08,"scalarLine":81,"growthLine":112}};
const d26Proof=/* @json compact rules/d26Proof.json */ null;
const d28CitadelProof={"temple_citadel_01":1448,"temple_citadel_02":3184,"temple_citadel_03":4832,"temple_citadel_04":6453};
const d29HerderProof={"300":["ethos_communal_herders_bonus","ethos_communal","集体"],"305":["better_herders_pasturalists","tradition_pastoralists","牧人"]};
const d30BurialProof={"burial_site_01":[896,1],"burial_site_02":[948,1],"burial_site_03":[998,2],"burial_site_04":[1048,3],"burial_site_05":[1098,3]};
function d30BurialCountyEligibility(d){
const p=d30BurialProof[d?.id];
if(!p||d.path!=="common/buildings/00_duchy_capital_buildings.txt")return "";
const r=d.extra.find(x=>x.line===p[0]);
if(!r?.modelOnly||r.evidenceGap||r.effects.length!==1||r.effects[0][0]!=="popular_opinion_add"||r.effects[0][1]!==p[1]||r.tests.length!==1||r.tests[0].ids.length!==1||r.tests[0].ids[0]!=="tenet_ancestor_worship"||r.tests[0].exclude)return "";
return '<section class="panel" data-burial-county-check><h3>祖先崇拜：逐个伯爵领判断</h3><p>墓地须是公爵领首府建筑。请检查你要看的那个伯爵领，而不是墓地主人或首府的信仰。</p><ul><li>该伯爵领法理上属于此公爵领，且当地信仰礼仪有「祖先崇拜」：该伯爵领的民众好感 '+esc(fmt("popular_opinion_add",p[1]))+'。</li><li>该伯爵领虽在法理范围内、但当地信仰礼仪没有此信条：该郡不获得这项加成。</li><li>该伯爵领不在法理范围内：即使有此信条，也不获得这项加成。</li></ul><p>这里不读取存档、不判断某个实际伯爵领，也不汇总整个公爵领。</p></section>';
}
const d31TravelProof=/* @json compact rules/d31TravelProof.json */ null;
function d31TravelScope(d,r){
const p=d31TravelProof[d?.id];
if(!p||d.path!==p[3]||r.line!==p[0]||!r.modelOnly||r.evidenceGap||r.effects.length!==1||r.effects[0].join("|")!==["travel_danger",p[1],"所属伯爵领"].join("|")||r.tests.length!==1||r.tests[0].ids.length!==1||r.tests[0].ids[0]!=="tenet_love_thy_neighbour"||r.tests[0].exclude)return "";
return '<p class="scopeNote" data-travel-county-scope>只检查本地块所属伯爵领的信仰礼仪。当地礼仪有「爱你的近人」时，这项旅行危险修饰只作用于该伯爵领；没有此信条则不获得这项修饰。这里列的是伯爵领修正值，不是百分比，不推算人物或整条路线的旅行危险。</p>';
}
const d32ElephantProof={"knights_stables_1":[1652,1],"knights_stables_2":[1781,1],"knights_stables_3":[1921,2],"knights_stables_4":[2061,2],"knights_stables_5":[2200,3]};
const d33GuideProof={"knights_stables_1":[1652,1,"+1"],"knights_stables_2":[1781,1,"+1"],"knights_stables_3":[1921,2,"+2"],"knights_stables_4":[2061,2,"+2"],"knights_stables_5":[2200,3,"+3"]};
function d33OwnerGuide(d,r){
const p=d33GuideProof[d?.id];
if(!p||!d32ElephantOwner(d,r)||p[0]!==r.line||r.effects[0][1]!==p[1]||cR20SignedValue(p[1])!==p[2])return "";
return '<details class="panel" data-owner-guide-trial><summary>攻略显示试算：假定建筑拥有者的文化已解锁「象兵」</summary><p>在这项假设下，'+link("effects/elephant_cavalry_control_value_add","建筑拥有者的象骑兵控制力")+' <b>'+esc(p[2])+'</b>（攻略显示，不是百分比）。</p><p>若拥有者文化没有解锁，则不获得这条修饰；当地伯爵领文化有无「象兵」不改变这项判断。</p><p>此处只核对单条效果在攻略中的显示，不计入已核可计算小计，不是游戏实测。</p></details>';
}
function d32ElephantOwner(d,r){
const p=d32ElephantProof[d?.id];
if(!p||d.path!=="common/buildings/regular_district_buildings/00_household_district_buildings.txt"||p[0]!==r.line||!r.evidenceGap||r.effects.length!==1||r.effects[0].join("|")!==["elephant_cavalry_control_value_add",p[1],"建筑拥有者"].join("|")||r.tests.length!==1||r.tests[0].ids.length!==1||r.tests[0].ids[0]!=="innovation_elephantry"||r.tests[0].exclude)return "";
return '<p class="scopeNote" data-elephant-owner-note>只检查建筑拥有者的文化是否已解锁「象兵」，不是检查所在地伯爵领的文化。满足时，修饰的是建筑拥有者的象骑兵控制力，不是地产控制力，也不要求象骑兵驻扎在这里。游戏内部计量单位和换算尚未核实，原值与攻略的显示试算分开列出。</p>';
}
function adaptFullLevel(id, effect, condition, context = {}) {
  const e = effect || {}, c = condition || {};
  const arr = x => Array.isArray(x) ? x : [];
  const cn = x => typeof x === "string" && /[\u3400-\u9fff]/.test(x) && !/[a-z][a-z0-9]*_[a-z0-9_]+/i.test(x) ? x : "";
  const number = x => { const y = x && typeof x === "object" ? x.value : x; return typeof y === "number" && Number.isFinite(y) ? y : null; };
  const E = context.E ||= Object.create(null), choices = context.choices ||= Object.create(null);
  const scopes = {
    province_modifier:"此处地产", market_modifier:"所在市场", character_modifier:"建筑拥有者", county_modifier:"所属伯爵领",
    duchy_capital_county_modifier:"该公爵领内每个法理伯爵领（公爵领首府建筑）",county_holding_modifier:"所属伯爵领内的适用地产",
    county_holder_character_modifier:"所属伯爵领持有者",county_dynasty_modifier:"所属伯爵领",
    direct:"当前建筑", building:"当前建筑", province:"此处地产",county:"所属伯爵领",market:"所在市场",character:"相关角色",
    province_culture_modifier:"此处地产",province_rite_modifier:"此处地产",province_government_modifier:"此处地产",
    province_terrain_modifier:"此处地产",province_size_modifier:"此处地产",market_culture_modifier:"所在市场",
    market_rite_modifier:"所在市场",market_government_modifier:"所在市场",character_culture_modifier:"建筑拥有者",
    character_rite_modifier:"建筑拥有者",character_government_modifier:"所属伯爵领持有者"
  };
  const A16Scopes = {"duchy_capital_county_rite_modifier":"该公爵领内每个符合信仰条件的法理伯爵领（公爵领首府建筑）","duchy_capital_county_culture_modifier":"该公爵领内每个符合文化条件的法理伯爵领（公爵领首府建筑）","county_culture_modifier":"所属伯爵领","county_rite_modifier":"所属伯爵领","county_potential_trade_good_modifier":"所属伯爵领","province_potential_trade_good_modifier":"此处地产"};
  const scope = x => cn(x) || scopes[x] || A16Scopes[x] || "作用对象待核";
  const currency = {gold:"金",prestige:"威望",piety:"虔诚",treasury:"国库金",influence:"影响力",renown:"宗族威望",legitimacy:"正统性",herd:"牲畜"};
  const costs = Object.create(null), costRemarks = [];
  for (const k of arr(e.costs)) {
    const unit = currency[k.currency] || cn(k.name), value = number(k);
    if (unit && value !== null && !Object.hasOwn(costs,unit)) costs[unit] = value;
    else costRemarks.push({name:unit || "费用币种待核", value});
  }
  const conditionPhases = {can_construct_potential:"建造资格／候选范围",can_construct_showing_failures_only:"建造或升级门槛",can_construct:"建造门槛",can_upgrade:"升级门槛",is_enabled:"持续生效",on_complete:"完工触发",on_start:"开工触发",show_disabled:"失效后仍显示",can_be_replaced:"允许替换",can_rebuild:"重建条件"};
  const gates = arr(Array.isArray(condition) ? condition : c.conditions).map(g => ({
    phase:conditionPhases[g.sourceField] || cn(g.phase) || "适用条件",
    text:cn(g.text) || (g.text==="是"?"是":g.text==="否"?"否":"该条条件尚无可靠中文释义"),
    scope:cn(g.scope) || "", complete:g.complete===true, line:g.line ?? null
  }));
  const source = (k,format) => format?.verified && k !== null ?
    (format.prefix||"")+(k > 0 ? "+" : "") + new Intl.NumberFormat("zh-CN",{maximumFractionDigits:format.decimals??5,...(format.fixed?{minimumFractionDigits:format.decimals}: {})}).format(k*format.scale)+(format.suffix||"") : null;
  const toEffect = (row,cR17SupplyVerified=false) => {
    const k = row.key ?? row.id, rawValue = number(row), native = Object.hasOwn(E,k);
    const label = k==='negate_health_penalty_add'?'抵消健康惩罚':cn(context.confirmedEffectNames?.[k]) || cn(context.effectLabels?.[k]?.[0]) || cn(row.name) || cn(row.label);
    const sourceFormat = (row.b23IndustriousPercentage===true || row.aR27CoastalPercent===true) ? {verified:true,scale:100,decimals:0,suffix:"%"} : context.effectFormats?.[k], format = sourceFormat?.displayOnly ? undefined : sourceFormat, suffix = format?.verified ? format.suffix : context.effectLabels?.[k]?.[1];
    const verified = suffix==="%" && (!format?.verified || format.scale===100) || format?.verified && format.scale===1;
    if (!native) E[k] = [label || "效果名称待核", verified ? (suffix || "") : "（原值，单位待核）"];
    let display = cn(row.display) || source(rawValue,sourceFormat);
    if (rawValue === null && !display) display = "表达式待核";
    const targetScope = row.scope ?? row.target, target = scope(targetScope);
    return {tuple:[k,rawValue,target],tests:arr(row.tests),display, rawValue, modelOnly:Object.hasOwn(A16Scopes,targetScope) && row.d26ScopeVerified!==true, evidenceGap:rawValue===null||!(native||verified)||E[k][0]==="效果名称待核"||E[k][1]==="（原值，单位待核）"||target==="作用对象待核", legacyDisplay:sourceFormat?.displayOnly ? (cn(row.display)||null) : display,
      calculationSafe: rawValue!==null && (native || verified || cR17SupplyVerified===true) && E[k][0]!=="效果名称待核" && (E[k][1]!=="（原值，单位待核）" || cR17SupplyVerified===true) && target!=="作用对象待核" && (!Object.hasOwn(A16Scopes,targetScope) || row.d26ScopeVerified===true)};
  };
  const grounds = {culture_parameter:"文化",rite_parameter:"信仰教义",parameter:"适用规则",government_flag:"政体",government:"政体",terrain:"地形",faith:"信仰",faiths:"信仰",is_coastal:"沿海",is_riverside:"临河",potential_trade_good:"潜在商品",dynasty_perk:"宗族传承",county_holder_dynasty_perk:"伯爵领持有者的宗族传承",requires_dlc_flag:"扩展内容",situation_parameter:"局势"};
  const ignored = new Set(["amount","can_be_filled_multiple_times","trade_good","trade_good_category","skip_internal_fulfillment","province_size"]);
  const selectable = new Set(["culture_parameter","rite_parameter","parameter","government_flag","government","terrain","is_coastal"]);
  const goodName = x => cn(context.full?.verifiedProduction?.labels?.[x])||cn(context.goodsLabels?.[x]);
  const b20ProvinceRuleKeys=new Set(/* @json compact rules/b20ProvinceRuleKeys.json */ null);
  const b22RiceProof=/* @json compact rules/b22RiceProof.json */ null;
  const b24FishProof={"fish_resource_building_1:274":[275,276,277,278,"industrious_tradition_tax_bonus_low",0.025],"fish_resource_building_2:366":[367,368,369,370,"industrious_tradition_tax_bonus_low",0.025],"fish_resource_building_3:462":[463,464,465,466,"industrious_tradition_tax_bonus_low",0.025],"fish_resource_building_4:551":[552,553,554,555,"industrious_tradition_tax_bonus_low",0.025],"fish_resource_building_5:644":[645,646,647,648,"industrious_tradition_tax_bonus_mid",0.05],"fish_resource_building_6:735":[736,737,738,739,"industrious_tradition_tax_bonus_mid",0.05],"fish_resource_building_7:826":[827,828,829,830,"industrious_tradition_tax_bonus_mid",0.05],"fish_resource_building_8:917":[918,919,920,921,"industrious_tradition_tax_bonus_mid",0.05],"fish_resource_building_9:1008":[1009,1010,1011,1012,"industrious_tradition_tax_bonus_high",0.075],"fish_resource_building_10:1099":[1100,1101,1102,1103,"industrious_tradition_tax_bonus_high",0.075]};
  const b24FishScope=new Set(/* @json compact rules/b24FishScope.json */ null);
  const b23IndustriousProof=/* @json compact rules/b23IndustriousProof.json */ null;
  const b23IndustriousScope=new Set(/* @json compact rules/b23IndustriousScope.json */ null);
  const b22RiceChecks=new Set(/* @json compact rules/b22RiceChecks.json */ null);
  const b21MonsoonPortKeys=new Set(/* @json compact rules/b21MonsoonPortKeys.json */ null);
  function rScopeName(ruleKey,key,node){
    if(key==="parameter" && node && (b20ProvinceRuleKeys.has([id,e.path,ruleKey,node.v,node.l,node.k].join("|")) || b21MonsoonPortKeys.has([id,e.path,ruleKey,node.v,node.l,node.k].join("|")) || b23IndustriousScope.has([id,e.path,ruleKey,node.v,node.l,node.k].join("|")) || b24FishScope.has([id,e.path,ruleKey,node.v,node.l,node.k].join("|")) || (e.path==="common/buildings/resource_district_buildings/rice_district_buildings.txt"&&ruleKey==="province_culture_modifier"&&node.k==="parameter"&&node.o==="="&&b22RiceChecks.has([id,node.l,node.v].join("|")))))return ruleKey==="province_culture_modifier"?"所属伯爵领文化":"所属伯爵领信仰礼仪";
    if(key!=="parameter" && key!=="terrain")return "";
    return {market_culture_modifier:"所属伯爵领文化",market_rite_modifier:"所属伯爵领信仰",market_government_modifier:"所属伯爵领持有者政体",market_terrain_modifier:"此处地块地形",...{"duchy_capital_county_rite_modifier":"各受影响伯爵领的信仰","duchy_capital_county_culture_modifier":"各受影响伯爵领的文化","county_culture_modifier":"所属伯爵领文化","county_rite_modifier":"所属伯爵领信仰"}}[ruleKey]||"";
  }
  const dR23TempleScope=(node,ruleKey)=>e.path==="common/buildings/regular_primary_buildings.txt"&&ruleKey==="province_rite_modifier"&&node?.k==='parameter'&&node.o==='='&&node.v==='tenet_be_fruitful_and_multiply_temple_growth'&&dR23TempleProof[id]?.line+1===node.l;
  const restoreDR23Temple=r=>{
    const p=dR23TempleProof[id], [condition,misread]=arr(r.tests), [growth]=arr(r.effects);
    if(!p||r.line!==p.line||!dR23TempleScope(condition,r.key)||r.kind!=='条件效果'||r.tests.length!==2||r.effects.length!==1||misread.k!=='province_size_baseline_add'||misread.o!=='='||misread.l!==p.line+2||misread.v!==p.alias||growth.line!==p.line+3||growth.key!=='monthly_province_size_change_when_below_baseline_add'||growth.value!==p.delta)return r;
    return {...r,tests:[condition],effects:[...r.effects,{key:'province_size_baseline_add',name:'聚居地规模基准值',scope:'province_rite_modifier',raw:p.alias,value:p.value,line:misread.l,resolution:'scalar-alias'}]};
  };
  const buildingIdForSupply=()=>id;
  function leaf(node, ruleKey, ownPotential=false) {
    if(dR23TempleScope(node,ruleKey)){const option="tenet_be_fruitful_and_multiply"; choices[option] ||= {...context.sourceChoices?.[option],name:"你们要生育繁殖",group:"信条",category:"信条"}; return {text:"所属伯爵领的信仰礼仪须具备「你们要生育繁殖」信条",test:{ids:[option],exclude:false}};}
    const k=String(node.k||""), neg=k.startsWith("not_"), key=neg?k.slice(4):k;
    const potentialModifier=ruleKey==='province_potential_trade_good_modifier'||ruleKey==='county_potential_trade_good_modifier';
    if(ignored.has(key)&&!(ownPotential&&potentialModifier&&key==='trade_good')) return null;
    if(Array.isArray(node.v)){
      const parts=node.v.map(x=>leaf(x, ruleKey)).filter(Boolean);
      const join=k==="or"||k==="nor"?"或":"且";
      return {text:(k==="not"||k==="nor"||k==="nand"?"不满足":"")+"（"+parts.map(x=>x.text).join(join)+"）"};
    }
    const id=String(node.v), invert = neg !== (node.o==="!="), field=grounds[key]||"另有条件";
    if(ruleKey==='trade_good_need'&&key==='government_flag'&&id==='government_has_influence'&&node.o==='='&&cR16InfluenceFlags.has(buildingIdForSupply()+':'+node.l))return {text:'须采用有影响力机制的政体：行政制、天朝制、宫帐制、贤能制或律令制',test:{ids:cR16InfluenceIds,exclude:false}};
    if(key==='potential_trade_good'||(key==='trade_good'&&potentialModifier)){
      const named=goodName(id), exactOp=node.o===undefined||node.o==='='||node.o==='!=';
      if(!ownPotential||(key==='potential_trade_good'?ruleKey!=='trade_good_need':!potentialModifier)||!named||!/^trade_good_[a-z0-9_]+$/.test(id)||!exactOp)return {text:'潜在商品：'+(named||'商品待核')+'（检查地点或写法需另核，不纳入当前地块试算）'};
      const token='potential-good:'+id;
      choices[token] ||= {name:named,group:'潜在商品',category:'潜在商品'};
      return {text:'当前地块'+(invert?'没有':'具有')+'潜在商品：'+named,test:{ids:[token],exclude:invert}};
    }
    if(key==="is_coastal" && (id==="yes"||id==="no")){
      const token="yes";
      choices[token] ||= {name:"沿海地产",group:"沿海",category:"沿海"};
      return {text:(invert !== (id==="no")?"非沿海地产":"沿海地产"), test:{ids:[token],exclude:invert !== (id==="no")}};
    }
    if(ruleKey==="county_dynasty_modifier" && key==="county_holder_dynasty_perk" && id==="fp2_urbanism_legacy_1" && node.o==="=" && !neg) return {text:"所属伯爵领持有者的宗族已解锁「都会传承·城市带动」"};
    const sourceChoice=context.sourceChoices?.[id]; if(key==="terrain"&&(id==="taiga"||id==="mountains"))choices[id] ||= {name:id==="taiga"?"针叶林":"山地",group:"地形",category:"地形"};
    const allowedGroups = key==="culture_parameter" || key==="parameter" && ruleKey?.includes("_culture_") ? ["传统","革新","文化支柱"] : key==="rite_parameter" || key==="parameter" && ruleKey?.includes("_rite_") ? ["教义","信条"] : key==="government_flag" || key==="parameter" && ruleKey?.includes("_government_") ? ["政体"] : null;
    const providers=arr(context.params?.[id]).filter(x=>{const a=choices[x] || context.sourceChoices?.[x]; return a?.name && (!allowedGroups || allowedGroups.includes(a.group));});
    const ids=providers.length?providers:[id];
    for(const key of ids) if(!choices[key] && cn(context.sourceChoices?.[key]?.name)) choices[key]=context.sourceChoices[key];
    const names=ids.map(x=>cn(choices[x]?.name)||cn(context.sourceChoices?.[x]?.name)).filter(Boolean);
    const localized=names.length?names.join("、"):cn(sourceChoice?.name)||goodName(id)||cn(id)||(key==="terrain"&&id==="taiga"?"针叶林":"");
    const b18Gov=(ruleKey==="province_government_modifier"||ruleKey==="character_government_modifier")&&key==="parameter"&&(node.o==="="||node.o==="!=") ? ({"government_is_republic":"共和制","government_is_tribal":"部落制、村社制","government_is_tribal_excluding_wanua":"部落制","government_is_wanua":"村社制","government_is_administrative":"行政制","government_uses_governor_efficiency":"行政制、天朝制、宫帐制、贤能制、律令制","government_is_mandala":"曼荼罗制","government_gets_theocratic_building_modifiers":"曼荼罗制、神权制、教会制","government_extra_temple_district_building_slot":"曼荼罗制、神权制、教会制"})[id] : null;
    const text=b18Gov ? ("所属伯爵领持有者的政体"+(invert?"不属于：":"属于：")+b18Gov) : localized ? (rScopeName(ruleKey,key,node)||field)+"："+(invert?"不得满足":"须满足")+(names.length>1?"其中一项：":"")+localized : field+"细则待核";
    return {text, test:b19CountyEffectTest(buildingIdForSupply(),e.path,ruleKey,node,choices) || (localized && names.length===ids.length && ids.every(x=>choices[x]) && selectable.has(key) && (node.o===undefined||node.o==="="||node.o==="!=") ? {ids,exclude:invert}:null)};
  }
  function facts(nodes, ruleKey, ownPotential=false) { return arr(nodes).map(x=>leaf(x,ruleKey,ownPotential)).filter(Boolean); }
  const base=[], baseDetails=[];
  for (const row of arr(e.base)) {
    const f=toEffect(row), checks=facts(f.tests);
    if (!checks.length && f.rawValue!==null && (f.calculationSafe || !f.legacyDisplay)) base.push(f.tuple);
    else baseDetails.push({effect:f.tuple,display:f.display,cond:checks.map(x=>x.text).join("；"),line:row.line??null});
  }

  // Build 26928163, 00_city_buildings.txt: narrow repair for verified direct market modifiers.
  const cityMarketEvidence = /* @json compact rules/cityMarketEvidence.json */ null;
  const restoreCityMarket = r => {
    if (!/^city_0[1-4]$/.test(id) || !/\/00_city_buildings\.txt$/.test(e.path||"") || r.kind!=="条件效果" || arr(r.effects).length || arr(r.tests).length!==2) return r;
    for (const [good,name,parameter,expression,kind,value] of cityMarketEvidence) {
      const key="trade_good_"+good+"_sell_price_mult", scope="market_"+kind+"_modifier";
      if (r.key!==scope) continue;
      const cond=r.tests.find(q=>q.k==="parameter"&&q.v===parameter&&q.o==="=");
      const eff=r.tests.find(q=>q.k===key&&q.v===expression&&q.o==="=");
      if (!cond || !eff) continue;
      const label=cn(context.goodsLabels?.["trade_good_"+good])||name;
      E[key] ||= [label+"售价","%"];
      return {...r,tests:[cond],effects:[{key,name:label+"售价",value,scope,line:eff.l}]};
    }
    return r;
  };
 
  const marketEvidence=context.full?.verifiedMarketRules;
  const restoreVerifiedMarket = r => {
    const proof=marketEvidence?.rules?.[id+":"+r.line];
    if(!proof || proof.path!==e.path || proof.key!==r.key || r.kind!=="条件效果")return r;
    const signature=t=>JSON.stringify([t.k,t.o,t.v,t.l]);
    const actual=arr(r.tests).map(signature).sort();
    const expected=[...proof.tests,...proof.effects.map(x=>({k:x.key,o:"=",v:x.raw,l:x.line}))].map(signature).sort();
    if(actual.length!==expected.length || actual.some((x,i)=>x!==expected[i]))return r;
    const restorations=proof.effects.map(x=>{
      const m=/^(trade_good_.+)_(sell|buy)_price_mult$/.exec(x.key), name=m&&cn(marketEvidence.labels[m[1]]);
      if(!name||x.unit!=="%"||x.scope!=="market_modifier"||!Number.isFinite(x.value))return null;
      const label=name+(m[2]==="sell"?"售价":"买价");
      E[x.key]=[label,"%"];
      return {key:x.key,name:label,value:x.value,scope:x.scope,line:x.line};
    });
    if(restorations.some(r=>r===null))return r;
    return {...r,tests:proof.tests,effects:[...arr(r.effects),...restorations],checkedObject:proof.checkedObject};
  };
  const c24Water=Object.freeze({"pb_temple_01:2463":[2464,2465,"wetlands",2466],"pb_temple_01:2468":[2469,2470,"terraced_hills",2471],"pb_temple_02:2867":[2868,2869,"wetlands",2870],"pb_temple_02:2872":[2873,2874,"terraced_hills",2875],"pb_temple_03:3257":[3258,3259,"wetlands",3260],"pb_temple_03:3262":[3263,3264,"terraced_hills",3265],"pb_temple_04:3652":[3653,3654,"wetlands",3655],"pb_temple_04:3657":[3658,3659,"terraced_hills",3660],"pb_religious_community_01:5748":[5749,5750,"wetlands",5751],"pb_religious_community_01:5753":[5754,5755,"terraced_hills",5756],"pb_religious_community_02:5926":[5927,5928,"wetlands",5929],"pb_religious_community_02:5931":[5932,5933,"terraced_hills",5934],"pb_religious_community_03:6070":[6071,6072,"wetlands",6073],"pb_religious_community_03:6075":[6076,6077,"terraced_hills",6078],"pb_religious_community_04:6245":[6246,6247,"wetlands",6248],"pb_religious_community_04:6250":[6251,6252,"terraced_hills",6253]});
  const c24TerrainNames={"wetlands":"湿地","terraced_hills":"梯田丘陵"};
  const c24WaterRule=r=>{
    const p=c24Water[id+":"+r.line];if(!p||e.path!=="common/buildings/regular_primary_buildings.txt"||r.kind!=="条件效果"||r.key!=="province_terrain_modifier"||r.tests.length!==2||r.effects.length!==1)return r;
    const [a,b]=r.tests,[x]=r.effects;if(a.k!=="parameter"||a.o!=="="||a.v!=="hydraulic_builders_religious_building_slot"||a.l!==p[0]||b.k!=="terrain"||b.o!=="="||b.v!==p[2]||b.l!==p[1]||x.key!=="building_slots_for_host_district"||x.line!==p[3]||x.value!==1||x.raw!=="1"||x.scope!==r.key)return r;
    const t="c24-terrain:"+b.v;choices[t]||={name:c24TerrainNames[b.v],category:"地形",group:"地形"};
    return {...r,tests:[a,{...b,v:t}],c24Water:true,checkedObject:"所属伯爵领文化具有「水力建筑师」；且此处地产为"+c24TerrainNames[b.v]};
  };
  const c25Village=Object.freeze({"pb_villages_01:6340":["polders_coastal_villages_building_slot",6341,6342,6343,6344,"tradition_polders","圩田"],"pb_villages_01:6408":["wetlands_villages_building_slot",6409,6410,null,6411,"tradition_wetlanders","湿地居民"],"pb_villages_02:6591":["polders_coastal_villages_building_slot",6592,6593,6594,6595,"tradition_polders","圩田"],"pb_villages_02:6659":["wetlands_villages_building_slot",6660,6661,null,6662,"tradition_wetlanders","湿地居民"],"pb_villages_03:6776":["polders_coastal_villages_building_slot",6777,6778,6779,6780,"tradition_polders","圩田"],"pb_villages_03:6844":["wetlands_villages_building_slot",6845,6846,null,6847,"tradition_wetlanders","湿地居民"],"pb_villages_04:6962":["polders_coastal_villages_building_slot",6963,6964,6965,6966,"tradition_polders","圩田"],"pb_villages_04:7030":["wetlands_villages_building_slot",7031,7032,null,7033,"tradition_wetlanders","湿地居民"]});
  const c25VillageRule=r=>{
    const p=c25Village[id+":"+r.line];if(!p||e.path!=="common/buildings/regular_primary_buildings.txt"||r.kind!=="条件效果"||r.key!=="province_terrain_modifier"||r.tests.length!==(p[3]?3:2)||r.effects.length!==1)return r;
    const [a,b,c]=r.tests,[x]=r.effects;if(a.k!=="parameter"||a.o!=="="||a.v!==p[0]||a.l!==p[1]||b.k!=="terrain"||b.o!=="="||b.v!=="wetlands"||b.l!==p[2]||x.key!=="building_slots_for_host_district"||x.line!==p[4]||x.value!==1||x.raw!=="1"||x.scope!==r.key)return r;
    if(p[3]&&(c.k!=="is_coastal"||c.o!=="="||c.v!=="yes"||c.l!==p[3]))return r;
    const t="c24-terrain:wetlands";choices[t]||={name:"湿地",category:"地形",group:"地形"};
    return {...r,tests:[a,{...b,v:t},...(p[3]?[c]:[])],c25Village:true,checkedObject:"所属伯爵领文化具有「"+p[6]+"」；且此处地产为"+(p[3]?"沿海湿地":"湿地")};
  };
  const c26ChampaProof=Object.freeze({"rice_resource_building_1:211":[212,213,214,215],"rice_resource_building_2:284":[285,286,287,288],"rice_resource_building_3:355":[356,357,358,359],"rice_resource_building_4:426":[427,428,429,430],"rice_resource_building_5:500":[501,502,503,504],"rice_resource_building_6:573":[574,575,576,577],"rice_resource_building_7:648":[649,650,651,652],"rice_resource_building_8:723":[724,725,726,727],"rice_resource_building_9:798":[799,800,801,802],"rice_resource_building_10:878":[879,880,881,882]});
  const c26ChampaRule=r=>{
    const p=c26ChampaProof[id+":"+r.line];if(!p||e.path!=="common/buildings/resource_district_buildings/rice_district_buildings.txt"||r.kind!=="条件效果"||r.key!=="province_terrain_modifier"||r.tests.length!==3||r.effects.length!==1)return r;
    const [a,b,c]=r.tests,[g]=r.effects;
    if(a.k!=="parameter"||a.o!=="="||a.v!=="champa_rice_building_bonuses"||a.l!==p[0]||b.k!=="terrain"||b.o!=="="||b.v!=="wetlands"||b.l!==p[1]||g.key!=="prosperity_growth_factor"||g.line!==p[2]||g.value!==0.05||g.raw!=="0.05"||g.scope!==r.key||c.k!=="trade_good_rice_production_mult"||c.o!=="="||c.v!=="0.15"||c.l!==p[3])return r;
    const t="c24-terrain:wetlands";choices[t]||={name:"湿地",category:"地形",group:"地形"};
    E.trade_good_rice_production_mult=["稻生产量","%"];
    return {...r,tests:[a,{...b,v:t}],effects:[g,{key:c.k,name:"稻生产量",value:0.15,raw:c.v,line:c.l,scope:r.key}],c26Champa:true,checkedObject:"所属伯爵领文化已解锁「占城稻」；且此处地产为湿地"};
  };
  const c27Polder=Object.freeze(/* @json compact rules/c27Polder.json */ null);
  const c27PolderRule=r=>{
    const p=c27Polder[id+":"+r.line];if(!p||e.path!=="common/buildings/regular_primary_buildings.txt"||r.kind!=="条件效果"||r.key!=="province_terrain_modifier"||r.tests.length!==(p[3]?3:2)||r.effects.length!==1)return r;
    const [a,b,c]=r.tests,[x]=r.effects;if(a.k!=="parameter"||a.o!=="="||a.v!==p[0]||a.l!==p[1]||b.k!=="terrain"||b.o!=="="||b.v!==p[7]||b.l!==p[2]||x.key!=="building_slots_for_host_district"||x.line!==p[4]||x.value!==1||x.raw!=="1"||x.scope!==r.key)return r;
    if(p[3]&&(c.k!=="is_coastal"||c.o!=="="||c.v!=="yes"||c.l!==p[3]))return r;
    const t="c27-terrain:"+p[7];choices[t]||={name:p[8],category:"地形",group:"地形"};
    return {...r,tests:[a,{...b,v:t},...(p[3]?[c]:[])],c27Polder:true,checkedObject:"所属伯爵领文化具有「"+p[6]+"」；且此处地产为"+(p[3]?"沿海":"")+p[8]};
  };
  const c28Desert=Object.freeze(/* @json compact rules/c28Desert.json */ null);
  const c28Terrain={"desert":"沙漠","drylands":"旱地"};
  const c28DesertRule=r=>{
    const p=c28Desert[id+":"+r.line];if(!p||e.path!=="common/buildings/regular_primary_buildings.txt"||r.kind!=="条件效果"||r.key!=="province_terrain_modifier"||r.tests.length!==2||r.effects.length!==1)return r;
    const [a,b]=r.tests,[x]=r.effects;if(a.k!=="parameter"||a.o!=="="||a.v!==p[0]||a.l!==p[1]||b.k!=="terrain"||b.o!=="="||b.v!==p[2]||b.l!==p[3]||x.key!==p[4]||x.line!==p[5]||x.value!==1||x.raw!=="1"||x.scope!==r.key)return r;
    const actual=arr(context.params?.[p[0]]);if(JSON.stringify([...new Set(actual)].sort())!==JSON.stringify([...p[6]].sort()))return r;
    const t="c28-terrain:"+p[2];choices[t]||={name:c28Terrain[p[2]],category:"地形",group:"地形"};
    return {...r,tests:[a,{...b,v:t}],c28Desert:true,checkedObject:"所属伯爵领文化具有"+(p[7].length>1?"任一传统：":"传统：")+p[7].map(s=>"「"+s+"」").join("或")+"；且此处地产为"+c28Terrain[p[2]]};
  };
  const c29Hills=Object.freeze(/* @json compact rules/c29Hills.json */ null);
  const c29Providers=["tradition_amharic_highlanders","tradition_hill_dwellers"];
  const c29HillsRule=r=>{
    const p=c29Hills[id+":"+r.line];if(!p||e.path!=="common/buildings/regular_primary_buildings.txt"||r.kind!=="条件效果"||r.key!=="province_terrain_modifier"||r.tests.length!==2||r.effects.length!==p[3].length)return r;
    const [a,b]=r.tests;if(a.k!=="parameter"||a.o!=="="||a.v!==p[0]||a.l!==p[1]||b.k!=="terrain"||b.o!=="="||b.v!=="hills"||b.l!==p[2]||!r.effects.every((x,i)=>x.key===p[3][i][0]&&x.value===p[3][i][1]&&x.raw===String(x.value)&&x.line===p[3][i][2]&&x.scope===r.key))return r;
    const actual=arr(context.params?.[p[0]]);if(JSON.stringify([...new Set(actual)].sort())!==JSON.stringify([...c29Providers].sort()))return r;
    const t=aR26TerrainPick.hills;if(!t||choices[t]?.category!=="地形"||choices[t]?.name!=="丘陵")return r;
    return {...r,tests:[a,{...b,v:t}],c29Hills:true,checkedObject:"所属伯爵领文化具有「阿姆哈拉山民」或「丘陵居民」；且此处地产为丘陵"};
  };
  const c30Camel=Object.freeze({"pb_villages_01:6403":[6404,6405,6406],"pb_villages_02:6654":[6655,6656,6657],"pb_villages_03:6839":[6840,6841,6842],"pb_villages_04:7025":[7026,7027,7028]});
  const c30CamelRule=r=>{
    const p=c30Camel[id+":"+r.line];if(!p||e.path!=="common/buildings/regular_primary_buildings.txt"||r.kind!=="条件效果"||r.key!=="province_terrain_modifier"||r.tests.length!==2||r.effects.length!==1)return r;
    const [a,b]=r.tests,[x]=r.effects;if(a.k!=="parameter"||a.o!=="="||a.v!=="desert_villages_camel_control"||a.l!==p[0]||b.k!=="terrain"||b.o!=="="||b.v!=="desert"||b.l!==p[1]||x.key!=="stationed_camel_cavalry_control_value_add"||x.line!==p[2]||x.value!==1||x.raw!=="1"||x.scope!==r.key)return r;
    const t="c28-terrain:desert";choices[t]||={name:"沙漠",category:"地形",group:"地形"};
    return {...r,tests:[a,{...b,v:t}],c30Guide:true,checkedObject:"所属伯爵领文化具有「沙漠旅者」且此处地产是沙漠"};
  };
  const c31Control=Object.freeze(/* @json compact rules/c31Control.json */ null);
  const c31ControlRule=r=>{
    const p=c31Control[id+":"+r.line];if(!p||e.path!==p[0]||r.kind!=="条件效果"||r.key!=="province_culture_modifier"||r.tests.length!==1||r.effects.length!==1)return r;
    const [a]=r.tests,[x]=r.effects;if(a.k!=="parameter"||a.o!=="="||a.v!==p[1]||a.l!==p[2]||x.key!==p[3]||x.value!==p[4]||x.raw!==String(p[4])||x.line!==p[5]||x.scope!==r.key)return r;
    if(JSON.stringify([...new Set(arr(context.params?.[p[1]]))].sort())!==JSON.stringify(p[6]))return r;
    return {...r,c31Guide:true,checkedObject:"所属伯爵领文化："+p[6].map(k=>"「"+(choices[k]||context.sourceChoices?.[k]).name+"」").join("或")+"；效果仅给此处地产的驻扎兵士"};
  };
  const productionEvidence=context.full?.verifiedProduction;
  const realProduction = r => {
    const aR27={"tribe_01:931":[932,933,935,934,"normal_maa_damage_tier_1",0.05],"tribe_02:1901":[1902,1903,1905,1904,"normal_maa_damage_tier_2",0.1]}[id+":"+r.line];
    if(aR27&&e.path==="common/buildings/holding_buildings/00_tribal_buildings.txt"&&r.key==="province_terrain_modifier"&&r.kind==="条件效果"&&arr(r.tests).length===3&&arr(r.effects).length===1&&!r.scale){
      const [p,g,m]=r.tests,d=r.effects[0];
      if(p.k==="parameter"&&p.o==="="&&p.v==="coastal_tribe_bonuses"&&p.l===aR27[0]&&g.k==="is_coastal"&&g.o==="="&&g.v==="yes"&&g.l===aR27[1]&&m.k==="trade_good_cattle_production_mult"&&m.o==="="&&m.v==="0.5"&&m.l===aR27[2]&&d.key==="stationed_maa_damage_mult"&&d.scope===r.key&&d.line===aR27[3]&&d.raw===aR27[4]&&d.value===aR27[5]&&!arr(d.tests).length)
        return {...r,aR27RestoredCoastal:true,tests:[p,g],effects:[d,{key:m.k,name:"牛产量修正",value:0.5,scope:r.key,line:m.l,aR27CoastalPercent:true}]};
    }
    const b24=b24FishProof[id+":"+r.line];
    if(b24 && e.path==="common/buildings/resource_district_buildings/fish_district_buildings.txt" && r.key==="province_culture_modifier" && r.kind==="条件效果" && arr(r.effects).length===1 && arr(r.tests).length===3){
      const [p,x,y]=r.tests,z=r.effects[0];
      if(p.k==="parameter"&&p.o==="="&&p.v==="industrious_productivity_bonus"&&p.l===b24[0]&&x.k==="trade_good_fish_production_mult"&&x.o==="="&&x.v==="0.1"&&x.l===b24[1]&&y.k==="trade_good_gems_production_mult"&&y.o==="="&&y.v==="0.1"&&y.l===b24[2]&&z.line===b24[3]&&z.key==="monthly_maritime_tax"&&z.raw===b24[4]&&z.value===b24[5])
        return {...r,tests:[p],effects:[...r.effects,{key:x.k,name:"鱼生产量",value:0.1,scope:r.key,line:x.l,b23IndustriousPercentage:true},{key:y.k,name:"宝石生产量",value:0.1,scope:r.key,line:y.l,b23IndustriousPercentage:true}]};
    }
    const b23=b23IndustriousProof[id+":"+r.line];
    if(b23 && e.path===b23[0] && r.key==="province_culture_modifier" && r.kind==="条件效果" && arr(r.effects).length===1 && arr(r.tests).length===2){
      const [a,x]=r.tests,y=r.effects[0];
      if(a.k==="parameter"&&a.o==="="&&a.v==="industrious_productivity_bonus"&&a.l===b23[1]&&x.k===b23[3]&&x.o==="="&&x.v===b23[4]&&x.l===b23[2]&&y.line===b23[5]&&y.key===b23[6]&&y.raw===b23[7]&&y.value===b23[8])
        return {...r,tests:[a],effects:[...r.effects,{key:b23[3],name:b23[9]+"生产量",value:Number(b23[4]),scope:"province_culture_modifier",line:x.l,b23IndustriousPercentage:true}]};
    }
    const b22=b22RiceProof[id+":"+r.line];
    if(b22 && e.path==="common/buildings/resource_district_buildings/rice_district_buildings.txt" && r.key==="province_culture_modifier" && r.kind==="条件效果" && arr(r.effects).length===1 && arr(r.tests).length===2){
      const [a,x]=r.tests,y=r.effects[0];
      if(a.k==="parameter"&&a.o==="="&&a.v===b22[2]&&a.l===b22[0]&&x.k==="trade_good_rice_production_mult"&&x.o==="="&&x.v===b22[3]&&x.l===b22[1]&&y.line===b22[4]&&y.key===b22[5]&&y.raw===b22[6]&&y.value===b22[7])
        return {...r,tests:[a],effects:[...r.effects,{key:"trade_good_rice_production_mult",name:"稻米生产量",value:Number(b22[3]),scope:"province_culture_modifier",line:x.l}]};
    }
    const proof=productionEvidence?.rules?.[id+":"+r.line];
    if(!proof || proof.path!==e.path || proof.key!==r.key || r.kind!=="条件效果" || arr(r.effects).length) return r;
    const signature=t=>JSON.stringify([t.k,t.o,t.v,t.l]);
    const a=arr(r.tests).map(signature).sort(), z=[...proof.tests,...proof.effects.map(x=>({k:x.key,o:"=",v:x.raw,l:x.line}))].map(signature).sort();
    if(a.length!==z.length||a.some((x,i)=>x!==z[i]))return r;
    const values=proof.effects.map(x=>{
      if(!Number.isFinite(x.value)||!cn(x.name)||!["%",""].includes(x.unit)||!["county_modifier","province_modifier","province_terrain_modifier"].includes(x.scope))return null;
      E[x.key]=[x.name,x.unit];
      return {key:x.key,name:x.name,value:x.value,line:x.line,scope:x.scope};
    });
    if(values.some(x=>!x))return r;
    return {...r,tests:proof.tests,effects:values};
  };
  const isVerifiedNativeEmpty = r => {
    const row=productionEvidence?.empty?.[id+":"+r.line];
    return !!row&&row.path===e.path&&row.key===r.key&&r.kind==="条件效果"&&!arr(r.effects).length;
  };
  function d26Foraging(r){
const p=d26Proof[id+":"+r.line], [a,x]=arr(r.tests),[z]=arr(r.effects);
if(!p||e.path!=="common/buildings/regular_district_buildings/00_tribal_economy_and_prestige_district_buildings.txt"||r.key!=="county_potential_trade_good_modifier"||r.kind!=="条件效果"||r.tests.length!==2||r.effects.length!==1||a.k!=="trade_good"||a.v!==p.sk||a.o!=="="||a.l!==p.j+1||x.k!==p.k||x.v!==p.alias||x.o!=="="||x.l!==p.j+2||z.key!=="trade_category_jewelry_materials_buy_price_mult"||z.raw!=="precious_producer_buy_price_mult"||z.line!==p.j+3||z.value!==0.01)return r;
E[p.k]=[p.cn+"生产量",""];
return {...r,tests:[a],effects:[{...z,d26ScopeVerified:true},{d26ScopeVerified:true,key:p.k,name:p.cn+"生产量",value:p.val,scope:r.key,line:x.l}]};
}
function d28Citadel(r){
const l=d28CitadelProof[id], [q]=arr(r.tests),[z]=arr(r.effects);
if(!l||e.path!=="common/buildings/holding_buildings/temple_citadel_buildings.txt"||r.line!==l||r.key!=="county_culture_modifier"||r.kind!=="条件效果"||r.tests.length!==1||r.effects.length!==1||q.k!=="parameter"||q.v!=="temple_citadel_control_baseline_bonus"||q.o!=="="||q.l!==l+1||z.key!=="control_baseline_add"||z.raw!=="5"||z.scope!==r.key||z.value!==5||z.line!==l+2)return r;
return {...r,effects:[{...z,d26ScopeVerified:true}]};
}
function d29Herder(r){
const p=d29HerderProof[r.line],[q]=arr(r.tests),[z]=arr(r.effects);
if(id!=="herder_camp_01"||e.path!=="common/buildings/holding_buildings/00_nomad_buildings.txt"||!p||r.key!=="county_culture_modifier"||r.kind!=="条件效果"||r.tests.length!==1||r.effects.length!==1||q.k!=="parameter"||q.v!==p[0]||q.o!=="="||q.l!==r.line+1||z.key!=="county_fertility_growth_add"||z.raw!=="0.35"||z.scope!==r.key||z.value!==0.35||z.line!==r.line+2)return r;
return {...r,effects:[{...z,d26ScopeVerified:true}]};
}
const extra = arr(e.extra).filter(raw=>!isVerifiedNativeEmpty(raw)).map(raw => { const r=c31ControlRule(c30CamelRule(d29Herder(c29HillsRule(d28Citadel(c28DesertRule(c27PolderRule(c26ChampaRule(d26Foraging(c25VillageRule(c24WaterRule(restoreDR23Temple(realProduction(restoreCityMarket(restoreVerifiedMarket(raw)))))))))))))));
    const supply = r.kind==="供货", conditionFacts = facts(r.tests,r.key,['trade_good_need','province_potential_trade_good_modifier','county_potential_trade_good_modifier'].includes(r.key)); // Verified unwrapped condition; effect recipient is independent.
    const e26CityLine={city_01:1283,city_02:2805,city_03:4319,city_04:5801}[id];
    const e26Perk=r.tests?.[0], e26Effect=r.effects?.[0];
    if(e26CityLine&&e.path==='common/buildings/holding_buildings/00_city_buildings.txt'&&r.line===e26CityLine&&r.key==='county_dynasty_modifier'&&r.tests?.length===1&&e26Perk?.k==='county_holder_dynasty_perk'&&e26Perk.o==='='&&e26Perk.v==='fp2_urbanism_legacy_1'&&r.effects?.length===1&&e26Effect.key==='prosperity_growth_factor'&&e26Effect.scope==='county_dynasty_modifier'&&e26Effect.value===0.2){
      const perk='county-dynasty:fp2_urbanism_legacy_1';
      choices[perk] ||= {name:'都会传承·城市带动',group:'伯爵领持有者的宗族传承',category:'伯爵领持有者的宗族传承'};
      conditionFacts.splice(0,conditionFacts.length,{text:'所属伯爵领持有者的宗族已解锁「都会传承·城市带动」',test:{ids:[perk],exclude:false}});
    }
    const tests = conditionFacts.map(x=>x.test).filter(Boolean);
    const cR20Guide=cR20GuideRule(id,e.path,r);
    const what = arr(r.effects).map(row=>toEffect(row,cR17EligibleSupplyEffect(id,e.path,r,row,context)||!!cR20Guide));
    const cR15Pair=cR15SupplyPair(id,e.path,r,what);
    const cR16Horse=cR16HorseIndex(id,e.path,r);
    const scaleValue = r.scale && typeof r.scale==="object" ? r.scale.value ?? r.scale.raw : r.scale;
    const scaleMatch = String(scaleValue??"").match(/^(?:province_size_)?(\d+)$/);
    const scale = scaleMatch ? Number(scaleMatch[1]) : 0;
    const untested = conditionFacts.some(x=>!x.test) || (!!r.scale && !scale);
    const need = number(r.need), rawTimes = number(r.times), times = Number.isInteger(rawTimes) && rawTimes>=0 ? rawTimes : supply && r.cap_status==='no_explicit_multiplier' ? 1 : null;
    const good = [...new Set([...arr(r.good_names).map(cn),...arr(r.good).map(goodName)].filter(Boolean))].join("／");
    const details=what.map(f=>({effect:f.tuple,display:f.display,cond:facts(f.tests,r.key).map(t=>t.text).join("；")}));
    const nativeRule = {kind:supply?"供货":"条件",line:r.line??null,
      cond:cn(context.textForRule?.(r,id)) || conditionFacts.map(x=>x.text).join("；") || "通用",
      tests,scale,effects:what.map(f=>f.tuple),details,untested, evidenceGap:!what.length||what.some(f=>f.evidenceGap)||(supply&&(!Number.isInteger(times)||times<0||!Number.isFinite(need)||need<=0||!good)), modelOnly:what.some((f,i)=>f.modelOnly||(!cR15Pair&&i!==cR16Horse&&!!f.tests.length))||(supply&&Number.isInteger(times)&&times>10000),
      displayOnly:untested || !what.length || what.some((f,i)=>!f.calculationSafe || (!cR15Pair&&i!==cR16Horse&&!!f.tests.length)) || (supply && (times===null || need===null || need<=0 || !good))
    };
    const aR24SilkProof=/* @json compact rules/aR24SilkProof.json */ null[id+":"+r.line];
    if(aR24SilkProof && e.path===aR24SilkProof[0] && r.key==="county_culture_modifier" && r.kind==="条件效果" && !supply && !untested && !scale && arr(r.tests).length===1 && arr(r.effects).length===1 && what.length===1 && !nativeRule.evidenceGap){
      const t=r.tests[0], x=r.effects[0], ct=tests[0];
      if(t.k==="parameter" && t.o==="=" && t.v==="silk_road_market_owner_bonuses" && t.l===aR24SilkProof[1] && x.key==="commerce_tax_mult" && x.scope===r.key && x.line===aR24SilkProof[2] && x.raw===aR24SilkProof[3] && x.value===aR24SilkProof[4] && !arr(x.tests).length && tests.length===1 && ct.exclude===false && ct.ids.length===1 && ct.ids[0]==="tradition_silk_road_traders" && what[0].tuple[2]==="所属伯爵领") nativeRule.displayOnly=false;
    }
    const aR25Proof=/* @json compact rules/aR25Proof.json */ null[id+":"+r.line];
    if(aR25Proof && e.path===aR25Proof[0] && r.key==="county_culture_modifier" && r.kind==="条件效果" && !supply && !untested && !scale && !nativeRule.evidenceGap && arr(r.tests).length===1 && arr(r.effects).length===2 && what.length===2){
      const t=r.tests[0], ct=tests[0];
      if(t.k==="parameter" && t.o==="=" && t.v===aR25Proof[1] && t.l===aR25Proof[2] && tests.length===1 && ct.exclude===false && ct.ids.length===1 && ct.ids[0]===aR25Proof[3] && r.effects.every((x,i)=>{const b=aR25Proof[4][i];return x.key===b[0]&&x.raw===b[1]&&x.value===b[2]&&x.line===b[3]&&x.scope===r.key&&!arr(x.tests).length&&what[i].tuple[2]==="所属伯爵领";})) nativeRule.displayOnly=false;
    }
    const aR26Proof=/* @json compact rules/aR26Proof.json */ null[id+":"+r.line];
    if(aR26Proof&&e.path===aR26Proof[0]&&r.key==="province_terrain_modifier"&&r.kind==="条件效果"&&!supply&&!scale&&!nativeRule.evidenceGap&&arr(r.tests).length===2&&arr(r.effects).length===2&&what.length===2){
      const [t,g]=r.tests, pickedTerrain=aR26TerrainPick[aR26Proof[3]], provider=aR26Proof[5];
      if(t.k==="parameter"&&t.o==="="&&t.v===aR26Proof[1]&&t.l===aR26Proof[2]&&g.k==="terrain"&&g.o==="="&&g.v===aR26Proof[3]&&g.l===aR26Proof[4]&&pickedTerrain&&D.choices[provider]?.category==="传统"&&r.effects.every((x,i)=>{const v=aR26Proof[6][i];return x.key===v[0]&&x.raw===v[1]&&x.value===v[2]&&x.line===v[3]&&x.scope===r.key&&!arr(x.tests).length&&what[i].tuple[2]==="此处地产";})){
        nativeRule.tests=[{ids:[provider],exclude:false},{ids:[pickedTerrain],exclude:false}];nativeRule.untested=false;nativeRule.displayOnly=false;nativeRule.aR26Terrain=true;
        nativeRule.cond="所属伯爵领文化须具备传统「"+D.choices[provider].name+"」，且当前地产地形为"+aR26TerrainOptions[g.v];
      }
    }
    if(r.aR27RestoredCoastal&&tests.length===2&&!untested&&tests[0]?.ids.length===1&&tests[0].ids[0]==="tradition_maritime_way_of_life"&&tests[0].exclude===false&&tests[1]?.ids.length===1&&tests[1].ids[0]==="yes"&&tests[1].exclude===false&&!nativeRule.evidenceGap){
      nativeRule.cond="所属伯爵领文化须具备传统「海上人生」，且当前地产须为沿海";
      nativeRule.displayOnly=false;
    }
    const aR28MusterProof=/* @json compact rules/aR28MusterProof.json */ null[id+":"+r.line];
    if(aR28MusterProof && e.path===aR28MusterProof[0] && r.key==="county_culture_modifier" && r.kind==="条件效果" && !supply && !untested && !scale && !nativeRule.evidenceGap && arr(r.tests).length===1 && arr(r.effects).length===1 && what.length===1){
      const t=r.tests[0], ct=tests[0];
      if(t.k==="parameter" && t.o==="=" && t.v===aR28MusterProof[1] && t.l===aR28MusterProof[2] && tests.length===1 && ct.exclude===false && ct.ids.length===1 && ct.ids[0]===aR28MusterProof[3] && r.effects.every((x,i)=>{const b=aR28MusterProof[4][i];return x.key===b[0]&&x.raw===b[1]&&x.value===b[2]&&x.line===b[3]&&x.scope===r.key&&!arr(x.tests).length&&what[i].tuple[2]==="所属伯爵领";})) nativeRule.displayOnly=false;
    }
    const aR29WalrusProof=/* @json compact rules/aR29WalrusProof.json */ null[id+":"+r.line];
    if(aR29WalrusProof&&e.path==="common/buildings/resource_district_buildings/shared_resource_district_buildings.txt"&&r.key==="province_potential_trade_good_modifier"&&r.kind==="条件效果"&&!supply&&!untested&&!scale&&!nativeRule.evidenceGap&&arr(r.tests).length===1&&arr(r.effects).length===1&&what.length===1){
      const t=r.tests[0],x=r.effects[0],ct=tests[0],v=aR29WalrusProof;
      if(t.k==="trade_good"&&t.o==="="&&t.v===v[0]&&t.l===v[1]&&x.line===v[2]&&x.key===v[3]&&x.raw===v[4]&&x.value===v[5]&&x.scope===r.key&&!arr(x.tests).length&&what[0].tuple[2]==="此处地产"&&tests.length===1&&ct.exclude===false&&ct.ids.length===1&&ct.ids[0]==="potential-good:"+v[0]) nativeRule.displayOnly=false;
    }
    if(cR15Pair)nativeRule.cR15Pair=cR15Pair;
    if(cR16Horse!=null)nativeRule.cR16Horse=cR16Horse;
    if(cR20Guide)nativeRule.cR20Guide=cR20Guide;
    const cR19Branch=cR19CeremonyBranch(id,e.path,r);
    if(cR19Branch){nativeRule.cR19Branch=cR19Branch;nativeRule.cond=cR19CeremonyText[cR19Branch];}
    if(supply) Object.assign(nativeRule,{good:good||"供货商品待核",need,times,capStatus:r.cap_status,
      identity:[r.key,arr(r.good).join(","),arr(r.tests).filter(x=>!ignored.has(x.k)).map(x=>[x.k,x.o,x.v]).map(x=>JSON.stringify(x)).sort().join("|"),what.map(f=>f.tuple[0]).sort().join(",")].join("::")});
    if(r.c29Hills)nativeRule.c29Hills=true;
    if(r.c30Guide||r.c31Guide){nativeRule.c30Guide=!!r.c30Guide;nativeRule.c31Guide=!!r.c31Guide;nativeRule.c32GuideTrial=true;nativeRule.displayOnly=!!nativeRule.untested;}
    return nativeRule;
  });
  const supplyIdentities=new Map();
  for (const rule of extra.filter(r=>r.kind==="供货")) {
    const scopes=rule.effects.map(t=>[t[0],t[2]]).sort();
    rule.fillIdentity=[rule.identity,rule.scale||0,scopes];
    const key=JSON.stringify(rule.fillIdentity);
    supplyIdentities.set(key,(supplyIdentities.get(key)||0)+1);
  }
  for (const [index,rule] of extra.entries()) {
    if(rule.kind==="供货" && supplyIdentities.get(JSON.stringify(rule.fillIdentity))>1)
      rule.fillIdentity=[...rule.fillIdentity,"ambiguous-level-local",id,index];
  }
  return {id,name:cn(e.name)||cn(c.name)||cn(context.name)||"建筑名称待核",
    path:e.path ?? c.path ?? "",line:e.line ?? c.line ?? null,days:number(e.days),
    costs,costRemarks,base,baseDetails,extra,gates,aliases:arr(context.aliases).map(cn).filter(Boolean),host:context.host||0};
}
if(typeof module!=="undefined") module.exports={adaptFullLevel};

/** Build filter providers from Build 26928163 mirror text, supplied by caller.
 * files = [{kind:"传统"|"革新"|"文化支柱"|"教义"|"信条"|"政体",text:string}];
 * locales = array of simp_chinese YML text (or key→string map). No filesystem access.
 */
function buildFullFilterIndex(files, locales, initialChoices={}) {
  const loc=Array.isArray(locales)?Object.create(null):locales||Object.create(null);
  if(Array.isArray(locales)) for(const src of locales) {
    for(const m of src.matchAll(/^\s*([\w.]+):\d*\s*"([^"\r\n]+)"/gm)) loc[m[1]]=m[2];
  }
  const choices={...initialChoices}, params=Object.create(null), unsupported=Object.create(null);
  const strip=x=>x.replace(/"(?:\\.|[^"\\])*"|#[^\r\n]*/g,m=>m.startsWith("#")?"":'""');
  const label=x=>{let z=loc[x+"_name"]||loc[x]||"";for(let n=0;n<5;n++) z=z.replace(/\$([\w.]+)\$/g,(m,k)=>loc[k]||m);
    return /[\u3400-\u9fff]/.test(z)&&!/[\[\]@$]/.test(z)?z:"";};
  function blocks(s){ const re=/\s*(\w+)\s*=\s*\{/g,out=[]; let m;
    while((m=re.exec(s))){let i=re.lastIndex, depth=1;for(;i<s.length&&depth;i++) depth+=s[i]==="{"?1:s[i]==="}"?-1:0;
      if(depth) break;out.push([m[1],s.slice(re.lastIndex,i-1)]);re.lastIndex=i;}
    return out;
  }
  for(const f of files) {
    for(const [id,body] of blocks(strip(f.text))){
      const owned=blocks(body);
      const gates=owned.filter(([k])=>k==="parameters" || (f.kind==="政体"&&k==="flags"));
      if(!gates.length) continue;
      const name=label(id), category=body.match(/\bdoctrine_group_type\s*=\s*(\w+)/)?.[1]||f.kind;
      if(name) choices[id] ||= {name,group:f.kind,category};
      for(const [section,value] of gates) {
        const matches=section==="flags"?[...value.matchAll(/\bgovernment_is_\w+/g)]:[...value.matchAll(/^\s*(\w+)\s*=\s*yes\b/gm)];
        for(const m of matches){const k=section==="flags"?m[0]:m[1];
          if(!choices[id]) (unsupported[k] ||= new Set).add(id);
          else (params[k] ||= new Set).add(id);
        }
      }
    }
  }
  return {choices,params:Object.fromEntries(Object.entries(params).filter(([k])=>!unsupported[k]).map(([k,v])=>[k,[...v].sort()])),
    partialParams:Object.fromEntries(Object.entries(unsupported).map(([k,v])=>[k,[...v].sort()]))};
}
if(typeof module!=="undefined") module.exports.buildFullFilterIndex=buildFullFilterIndex;
const c34ScopedNotes=Object.freeze(/* @json compact rules/c34ScopedNotes.json */ null);
function uncomputedNote(d){
 const pendingNative=d.extra.filter(r=>!usableRule(r)&&(!r.scale||r.scale===scale));
 const countyLine=new Set(aR31LocalCountyRules(d).map(x=>x[0]));
 const scopeByRule=r=>{const row=c34ScopedNotes[d.id+":"+r.line];return r.modelOnly&&!r.evidenceGap&&row&&row[0]===d.path?row[1]:"";};
 const hints=[];
 const owner=pendingNative.filter(r=>d33OwnerGuide(d,r));
 const separatelyScoped=pendingNative.map(scopeByRule).filter(Boolean);
 const rulesLink=typeof generalRequest!=="undefined"&&generalRequest?link(generalRoute(generalRequest.district,generalRequest.chain,generalRequest.n,"rules"),"条件与供货"):"条件与供货";
 if(owner.length)hints.push('<p class="scopeNote"><b>建筑拥有者 · 攻略假设试算：</b>见「'+rulesLink+'」。当地伯爵领文化的选择不会代替建筑拥有者的文化；不计入当前地产小计。</p>');
 if(countyLine.size)hints.push('<p class="scopeNote"><b>逐县试算：</b>'+countyLine.size+' 条规则可在「'+rulesLink+'」中对指定目标伯爵领单独试算。当前地产选项不代入目标县，也不计入当前地产小计。</p>');
 for(const s of [...new Set(separatelyScoped)])hints.push('<p class="scopeNote"><b>仅展示作用范围：</b>'+separatelyScoped.filter(x=>x===s).length+' 条规则作用于'+esc(s)+'。当前地产选项不能判断目标伯爵领是否达标，不计入当前地产小计。</p>');
 const hintsHtml=hints.join("");
 const remaining=pendingNative.filter(r=>!owner.includes(r)&&!countyLine.has(r.line)&&!scopeByRule(r));
 const pending=remaining.filter(r=>r.untested);
 const known=remaining.filter(r=>!r.untested&&matches(r));
 if(!pending.length&&!known.length)return hintsHtml;
 const parts=[];
 const evidence=known.filter(r=>r.evidenceGap||!r.modelOnly), notModeled=known.filter(r=>!r.evidenceGap&&r.modelOnly);
 if(notModeled.length)parts.push(notModeled.length+' 条已匹配的规则作用对象或结算方式不在本页试算范围内');
 const badSupply=evidence.filter(r=>r.kind==='供货').length,badEffects=evidence.length-badSupply;
 if(badEffects)parts.push(badEffects+' 条已匹配的条件效果仍缺足够证据');
 if(badSupply)parts.push(badSupply+' 条已匹配的供货规则仍缺足够证据');
 if(pending.length)parts.push(pending.length+' 条规则的条件尚不能用本页判断');
 return hintsHtml+'<p class="scopeNote"><b>未纳入试算：</b>'+parts.join('；')+'。未计入不代表零，逐条规则见「条件与供货」。</p>';
}
const full=D.full, generalGraph=full.graph;
const castleChoiceIds=new Set(Object.keys(D.choices));
