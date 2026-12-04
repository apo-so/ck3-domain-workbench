const publicAlias=createRouteAliases([...Object.keys(D.districts),...Object.keys(generalGraph.chains),...Object.keys(D.annex),...Object.keys(E)]);
function sync(){
 const incoming=location.hash.slice(1);
 if(/^(?:v1\/)?effects(?:\/|$)/.test(incoming)||/(?:^|\/)from(?:\/|$)/.test(incoming))e32EnsureReverseIndex();
 const hash=playerHashAtSync(location,history,publicAlias);
 const [kind,lv,sub,key]=hash.split('/');
 if(kind==='effects'){e32EnsureReverseIndex();if(!current)paint();panel(keys.includes(lv)?lv:activeEffect);return}
 if(drawer.open)drawer.close();if(treeOpenRoute(hash))return;generalRequest=null;
 if(kind==='district'&&D.districts[lv]){
  activeDistrict=lv;view='district';member=sub||'';
 }else{
  activeDistrict=castleDistrict;member='';
  view=kind==='castle'||kind==='court'||(D.annex[kind]&&kind!==courtRoot)?kind:'castle';
  levelMemory[view]=Math.min((view==='castle'?D.castle:annexLevels[view]).length,Math.max(1,parseInt(lv)||1));
  castleN=levelMemory.castle;courtN=levelMemory.court;
  sectionTab=sub==='rules'?'rules':'overview';
 }
 const fp=pageFor(activeDistrict);
 directoryPage=fp;remembered[fp]=hash.split('/').slice(0,view==='district'?3:2).join('/');lastPage=hash;
 const target=D.districts[activeDistrict];
 expanded.add('category:'+target.kind);if(target.use)expanded.add((fp==='special'?'special-use:':'use:')+target.use);
 expanded.add(activeDistrict);
 if(view!=='district'||member){expanded.add(activeDistrict+'/main');if(view!=='castle'&&member!=='main')expanded.add(activeDistrict+'/children')}
 paint();
 if(sub==='from'&&keys.includes(key)){
  const hits=all.filter(x=>x.kind===view&&x.n===current.n&&x.k===key);
  document.querySelector('.statstrip').insertAdjacentHTML('afterend','<div class="origin">'+link('effects/'+key,'← 返回「'+E[key][0]+'」效果索引')+'<details open><summary>本级 '+hits.length+' 条结果</summary>'+hits.map(x=>'<p>'+esc(x.context)+' · '+fmt(key,x.v)+'</p>').join('')+'</details></div>');
 }
}
function closeIndex(){location.hash=publicAlias.encode(lastPage)}
$('closeIndex').onclick=closeIndex;
drawer.addEventListener('cancel',ev=>{ev.preventDefault();closeIndex()});
document.addEventListener('input',ev=>{
 if(ev.target.id==='find'){effectQuery=ev.target.value;$('keylist').innerHTML=keylist(activeEffect)}
 if(ev.target.id==='dirSearch'){updateTreeSearch(ev.target.value)}
});
document.addEventListener('click',ev=>{
 const el=ev.target.closest('button');
 if(el?.dataset.effectPage){if(!el.disabled)e31TurnEffectPage(el.dataset.effectPage);return;}
 if(el?.dataset.expand){const k=el.dataset.expand;if(searchText[directoryPage].trim()){if(searchClosed.has(k))searchClosed.delete(k);else searchClosed.add(k)}else if(expanded.has(k))expanded.delete(k);else expanded.add(k);$('treeItems').innerHTML=treeItems();$('treeItems').querySelector('[data-expand="'+k+'"]')?.focus({preventScroll:true});return}
 if(el?.dataset.page){
  rememberTree();directoryPage=el.dataset.page;
  paint();document.querySelector('[data-page="'+directoryPage+'"]').focus({preventScroll:true})
  return;
 }
 if(el?.dataset.section){location.hash=publicAlias.encode(routeFor(view)+(el.dataset.section==='rules'?'/rules':''));return}
 if(el?.classList.contains('filterToggle')){editing=!editing;el.setAttribute('aria-expanded',String(editing));document.querySelector('.scenarioGrid').classList.toggle('editing',editing);return}
 if(el?.dataset.level){location.hash=publicAlias.encode(el.dataset.level+'/'+el.dataset.n+(sectionTab==='rules'?'/rules':''));return}
});
document.addEventListener('change',ev=>{
 if(ev.target.id!=='stock')return;
 comparisonStock=Number(ev.target.value);$('fixedHeading').textContent='供 '+comparisonStock+' 时';
 document.querySelectorAll('.fixedQ').forEach((td,i)=>td.textContent=points(gain(D.court[i],comparisonStock)));
});
window.addEventListener('hashchange',sync);$('crest').src=D.images.iconCastle;sync();

