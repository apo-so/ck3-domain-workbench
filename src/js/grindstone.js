(() => {
  const levels = /* @json spaced versions/27406151/grindstone-levels.json */ null;
  const target = r => r?.chain === 'grindstone_maker_1' && r.district === 'stone_district';
  const govGroup = '伯爵领持有者政体';
  const tribal = new Set(['county-government:tribal_government','county-government:wanua_government']);
  let portions = null;
  let treeOpen = false;
  const originalDirectory=window.directory;
  window.directory=function(){
    const html=originalDirectory(); if(!target(generalRequest))return html;
    const dom=document.createElement('template');dom.innerHTML=html;
    const aside=dom.content.querySelector('aside');aside.classList.add('mw-directory');
    aside.classList.toggle('mw-dir-open',treeOpen);
    const b=document.createElement('button');b.type='button';b.className='mw-tree-toggle';b.textContent=treeOpen?'收起目录':'展开目录';b.setAttribute('aria-controls','treeItems');b.setAttribute('aria-expanded',String(treeOpen));
    aside.querySelector('h2').after(b);return dom.innerHTML;
  };
  function selectedGov(){return [...picked].find(x=>x.startsWith('county-government:'))||'';}
  function taxCard(v){
    const gov=selectedGov(), opts=choicesIn(govGroup);
    const amount=value=>'+'+Number(value).toString()+'／月';
    const rateRow=(low,label,val)=>'<div class="mw-rate '+(gov&&tribal.has(gov)===low?'is-chosen':'')+'"><span>'+label+'</span><b>'+amount(val)+'</b></div>';
    return '<div class="mw-cardtitle"><h2>'+link('effects/monthly_mining_tax','采矿税 ↗')+'</h2><span>此处地产 · 每月</span></div>'+
      '<label class="mw-govlabel">伯爵领持有者政体<select id="mw-gov">'+option('','选择政体',!gov)+opts.map(([k,o])=>option(k,o.name,k===gov)).join('')+'</select></label>'+
      '<div class="mw-rates">'+rateRow(true,'部落制、村社制',v.tribal)+rateRow(false,'其他政体',v.regular)+'</div>'+
      '<p class="mw-foot">'+(gov?'当前采矿税 <strong>'+amount(tribal.has(gov)?v.tribal:v.regular)+'</strong>':'未选政体，以上两档取一')+' · 无需供石料</p>';
  }
  function supplyCard(v){
    const max=v.cap??1, qty=portions??max;
    const qtyOptions=Array.from({length:max+1},(_,i)=>option(i,i+' 份',i===qty)).join('');
    return '<div class="mw-cardtitle"><h2>'+link('effects/artisan_tax_mult','工匠税修正 ↗')+'</h2><span>此处地产 · 石料供货</span></div>'+
      '<div class="mw-conversion"><span>每供</span><strong>'+v.need+' 单位石料</strong><span>工匠税</span><strong>+'+v.percent+'%</strong></div>'+
      '<p class="mw-limit">'+(v.cap?'本级最多 '+max+' 份 · '+max*v.need+' 单位 · 满配 +'+max*v.percent+'%':'本级未明示叠加上限 · 按 1 份试算')+'</p>'+
      '<div class="mw-amounts"><label for="mw-qty">投入份数</label><button data-mw-step="-1" aria-label="减少一份石料" '+(qty===0?'disabled':'')+'>−</button><select id="mw-qty">'+qtyOptions+'</select><button data-mw-step="1" aria-label="增加一份石料" '+(qty===max?'disabled':'')+'>＋</button></div>'+
      '<div class="mw-result"><span>'+(portions===null?'默认试算':'当前试算')+' · 石料 '+qty*v.need+' 单位</span><b>'+(qty?'+'+qty*v.percent:'0')+'%</b></div>';
  }
  function quick(v){
    const max=v.cap??1;
    return '<div class="mw-quick"><span>快捷用量（单位）</span>'+Array.from({length:max+1},(_,i)=>'<button data-mw-qty="'+i+'" aria-pressed="'+(i===(portions??max))+'">'+i*v.need+'</button>').join('')+'</div>';
  }
  const orig=window.renderGeneralBuilding;
  window.renderGeneralBuilding=function(r){
    if(!target(r))return orig(r);
    const v=levels[r.n-1], rules=r.section==='rules';
    const stone=getGeneralLevel(r).extra.find(z=>z.good==='石料');
    portions=fills.get(ruleKey(stone))??null;
    if(portions!==null)portions=Math.min(portions,v.cap??1);
    const head='<div class="workhead"><div><small>'+link('district/'+r.district,'采石区划')+'　›　附属建筑</small><h1>磨轮匠 <i>'+rom[r.n]+'</i></h1></div><div class="gradepick" role="group" aria-label="建筑等级">'+levels.map(x=>linkGrade(r,x)).join('')+'</div></div>';
    const stat='<div class="statstrip"><span>'+(r.n===1?'首建':'升级')+'基础造价 <b>'+v.gold+' 金</b></span><span>工期 <b>'+v.days+' 天</b></span></div>';
    const tabs='<nav class="readingTabs" aria-label="建筑详情">'+[['overview','建筑概览'],['rules','条件与供货']].map(([s,label])=>'<a href="#'+esc(publicAlias.encode(generalRoute(r.district,r.chain,r.n,s)))+'" class="pill" aria-current="'+((s==='rules')===rules?'page':'false')+'">'+label+'</a>').join('')+'</nav>';
    const gates='<section class="mw-build"><h2>'+(r.n===1?'首建条件':'升级条件')+'</h2><p><b>采石区划 ≥ '+v.district+' 级</b> · '+(r.n===1?'有 1 个空余附属槽':'已有磨轮匠 '+rom[r.n-1]+' 级')+'</p><p>有地产持有者时，须为非部落、非村社政体。</p></section>';
    const cards='<div class="mw-cards"><section class="mw-card" data-mw-tax>'+taxCard(v)+'</section><section class="mw-card" data-mw-supply>'+supplyCard(v)+quick(v)+'</section></div>';
    const details='<details class="mw-details" '+(rules?'open':'')+'><summary>采石区划的设立与生效条件</summary><p>设立：所属伯爵领具备石料生产潜力。生效：地块为伯爵领首府。</p><p>采石区划允许替换；磨轮匠失效后仍显示。</p></details>';
    return head+stat+tabs+'<div class="mw-sheet">'+(r.focus?generalHitOrigin(r):'')+gates+cards+details+'<p class="mw-version">磨轮匠 I–V · Build 27406151 · Florin 1.21.2</p></div>';
  };
  function linkGrade(r,v){
    return '<a class="pill" href="#'+esc(publicAlias.encode(generalRoute(r.district,r.chain,v.level,r.section)))+'" aria-current="'+(r.n===v.level?'page':'false')+'" aria-label="磨轮匠 '+rom[v.level]+' 级">'+rom[v.level]+'</a>';
  }
  function update(which,focus){
    const r=generalRequest,v=levels[r.n-1];
    if(which==='supply')fills.set(ruleKey(currentLevel().extra.find(z=>z.good==='石料')),portions);
    const section=document.querySelector('[data-mw-'+which+']');
    section.innerHTML=which==='tax'?taxCard(v):supplyCard(v)+quick(v);
    const el=section.querySelector(focus);
    (el?.disabled?section.querySelector('#mw-qty'):el)?.focus({preventScroll:true});
  }
  document.addEventListener('change',e=>{
    if(!target(generalRequest))return;
    if(e.target.id==='mw-gov'){
      for(const k of [...picked])if(k.startsWith('county-government:'))picked.delete(k);
      if(e.target.value)picked.add(e.target.value);update('tax','#mw-gov');
    }else if(e.target.id==='mw-qty'){portions=Number(e.target.value);update('supply','#mw-qty');}
  });
  document.addEventListener('click',e=>{
    const t=e.target.closest('button');if(!t||!target(generalRequest))return;
    if(t.matches('.mw-tree-toggle')){treeOpen=!treeOpen;t.closest('aside').classList.toggle('mw-dir-open',treeOpen);t.textContent=treeOpen?'收起目录':'展开目录';t.setAttribute('aria-expanded',String(treeOpen));return;}
    const v=levels[generalRequest.n-1], max=v.cap??1;
    if(t.hasAttribute('data-mw-step')){portions=Math.max(0,Math.min(max,(portions??max)+Number(t.dataset.mwStep)));update('supply','[data-mw-step="'+t.dataset.mwStep+'"]');}
    else if(t.hasAttribute('data-mw-qty')){portions=Number(t.dataset.mwQty);update('supply','[data-mw-qty="'+portions+'"]');}
  });
  if(target(generalRequest)){
    paint();
    requestAnimationFrame(()=>{
      const tree=document.getElementById('treeItems');
      const active=tree?.querySelector('a[href*="k0jmp6vp10xpui9"]');
      if(active&&tree.clientHeight)tree.scrollTop+=active.getBoundingClientRect().top-tree.getBoundingClientRect().top-tree.clientHeight/2;
    });
  }
})();
