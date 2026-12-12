const castleDistrict='castle_holding_district',courtRoot='castle_court_1';
const districtTypes={holding:'地产',regular:'常规',special:'特建',resource:'资源',great_district:'大区划',duchy_capital:'公国首府',trade_post:'商站',entrepot:'转口港'};
const fullTree=D.full||{}, fullGraph=fullTree.graph||{}, fullChains=fullGraph.chains||{};
const treeText=(...labels)=>labels.find(x=>typeof x==='string'&&/[\u3400-\u9fff]/.test(x));
const treeBuildingName=(id)=>treeText(fullTree.conditions?.buildings?.[id]?.name,fullTree.names?.[id]?.name,fullTree.names?.[id],fullTree.effects?.buildings?.[id]?.name)||'未识别名称的建筑';
const treeHint=(title,hint)=>treeText(hint)?title+'（'+hint+'）':title;
const e27PublicIdentityHints=Object.freeze({holy_site_pagan_grand_temple_01_district:"篝火祭祀式",holy_site_indian_grand_temple_01_district:"印度式",holy_site_se_asia_pagan_temple_01_district:"东南亚式",holy_site_other_grand_temple_01_district:"通用式",holy_site_buddhist_grand_temple_01_district:"佛塔式",holy_site_chinese_temple_01_district:"中式宫殿",the_great_wall_01_district:'早期墙段',the_great_wall_04_district:'通用扩建墙段',the_great_wall_shanhai_pass_district:'卢龙·山海关段',the_great_wall_liaodong_district:'灵州·辽东延伸段'});
const treeKind=(id,entry)=>{
 const mapped={district:'regular',normal:'regular',ordinary:'regular',county_capital:'special',capital:'special'};
 const hint=fullTree.names?.[id]?.kind||D.districts[id]?.kind;
 return mapped[hint]||(districtTypes[hint]?hint:(entry.path?.includes('special')?'special':'regular'));
};
for(const [id,entry] of Object.entries(fullGraph.districts||{})){
 if(id===castleDistrict)continue;
 const prior=D.districts[id], primary=entry.primary||'', rawChildren=Array.isArray(entry.children)?entry.children:[];
 const display=treeText(fullTree.conditions?.districts?.[id]?.name,fullTree.names?.[id]?.name,fullTree.names?.[id],fullTree.effects?.districts?.[id]?.name,prior?.name)||'未识别名称的区划';
 D.districts[id]={
  ...prior, kind:treeKind(id,entry), use:treeText(fullTree.groups?.[id]?.purpose,prior?.use)||'其他用途',
  name:treeHint(display,e27PublicIdentityHints[id]||fullTree.locationHints?.districts?.[id]), primary,
  mainName:primary?treeHint(treeBuildingName(primary),e27PublicIdentityHints[id]||fullTree.locationHints?.buildings?.[primary]):'未登记主建筑',
  withheld:Boolean(fullTree.withheld?.[id]),
  children:[...new Set(rawChildren)].filter(x=>x!==primary).map(chain=>({id:chain,name:treeHint(treeBuildingName(chain),fullTree.locationHints?.buildings?.[chain])}))
 };
}
const annexLevels={...D.annex,court:D.annex[courtRoot]};
const levelMemory={castle:1,court:1};
for(const ref of D.refs)titles[ref.id]=ref.name;
titles.castle='城堡';
const extraLabels={
 clergy_opinion:['神职人员好感',''],epidemic_resistance:['疫病抗性',''],hostile_raid_time:['敌对劫掠耗时','%'],knight_effectiveness_mult:['骑士战斗力','%'],knight_limit:['骑士上限',''],levy_size:['征召兵规模','%'],monthly_piety:['虔诚','／月'],monthly_piety_gain_mult:['每月虔诚获取','%'],monthly_popular_opinion_change_when_below_baseline_add:['低于基准时的民众好感增长','／月'],monthly_province_size_change_when_below_baseline_add:['低于基准时的聚落规模增长','／月'],monthly_urban_tax:['城市税','／月'],urban_tax_mult:['城市税修正','%'],popular_opinion_add:['民众好感基准',''],prosperity_growth:['繁荣度增长',''],prosperity_growth_factor:['繁荣度增长修正','%'],stationed_maa_siege_value_add:['驻扎兵士攻城能力',''],supply_limit:['补给上限','']
};
Object.assign(E,extraLabels);
const troopNames={maa:'兵士',heavy_infantry:'重步兵',pikemen:'长枪兵',archer_cavalry:'弓骑兵',elephant_cavalry:'象骑兵',heavy_cavalry:'重骑兵',light_cavalry:'轻骑兵'};
for(const levels of Object.values(D.annex))for(const level of levels){
 for(const [k] of [...level.base,...level.extra.flatMap(r=>r.effects)]){
  if(E[k])continue;
  if(k.endsWith('_sell_price_mult')){const good=k.replace('_sell_price_mult','');if(!D.goodsLabels[good])throw Error(k);E[k]=[D.goodsLabels[good]+'售价','%'];continue}
  const m=k.match(/^stationed_(.+)_(maintenance_low_modifier|maintenance_high_modifier|damage_mult|toughness_mult)$/);
  if(!m||!troopNames[m[1]])throw Error(k);
  E[k]=['驻扎'+troopNames[m[1]]+({maintenance_low_modifier:'低额维护费',maintenance_high_modifier:'全额维护费',damage_mult:'伤害',toughness_mult:'坚韧'}[m[2]]),'%'];
 }
}
let view='castle',castleN=1,courtN=1,activeDistrict=castleDistrict,member='',sectionTab='overview',editing=false,activeEffect='monthly_civic_tax',lastPage='castle/1';
let directoryPage='regular', searchText={regular:'',special:''},scrollYByPage={regular:0,special:0};
const remembered={regular:'district/'+castleDistrict,special:''},expanded=new Set(['category:holding',castleDistrict,castleDistrict+'/main',castleDistrict+'/children']);
const drawer=$('drawer'),searchClosed=new Set();
const isOpen=k=>searchText[directoryPage].trim()?!searchClosed.has(k):expanded.has(k);
let generalRequest=null; const generalLevelMemory=new Map; const presearchScroll={regular:0,special:0}; const directorySearchActive={regular:false,special:false}; function currentLevel(){if(generalRequest)return getGeneralLevel(generalRequest);return view==='castle'?D.castle[castleN-1]:annexLevels[view]?.[(levelMemory[view]||1)-1]}
const pageFor=id=>D.districts[id].kind==='special'?'special':'regular';
const keyFor=id=>id===courtRoot?'court':id;
function routeFor(id){return id+'/'+(levelMemory[id]||1)}
function generalRoute(district,chain,n,section='overview',focus=''){
 if(!chain)return 'district/'+district;
 const level=n||generalLevelMemory.get(district+'/'+chain)||1;
 return 'general-detail/'+encodeURIComponent(district)+'/'+encodeURIComponent(chain)+'/'+level+(focus?'/from/'+encodeURIComponent(focus):section==='rules'?'/rules':'');
}
function treeOpenRoute(hash){
 const [prefix,d,c,n,section,focus]=hash.split('/');
 if(prefix!=='general-detail')return false;
 const decode=s=>{try{return decodeURIComponent(s||'')}catch{return ''}};
 const district=decode(d), chain=decode(c), meta=D.districts[district];
 if(!meta||district===castleDistrict)return false;
 const primary=meta.primary===chain, child=meta.children.some(x=>x.id===chain), levels=fullChains[chain];
 if(meta.withheld||(!primary&&!child)||!Array.isArray(levels)||!levels.length){
  activeDistrict=district;view='district';member='';generalRequest=null;sectionTab='overview';
 }else{
  e32EnsureReverseIndex(); // Full adapter populates canonical effect labels and format precedence.
  const level=/^\d+$/.test(n||'')?Math.min(levels.length,Math.max(1,Number(n))):1;
  sectionTab=section==='rules'?'rules':'overview';
  generalRequest={district,chain,n:level,lv:levels[level-1],section:sectionTab,focus:section==='from'?decode(focus):'',withheld:false,meta};
  generalLevelMemory.set(district+'/'+chain,level);
  activeDistrict=district;view='general';member=primary?'main':chain;
 }
 directoryPage=pageFor(district);remembered[directoryPage]=generalRequest?generalRoute(district,chain,generalRequest.n):'district/'+district;lastPage=hash;
 expanded.add('category:'+meta.kind);if(meta.use)expanded.add((directoryPage==='special'?'special-use:':'use:')+meta.use);
 expanded.add(district);if(generalRequest){expanded.add(district+'/main');if(child)expanded.add(district+'/children')}
 paint();
 return true;
}
function leaf(target,name,meta,selected){
 selected=selected||target===remembered[directoryPage];
 return '<a class="treeName '+(selected?'selected':'')+'" '+(selected?'aria-current="page"':'')+' href="#'+esc(publicAlias.encode(target))+'"><span>'+esc(name)+'</span>'+(meta?'<small>'+esc(meta)+'</small>':'')+'</a>';
}
function branch(key,label,content){
 const open=isOpen(key);
 return '<div class="treeRow"><button type="button" class="twist" data-expand="'+esc(key)+'" aria-label="'+(open?'收起':'展开')+esc(label)+'" aria-expanded="'+open+'">'+(open?'▾':'▸')+'</button>'+content+'</div>';
}
const regularGroups=[['holding','地产'],['regular','一般区划'],['resource','资源'],['duchy_capital','公国首府'],['great_district','大区划'],['trade_post','商站'],['entrepot','转口港']];
function groupNode(key,name,count,contents){
 const button='<button type="button" class="groupName" data-expand="'+key+'" aria-expanded="'+isOpen(key)+'">'+esc(name)+' <small>'+count+'</small></button>';
 return '<section class="dirGroup">'+branch(key,name,button)+(isOpen(key)?'<div class="groupBody">'+contents()+'</div>':'')+'</section>';
}
function districtNode({id,district,children}){
 const isCastle=id===castleDistrict;
  let html=branch(id,district.name,leaf('district/'+id,district.name,district.withheld?'明细暂缓':'',view==='district'&&activeDistrict===id&&!member));
  if(isOpen(id)&&!district.withheld){
   const mainKey=id+'/main', mainPath=isCastle?routeFor('castle'):district.primary&&!district.withheld?generalRoute(id,district.primary):'district/'+id+'/main';
   html+='<div class="indent">'+branch(mainKey,district.mainName,leaf(mainPath,district.mainName,'主建筑',isCastle?view==='castle':activeDistrict===id&&member==='main'));
   if((isOpen(mainKey))&&children.length){
    const group=id+'/children';
    html+='<div class="indent">'+branch(group,'附属建筑','<button type="button" class="groupName" data-expand="'+group+'">附属建筑 <small>'+district.children.length+'</small></button>');
    if(isOpen(group))html+='<div class="children">'+children.map(c=>leaf(isCastle?routeFor(keyFor(c.id)):(district.withheld?'district/'+id:generalRoute(id,c.id)),c.name,'',isCastle?view===keyFor(c.id):activeDistrict===id&&member===c.id)).join('')+'</div>';
    html+='</div>';
   }
   html+='</div>';
  }
 return '<div class="districtNode">'+html+'</div>';
}
function treeItems(){
 const q=searchText[directoryPage].trim().toLowerCase(),matches=[];
 for(const [id,district] of Object.entries(D.districts)){
  if(pageFor(id)!==directoryPage)continue;
  const own=[district.name,district.mainName,district.use||'',districtTypes[district.kind],district.kind==='regular'?'一般区划':''].some(s=>String(s||'').toLowerCase().includes(q));
  const children=own?district.children:district.children.filter(c=>c.name.toLowerCase().includes(q)||(c.id==='charcoal_production_1'&&q==='烧炭场'));
  if(own||children.length)matches.push({id,district,children});
 }
 if(!matches.length){const q=searchText[directoryPage].trim();if(q==='特罗斯基城堡'||q==='特罗斯基')return '<p>原版有特罗斯基城堡定义，但此版本未提供可查入口；历史预留槽位未启用。</p>';return '<p>没有匹配的区划或建筑。</p>';}
  if(directoryPage==='special'){
  const uses=[...new Set(matches.map(x=>x.district.use||'其他用途'))];
  return uses.map(use=>{
   const entries=matches.filter(x=>(x.district.use||'其他用途')===use);
   return groupNode('special-use:'+use,use,entries.length,()=>entries.map(districtNode).join(''));
  }).join('');
 }
 return regularGroups.map(([kind,name])=>{
  const entries=matches.filter(x=>x.district.kind===kind);
  if(!entries.length)return '';
  return groupNode('category:'+kind,name,entries.length,()=>{
   if(kind!=='regular')return entries.map(districtNode).join('');
   return [...new Set(entries.map(x=>x.district.use))].map(use=>{
    const group=entries.filter(x=>x.district.use===use);
    return groupNode('use:'+use,use,group.length,()=>group.map(districtNode).join(''));
   }).join('');
  });
 }).join('');
}
const dR19Scope=()=>'<details class="scopeNote"><summary>目录收录范围</summary><p>原版有9项登记定义未关联可查区划或建筑等级：6项只是城墙等背景外观；汉代、北魏／北齐／隋代长城是历史时期定义，工程检查它们是否已存在，不是玩家连续升级的等级；特罗斯基城堡虽有建筑定义，但历史资料仅有一条未启用的预留槽位，本版没有可查入口。</p></details>';
function directory(){
 return '<aside class="directory"><h2>区划目录</h2><div class="dirPages">'+[['regular','常规区划'],['special','特建区划']].map(([id,n])=>'<button data-page="'+id+'" aria-pressed="'+(directoryPage===id)+'">'+n+'</button>').join('')+'</div><input id="dirSearch" aria-label="查找区划或建筑" type="search" placeholder="查找区划或建筑" value="'+esc(searchText[directoryPage])+'"><nav id="treeItems" data-page="'+directoryPage+'" aria-label="区划树">'+treeItems()+'</nav>'+dR19Scope()+'</aside>';
}
function updateTreeSearch(value){
 const p=directoryPage, tree=$('treeItems'), next=Boolean(value.trim());
 if(!tree)return;
 if(next&&!directorySearchActive[p])presearchScroll[p]=tree.scrollTop;
 searchText[p]=value;searchClosed.clear();tree.innerHTML=treeItems();
 tree.scrollTop=next?0:directorySearchActive[p]?presearchScroll[p]:tree.scrollTop;
 directorySearchActive[p]=next;
}
function rememberTree(){if($('treeItems'))scrollYByPage[$('treeItems').dataset.page]=$('treeItems').scrollTop}
function levelBar(kind,n){
 const count=kind==='castle'?D.castle.length:annexLevels[kind].length;
 return '<div class="gradepick" role="group" aria-label="建筑等级">'+Array.from({length:count},(_,i)=>'<button data-level="'+kind+'" data-n="'+(i+1)+'" aria-pressed="'+(i+1===n)+'" aria-label="'+titles[kind]+' '+rom[i+1]+' 级">'+rom[i+1]+'</button>').join('')+'</div>';
}
function tabs(){
 return '<nav class="readingTabs" aria-label="建筑详情">'+[['overview','建筑概览'],['rules','条件与供货']].map(([id,name])=>'<button data-section="'+id+'" aria-pressed="'+(sectionTab===id)+'">'+name+'</button>').join('')+'</nav>';
}
function districtSheet(){
 const d=D.districts[activeDistrict],isCastle=activeDistrict===castleDistrict;
  const entry=(id,name)=>isCastle?link(routeFor(keyFor(id)),name+' →'):
  d.withheld||!fullChains[id]?.length?'<span>'+esc(name)+'</span>':link(generalRoute(activeDistrict,id),name+' →');
 const chosen=member==='main'?d.mainName:d.children.find(x=>x.id===member)?.name;
 return '<div class="workhead"><div><small>'+districtTypes[d.kind]+'区划</small><h1>'+esc(d.name)+'</h1></div></div>'+
 '<div class="statstrip"><span>主建筑 <b>'+esc(d.mainName)+'</b></span><span>附属建筑链 <b>'+d.children.length+'</b></span></div>'+
 (d.withheld?'<p class="scopeNote">已登记区划，建筑明细暂缓；没有把目录计为已验收。</p>':'')+(chosen?card('所选建筑',esc(chosen)+' · '+(member==='main'?'主建筑':'本区附属建筑')):'')+
 card('主建筑',entry(isCastle?'castle':d.primary,d.mainName))+
 card('附属建筑',d.children.length?'<div class="directoryLinks">'+d.children.map(c=>entry(c.id,c.name)).join('')+'</div>':'区划定义未列附属建筑。')+
 (isCastle?'<p class="scopeNote">11 条为区划可关联的建筑链；实际槽位和当前建造资格分别在城堡与各建筑详情中显示。</p>':'');
}
 function annexSource(){return source()}
