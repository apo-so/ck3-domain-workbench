function generalRecords(){
 const out=[];
 for(const m of generalGraph.memberships){
  if(m.district===castleDistrict||D.districts[m.district]?.withheld)continue;
  const shape=generalGraph.chains[m.chain]||[];
  for(let i=0;i<shape.length;i++){
   const r={district:m.district,chain:m.chain,n:i+1,lv:shape[i]},d=getGeneralLevel(r);
   if(!d)continue;
   const put=(k,v,context,rowRef,guideDisplay=false,guideCondition=false)=>{if(E[k])out.push({kind:m.chain,k,v,n:i+1,context,rowRef,general:true,district:m.district,name:d.name,guideDisplay,guideCondition})};
   d.base.forEach(([k,v,s],j)=>put(k,v,s+' · 基础效果','b'+j));
   (d.baseDetails||[]).forEach((q,j)=>{const [k,v,s]=q.effect;put(k,v,[s,'原版附带效果',q.cond].filter(Boolean).join(' · '),'d'+j);});
   d.extra.forEach((x,j)=>x.effects.forEach(([k,v,s],q)=>put(k,v,s+' · '+(x.cond||'通用')+cR15BranchLabel(x,q)+(x.good?' · '+x.good+(isNumeric(x.need)?' · 每份 '+x.need+' 单位':'')+(isNumeric(x.times)?'，'+(c37SupplyConvention(x)?c37CapLabel:'最多 '+x.times+' 份'):'，上限未确认'):''),(x.good?'s':'e')+j+'-'+q,!!x.cR20Guide?.effects[k],!!(x.c30Guide||x.c31Guide))));
  }
 }
 return out;
}
function generalHitOrigin(r){
 const parsed=/^([^~]+)(?:~([bsed]\d+(?:-\d+)?))?$/.exec(r.focus);
 const k=parsed?.[1],ref=parsed?.[2];if(!k||!Object.hasOwn(E,k))return '';
 const hs=(hitsByEffect.get(k)||[]).filter(h=>h.general&&h.district===r.district&&h.kind===r.chain&&h.n===r.n);
 const exact=ref?hs.find(h=>h.rowRef===ref):null;
 const label=exact?'定位到此条效果':ref?'原定位条目已变化，以下为本级匹配结果':'本级 '+hs.length+' 条结果';
 if(exact&&typeof requestAnimationFrame==='function')requestAnimationFrame(()=>{if(generalRequest!==r)return;const node=$('general-effect-origin');node?.scrollIntoView({block:'nearest'});node?.focus({preventScroll:true});});
 return '<div class="origin"'+(exact?' id="general-effect-origin" tabindex="-1"':'')+'>'+link('effects/'+k,'← 返回「'+esc(E[k][0])+'」效果索引')+'<details open><summary>'+label+'</summary>'+(exact?[exact]:hs).map(h=>'<p>'+esc(h.context)+' · '+hitValue(h)+'</p>').join('')+'</details></div>';
}
function hitValue(h){const exact=h.general&&/^b[0-9]+$/.test(h.rowRef||'')?r44SourceDisplay(generalGraph.chains[h.kind]?.[h.n-1],h.k,h.v):null;if(exact)return esc(exact);if(h.guideCondition)return esc(cR20SignedValue(h.v))+'（攻略口径试算；不并入已核小计，非游戏实测）';if(h.guideDisplay)return '每份 '+esc(cR20SignedValue(h.v))+'（攻略显示口径；非游戏实测）';return isNumeric(h.v)?esc(fmt(h.k,h.v)):'数值按条件结算'}
function hitLink(h){
 const path=h.general?generalRoute(h.district,h.kind,h.n,'overview',h.k+(h.rowRef?'~'+h.rowRef:'')):h.kind+'/'+h.n+'/from/'+h.k;
 const name=h.general?D.districts[h.district].name+' › '+h.name:titles[h.kind];
 return '<a class="hit" href="#'+esc(publicAlias.encode(path))+'"><b>'+esc(h.general?generalLabel(name,h.n):name+' '+romanAny(h.n))+'　'+hitValue(h)+'</b><small>'+esc(h.context)+'</small></a>';
}
let all=null, keys=[];const hitsByEffect=new Map;
function e32EnsureReverseIndex(){
 if(all!==null)return;
 const built=records().concat(generalRecords());
 publicAlias.addNames(Object.keys(E));
 for(const h of built){if(!hitsByEffect.has(h.k))hitsByEffect.set(h.k,[]);hitsByEffect.get(h.k).push(h)}
 keys=[...hitsByEffect.keys()];all=built;
}
function keylist(k){
 const q=effectQuery.trim().replace('税收','税');
 return keys.filter(id=>E[id][0].includes(q)).map(id=>'<a href="#'+esc(publicAlias.encode('effects/'+id))+'" class="pill" '+(k===id?'aria-current="true"':'')+'>'+E[id][0]+'</a>').join('')||'没有匹配的效果';
}
const e31PageSize=60, e31EffectPages=new Map();
function e31EffectResults(k){
 const hits=hitsByEffect.get(k)||[], last=Math.max(1,Math.ceil(hits.length/e31PageSize));
 const page=Math.min(last,Math.max(1,e31EffectPages.get(k)||1));
 const start=(page-1)*e31PageSize,end=Math.min(start+e31PageSize,hits.length);
 const button=(key,label,disabled)=>'<button type="button" class="pill" data-effect-page="'+key+'"'+(disabled?' disabled':'')+'>'+label+'</button>';
 const range='<p class="tableNote" id="effectPageRange" tabindex="-1" aria-live="polite">'+(hits.length?'显示第 '+(start+1)+'–'+end+' 条，第 '+page+'／'+last+' 页':'本项没有可显示的命中。')+'</p>';
 return range+(last>1?'<nav class="readingTabs" aria-label="反查结果分页">'+button('first','首页',page===1)+button('previous','上一页',page===1)+button('next','下一页',page===last)+button('last','末页',page===last)+'</nav>':'')+'<div class="results">'+hits.slice(start,end).map(hitLink).join('')+'</div>';
}
function e31TurnEffectPage(action){
 if(!drawer.open||!hitsByEffect.has(activeEffect))return;
 const last=Math.max(1,Math.ceil((hitsByEffect.get(activeEffect)||[]).length/e31PageSize));
 const page=Math.min(last,Math.max(1,e31EffectPages.get(activeEffect)||1));
 const next={first:1,previous:page-1,next:page+1,last}[action];
 if(!Number.isInteger(next))return;
 const bounded=Math.min(last,Math.max(1,next));if(bounded===page)return;
 e31EffectPages.set(activeEffect,bounded);
 $('effectPageResults').innerHTML=e31EffectResults(activeEffect);
 $('effectPageRange')?.focus({preventScroll:true});
}
function panel(k){
 const hits=hitsByEffect.get(k)||[];activeEffect=k;
 $('drawerBody').innerHTML='<label>搜索效果 <input type="search" id="find" placeholder="税、控制力、纺织品…" value="'+esc(effectQuery)+'"></label><div class="keylist" id="keylist">'+keylist(k)+'</div><h2>'+esc(E[k][0])+'</h2><p class="tableNote">命中 '+hits.length+' 条，显示区划、建筑、等级及触发条件。</p><div id="effectPageResults">'+e31EffectResults(k)+'</div>';
 if(!drawer.open)drawer.showModal();
}
function createRouteAliases(names) {
  const syntax=new Set(['castle','court','district','effects','general-detail','main','rules','from']);
  const token=x=>{
    let a=0x811c9dc5,b=0x9e3779b9;
    for(let i=0;i<x.length;i++){const z=x.charCodeAt(i);a=Math.imul(a^z,0x01000193);b=Math.imul(b^z,0x85ebca6b);}
    return 'k'+(a>>>0).toString(36).padStart(7,'0')+(b>>>0).toString(36).padStart(7,'0');
  };
  const byAlias=new Map();
  function addNames(more){for(const x of new Set(more)){
    const t=token(x);
    if(byAlias.has(t)&&byAlias.get(t)!==x)throw Error('Ambiguous player route alias');
    byAlias.set(t,x);
  }
  }
  addNames(names);
  const match=(v)=>/^([^~]+)(~[bsed]\d+(?:-\d+)?)?$/.exec(v);
  const plain=v=>syntax.has(v)||/^\d+$/.test(v);
  const parseEscaped=v=>{try{return decodeURIComponent(v)}catch{return ''}};
  const fallback='v1/castle/1';
  function encode(route){
    const out=[];
    for(const part of route.split('/')){
      const m=match(parseEscaped(part));
      if(!m)return fallback;
      const [ ,x,tail='']=m;
      if(plain(x)&&!tail){out.push(x);continue;}
      const alias=token(x);
      if(byAlias.get(alias)!==x)return fallback;
      out.push(alias+tail);
    }
    return 'v1/'+out.join('/');
  }
  function decode(route){
    if(!route.startsWith('v1/'))return null;
    const out=[];
    for(const part of route.slice(3).split('/')){
      const m=match(part);
      if(!m)return null;
      const [ ,alias,tail='']=m;
      if(plain(alias)&&!tail){out.push(alias); continue;}
      const x=byAlias.get(alias);
      if(x===undefined)return null;
      out.push(encodeURIComponent(x+tail));
    }
    return out.join('/');
  }
  return {encode,decode,fallback,addNames};
}
function playerHashAtSync(location,history,aliases) {
  const incoming=location.hash.slice(1);
  if(incoming.startsWith('v1/')){
    const found=aliases.decode(incoming);
    if(found!==null)return found;
  }
  const canonical=incoming && !incoming.startsWith('v1/') ? aliases.encode(incoming) : aliases.fallback;
  try{history.replaceState(history.state,'','#'+canonical);}catch{/* preserve old navigation if file host blocks History API */}
  return aliases.decode(canonical);
}
