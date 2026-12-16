
const D=JSON.parse(document.getElementById('game').textContent), $=id=>document.getElementById(id), rom=['','I','II','III','IV','V'];
const castleSupplyBoundaryKeys=/* @json compact rules/castleSupplyBoundaryKeys.json */ null;
const castleSupplyTrialNote='一级为单份需求，最多 1 份';
for(const level of [...D.castle,...Object.values(D.annex).flat()])for(const r of level.extra){
 const mode=castleSupplyBoundaryKeys[level.id+':'+r.line];if(r.kind!=='供货'||!mode)continue;
 r.nativeCapMode='single_fill';
 r.times=1;r.capStatus='no_explicit_multiplier';
}
const castleSupplyHasNoCap=r=>r.kind==='供货'&&!Number.isInteger(r.times);
const castleSupplyBoundaryText=(r,k,v)=>castleSupplyHasNoCap(r)?' · '+r.good+'每份 '+r.need+' 单位，上限未能静态确认':r.nativeCapMode==='court_trial'?' · '+r.good+'每份 '+r.need+' 单位，0／5 单位试算，'+castleSupplyTrialNote:' · '+r.good+'每份 '+r.need+' 单位，最多 '+r.times+' 份，满配 '+fmt(k,v*r.times);

const E={
building_slots_for_host_district:['区内附属建筑槽','格'],fort_level:['城防等级',''],monthly_civic_tax:['民政税','／月'],supply_limit_mult:['补给上限','%'],province_size_baseline_add:['聚落规模基准',''],control_baseline_add:['控制力基准值',''],travel_danger:['旅行危险',''],stationed_maa_toughness_mult:['驻扎兵士坚韧','%'],stationed_maa_damage_mult:['驻扎兵士伤害','%'],stationed_siege_weapon_siege_value_mult:['驻扎攻城武器攻城能力','%'],stationed_maa_control_value_add:['驻扎兵士控制力',''],levy:['征召兵',''],max_garrison:['守军上限',''],garrison_reinforcement_factor:['守军补员率','%'],monthly_control_change_when_below_baseline_add:['低于基准时的控制力增长','／月'],trade_category_fabrics_sell_price_mult:['纺织原料类售价','%'],additional_fort_level:['额外城防等级',''],civic_tax_mult:['民政税修正','%'],civic_tax_per_piety_level:['每级奉献等级的民政税',''],defender_holding_advantage:['地产防守方优势',''],food_supply_add:['食物供应',''],guild_district_district_build_gold_cost:['行会区划建造费用','%'],market_district_district_build_gold_cost:['市场区划建造费用','%'],monthly_dynasty_prestige:['宗族威望','／月'],monthly_influence_mult:['每月影响力','%'],monthly_prestige:['威望','／月'],monthly_religious_tax:['宗教税','／月'],stationed_heavy_cavalry_damage_mult:['驻扎重骑兵伤害','%'],stationed_heavy_cavalry_toughness_mult:['驻扎重骑兵坚韧','%'],stationed_light_cavalry_damage_mult:['驻扎轻骑兵伤害','%'],stationed_light_cavalry_toughness_mult:['驻扎轻骑兵坚韧','%'],stationed_skirmishers_control_value_add:['驻扎散兵控制力','']};
for(const d of D.castle)for(const r of d.extra)for(const [k] of r.effects)if(!E[k]){const good=k.replace('_sell_price_mult','');if(!D.goodsLabels[good])throw Error(k);E[k]=[D.goodsLabels[good]+'售价','%']}
E.parochial_opinion=['本乡本土封臣好感',''];E.oath_build=['随机建造尝试','次'];
const fmt=(k,v)=>{if(k==='monthly_woodland_tax'&&typeof v==='number'&&Number.isFinite(v))return (v>0?'+':'')+Number(v.toFixed(6))+'／月';if(k==="stationed_camel_cavalry_maintenance_low_modifier"&&typeof v==="number"&&Number.isFinite(v))return "金钱 "+(v>0?"+":"")+v.toFixed(2);if(k==="stationed_archer_cavalry_maintenance_high_modifier"&&typeof v==="number"&&Number.isFinite(v))return "金钱 "+(v>0?"+":"")+v.toFixed(2);const aR39Monthly=D.full?.effectFormats?.[k];if(k==="prosperity_growth"&&aR39Monthly?.verified===true&&aR39Monthly.scale===1&&aR39Monthly.suffix==="/月"&&typeof v==="number"&&Number.isFinite(v))return (v>0?"+":"")+Number(v.toFixed(4))+aR39Monthly.suffix;const aR36Format=D.full?.effectFormats?.[k];if((k==="owned_hostile_scheme_success_chance_add"||k==="owned_personal_scheme_success_chance_add")&&aR36Format?.verified===true&&aR36Format.scale===1&&aR36Format.decimals===1&&aR36Format.suffix==="%"&&typeof v==="number"&&Number.isFinite(v))return (v>0?"+":"")+v.toFixed(1)+"%";if(Object.is(v,-0)&&Object.hasOwn(cR17SupplyFmtEvidence.formats,k))v=0;if((k==='stationed_skirmishers_control_value_add'||k==='elephant_cavalry_control_value_add')&&typeof v==='number'&&Number.isFinite(v))return (v>0?'+':'')+String(v)+'（原版脚本加值）';const q=D.full?.effectFormats?.[k];return q?.displayOnly && typeof v==='number' && Number.isFinite(v) ? (q.prefix||'')+(v>0?'+':'')+new Intl.NumberFormat('zh-CN',{minimumFractionDigits:q.decimals,maximumFractionDigits:q.decimals}).format(v*q.scale)+(q.suffix||'') : (v>0?'+':'')+Number((E[k][1]==='%'?v*100:v).toFixed(4))+E[k][1];};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function gates(kind,n,d){const gate=(h,t)=>'<div class="gate"><em>'+h+'</em>'+t+'</div>';
 return (n===1?gate('候选过滤 · 可能不出现在菜单','只有当地块位于撒哈拉、地形是沙漠或沙漠山地，且属于下列 19 处指定通道之一时，城堡才不会出现在首建候选中。<details><summary>展开 19 处指定通道</summary><p>阿加拉夫路、西伊吉迪、廷杜夫路、东伊吉迪、塔加扎路、萨乌拉、阿拉万路、卡瓦尔路、阿伊尔商路、法希、法希商路、加特商路、东阿哈加尔、阿哈加尔、塔德迈凯商路、加扎勒河商路、提贝斯提商路、费赞商路、贾多商路。</p></details>')+gate('失败才提示 · 持有者与全县','持有者不能是部落、游牧或牧民政体。所属伯爵领内也不能有部落、游牧或牧民地产。'):gate('升级门槛','本地产文化须进入<b>'+['','','中世纪早期','中世纪盛期','中世纪晚期'][n]+'</b>或更晚时代；持有者不能采用部落政体。需从本建筑 '+rom[n-1]+' 级升级。'))+gate('日本行政体系的额外检查','若伯爵领持有者是律令制且领地使用帝国政策，还要检查最高领主的「'+esc(D.law)+'」政策标记。此检查针对城堡主建筑。');
}
function completion(d,n){
 const who=n===1?'伯爵领持有者':'男爵领持有者',op=d.opinion;
 let html='<div class="gate"><em>完工时 · 游戏给出合并提示</em>若'+who+'有「本乡本土」立场的封臣，每位符合条件的封臣对其获得 <b>+'+op.value+' 好感</b>，持续 '+op.years+' 年，逐渐衰减且可叠加。游戏用一条自定义提示概括结果；逐人添加好感在隐藏效果中执行。</div>';
 if(n===1)html+='<div class="gate"><em>首建完工 · 脚本明确隐藏</em>伯爵领持有者有「发展领地」修正，且这处地产区划存在时，脚本会在该区划<b>尝试随机建造 '+d.oathAttempts+' 次</b>。该段包在隐藏效果中，没有单独的结果提示。具体能建成几栋、抽到哪栋，要看当时的候选与可用格。</div>';
 return html;
}
 function source(){return '<p class="versionNote">原版 Florin '+esc(D.version)+' · 游戏构建 '+esc(D.build)+' · 离线试算。</p>'}