function buildingGates(d,n){
 if(view==='castle')return card('建造与生效条件',gates(view,n,d),'buildGates');

 const host=d.host?'城堡主建筑至少 '+rom[d.host]+' 级。':'本级脚本未另定宿主等级。';
 return card('建造与生效条件','<p>'+host+(n===1?' 首建须有空余附属建筑槽。':' 从本建筑 '+rom[n-1]+' 级升级。')+'</p>'+
 d.gates.map(g=>'<p><b>'+esc(g.phase)+'</b>　'+esc(g.text)+'</p>').join('')+
 (view==='court'?'<p>断供只影响驻扎兵士控制力；基础民政税继续生效。</p>':'')+(d.aliases.length?'<p>按地产信仰显示名称：'+d.aliases.map(esc).join('；')+'</p>':''),'buildGates');
}
function annexCompare(){
 const rows=annexLevels[view].map((d,i)=>{
  const needs=d.extra.filter(r=>r.kind==='供货'&&matches(r));
  const bill=Object.entries(d.costs).map(([unit,v])=>v+' '+unit).join('、');
  return '<tr><td>'+link(view+'/'+(i+1),rom[i+1])+'</td><td>'+bill+'</td><td>'+d.days+'</td><td>'+(d.host?rom[d.host]:'—')+'</td><td>'+(needs.map(r=>esc(r.good)+(castleSupplyHasNoCap(r)?' 每份 '+r.need+' 单位／上限未确认':' '+(r.need*r.times)+' 单位 / '+r.times+' 份')).join('<br>')||'—')+'</td></tr>';
 });
 return '<details class="panel"><summary>各级造价与满配用货</summary><div class="tableScroll"><table><thead><tr><th>等级</th><th>造价</th><th>天数</th><th>最低宿主</th><th>当前条件下的满配用量</th></tr></thead><tbody>'+rows.join('')+'</tbody></table></div></details>';
}
function potentialRules(d){
 const rules=d.extra.filter(r=>r.tests.length);
 if(!rules.length)return '';
 return '<details class="panel"><summary>查看本级全部条件分支（'+rules.length+'）</summary>'+rules.map(r=>'<div class="rule"><b>'+esc(r.cond)+'</b>'+(r.good?'<p>'+esc(r.good)+'：每份 '+r.need+' 单位，'+(castleSupplyHasNoCap(r)?'上限未能静态确认':r.nativeCapMode==='court_trial'?castleSupplyTrialNote:'最多 '+r.times+' 份')+'</p>':'')+r.effects.map(([k,v,scope])=>row(k,v,scope+(r.good?' · 每份':''))).join('')+'</div>').join('')+'</details>';
}
function buildingSheet(){
 const n=levelMemory[view]||1,d=currentLevel(),castle=view==='castle',court=view==='court';
 const raw=court?D.court[n-1]:d;
 const costs=castle?d.cost+' 金':Object.entries(d.costs).map(([unit,v])=>v+' '+unit).join('、');
 const header='<div class="workhead"><div><small>'+link('district/'+castleDistrict,'城堡地产区')+'　›　'+(castle?'主建筑':link(routeFor('castle'),'城堡')+'　›　附属建筑')+'</small><h1>'+esc(titles[view])+' <i>'+rom[n]+'</i></h1></div>'+levelBar(view,n)+'</div><div class="statstrip"><span>基础造价 <b>'+costs+'</b></span><span>工期 <b>'+d.days+' 天</b></span><span>'+(castle?'附属槽 <b>'+d.base.building_slots_for_host_district+' 格</b>':d.host?'最低宿主 <b>城堡 '+rom[d.host]+' 级</b>':'宿主 <b>城堡地产区</b>')+'</span></div>'+tabs();
 normalizeFills();
 const canAdjust=d.extra.length>0;
 if(view===tgKey)return tgSheet(header,d,n);
 if(sectionTab==='rules'){
  return header+buildingGates(d,n)+(court?supply()+levelTable(n):canAdjust?rulesForCastle():card('条件与供货','本建筑本级没有商品需求或额外文化修正。'))+
  (castle?evidence(view,n,d):potentialRules(d)+annexSource(d));
 }
 const basic=castle||court?base(view,raw):card('基础效果',d.base.map(([k,v,scope])=>row(k,v,scope)).join('')||'本级没有独立基础修正。');
 const summary=court?supplyResult(raw,n):canAdjust?scenarioResults(true):'本级效果及适用对象列于基础效果。';
 const adjust='<button class="adjust" data-section="rules">'+(canAdjust?'调整条件与供货 →':'查看建造与生效条件 →')+'</button>';
 return header+buildingGates(d,n)+'<div class="deskgrid"><div>'+basic+(castle?castleTable(n):court?levelTable(n):'')+'</div><div>'+card('当前条件收益',summary+adjust,'scenarioBrief')+'</div></div>'+(castle?source('castle',d):(court?'':annexCompare())+annexSource(d));
}
function paint(){
 useScenarioForRoute(generalRequest);
 rememberTree();current={kind:view,n:generalRequest?.n||levelMemory[view]||1};
 document.documentElement.style.setProperty('--scene',activeDistrict!==castleDistrict?'linear-gradient(110deg,#254138,#50604b)':'url('+D.images[view==='court'?'sceneCourt':'sceneCastle']+')');
 $('app').innerHTML='<div class="workbench">'+tgDirectory()+'<article class="sheet">'+(view==='district'?districtSheet():generalRequest?renderGeneralBuilding(generalRequest):buildingSheet())+'</article></div>';
 $('treeItems').scrollTop=scrollYByPage[directoryPage];
 document.title=(view==='district'?D.districts[activeDistrict].name:generalRequest?e29DocumentName(generalRequest,current.n):titles[view]+' '+rom[current.n])+' · 领地工作台';
}