'use strict';
const titles={court:'城堡法庭',castle:'城堡'};
const fabricKey='stationed_maa_control_value_add', priceKey='trade_good_textiles_sell_price_mult';
let comparisonStock=5, scale=1, effectQuery='', current;
const num=n=>Number(n.toFixed(4)).toString();
const signed=n=>(n>0?'+':'')+num(n);
const points=n=>n===0?'0':'+'+n.toFixed(1);
const link=(hash,text,cl='link')=>'<a class="'+cl+'" href="#'+esc(publicAlias.encode(hash))+'">'+text+'</a>';
const card=(title,html,cl='')=>cl==='buildGates'?'<details class="card buildGates"><summary style="cursor:pointer"><h2 style="display:inline">'+title+'</h2></summary>'+html+'</details>':'<section class="card '+cl+'"><h2>'+title+'</h2>'+html+'</section>';
const details=(title,html,cl='other')=>'<details class="panel '+cl+'"><summary>'+title+'</summary>'+html+'</details>';
const amount=d=>d.times??1;
const gain=(d,q)=>Math.min(q/d.need,amount(d))*d.bonus;
function row(k,v,scope,shown=null){
 return '<div class="row"><div>'+link('effects/'+k,E[k][0]+' ↗')+(scope?'<small>'+esc(scope)+'</small>':'')+'</div><b>'+(shown===null?fmt(k,v):esc(shown))+'</b></div>';
}
function base(kind,d){
 return card(kind==='court'?'法庭生效时的效果':'城堡基础效果',Object.entries(d.base).map(([k,v])=>row(k,v,k==='monthly_control_change_when_below_baseline_add'?'伯爵领控制力低于基准时生效':'此处地产')).join('')+(kind==='court'?row('trade_category_fabrics_sell_price_mult',d.price,'所属市场 · 独立价格修正')+'<p class="tableNote">上述各项均不要求法庭收到纺织原料。</p>':'<p class="tableNote">聚落规模和控制力的基准值随城堡等级变化，不依赖商品供货。</p>'),'base');
}
function supplyResult(d,n){
 const r=currentLevel().extra.find(x=>x.kind==='供货'),filled=quantityOf(r);
 const quantity=filled*r.need, now=filled*d.bonus, before=n>1?gain(D.court[n-2],quantity):0;
 return '<div class="answer"><span>此处地产 · 驻扎兵士控制力</span><b class="big" id="currentGain">'+points(now)+'</b><small>满足 '+filled+' / '+r.times +' 份，'+(n===1?'试算用货 ':'计入 ')+quantity+' 单位</small></div>'+
 (n===1?'<p class="scopeNote">'+castleSupplyTrialNote+'。</p>':n>1?'<p class="compare">同供 '+quantity+' 单位，从 '+rom[n-1]+' 升至 '+rom[n]+'，本项多得 '+points(now-before)+(n===2?'（一级采用'+castleSupplyTrialNote+'）':'')+'。</p>':'');
}
function courtDemand(){
 const r=currentLevel().extra.find(x=>x.kind==='供货');
 return demandRow(r)+supplyResult(D.court[courtN-1],courtN);
}
function supply(){
 const goods=['羊毛','棉花','亚麻'].map((name,i)=>'<span><img src="'+D.images[['wool','cotton','flax'][i]]+'" alt="">'+name+'</span>').join('');
 return card('纺织原料供货','<div class="goods">'+goods+'</div><p class="scopeNote">一级按 1 份试算，满配 5 单位；二级起按各级上限试算。</p><div id="supplyResult" aria-live="polite">'+courtDemand()+'</div><footer>'+link('effects/'+fabricKey,'反查驻扎兵士控制力 ↗')+'</footer>','primary');
}
function levelTable(n){
 const rows=D.court.map((d,i)=>'<tr class="'+(i+1===n?'current':'')+'"><td>'+link('court/'+(i+1),rom[i+1])+'</td><td>'+amount(d)+'</td><td>'+num(d.need*amount(d))+'</td><td>'+points(amount(d)*d.bonus)+'</td><td class="fixedQ">'+points(gain(d,comparisonStock))+'</td></tr>').join('');
 return card('各级供货口径','<label class="stockLabel">跨等级比较用的假设库存 <select id="stock">'+[0,...D.court.map(x=>amount(x)*x.need)].map(v=>option(String(v),v+' 单位',v===comparisonStock)).join('')+'</select></label><table><thead><tr><th>等级</th><th>份数口径</th><th>耗量</th><th>效果</th><th id="fixedHeading">供 '+comparisonStock+' 时</th></tr></thead><tbody>'+rows+'</tbody></table><p class="tableNote">每份 5 单位纺织原料，提供 +1 驻扎兵士控制力。一级按 1 份试算，二级起采用各级明确的上限。</p>','levelsTable');
}
function castleTable(n){
 const keys=['building_slots_for_host_district','fort_level','monthly_civic_tax'];
 return card('城堡等级对照','<table><thead><tr><th>主建筑</th><th>附属槽</th><th>城防</th><th>民政税 / 月</th></tr></thead><tbody>'+D.castle.map((d,i)=>'<tr class="'+(n===i+1?'current':'')+'"><td>'+link('castle/'+(i+1),rom[i+1])+'</td>'+keys.map(k=>'<td>'+num(d.base[k])+'</td>').join('')+'</tr>').join('')+'</tbody></table><p class="tableNote">城堡最高 IV 级。城堡地产区达到 II 级且有空槽时，才满足首建城堡法庭的宿主与槽位要求。</p>','levelsTable');
}
let picked=new Set();
let preset='', fills=new Map();
const generalScenarios=new Map();
