(() => {
  const chain = 'oath_faithful_building_01';
  const levels = D.annex[chain];
  const group = '宗教圣迹';
  const compareLevels = new Set();
  const originalTree = window.treeItems;
  const originalSheet = window.buildingSheet;

  let mobileOpen = false;
  const originalDirectory = window.directory;
  window.directory = function () {
    const html = originalDirectory();
    if (view !== chain || generalRequest) return html;
    const dom = document.createElement('template');
    dom.innerHTML = html;
    const aside = dom.content.querySelector('.directory');
    aside.classList.add('shrine-directory');
    aside.classList.toggle('shrine-open', mobileOpen);
    const btn=document.createElement('button');
    btn.type='button';btn.className='shrine-dir-toggle';
    btn.setAttribute('aria-controls','treeItems');
    btn.setAttribute('aria-expanded',String(mobileOpen));
    btn.textContent=mobileOpen?'收起目录':'展开目录';
    aside.querySelector('h2').after(btn);
    return dom.innerHTML;
  };
  document.addEventListener('click',e=>{
    const toggle=e.target.closest('.shrine-dir-toggle');
    if(!toggle)return;
    mobileOpen=!mobileOpen;
    toggle.closest('aside').classList.toggle('shrine-open',mobileOpen);
    toggle.setAttribute('aria-expanded',String(mobileOpen));
    toggle.textContent=mobileOpen?'收起目录':'展开目录';
  });

  window.treeItems = function () {
    const original = originalTree();
    const query = searchText[directoryPage].trim();
    if (!query || directoryPage !== 'regular') return original;
    const matches = levels.flatMap((level, index) =>
      group.includes(query) || level.name.includes(query) ? [index] : []);
    if (!matches.length) return original;
    const links = matches.map(i =>
      '<a class="shrine-hit" href="#' + esc(publicAlias.encode(chain+'/'+(i+1))) + '"><b>' +
      esc(levels[i].name) + ' ' + rom[i+1] + '</b><small>城堡地产区 › 宗教圣迹</small></a>').join('');
    if (query === levels[0].name && matches.length === 1) return original;
    return links + (original.includes('没有匹配的区划或建筑') ? '' : original);
  };

  function changeText(key, value, prev, scope, level) {
    const prior = prev?.base.find(([id, , owner]) => key === id && owner === scope);
    if (!prior) return level > 1 ? '本级新增' : '';
    const before = fmt(key, prior[1]);
    const delta = Number((value-prior[1]).toFixed(8));
    if (!delta) return '与上一级相同';
    const difference = before.includes('%')
      ? Number((Math.abs(delta)*100).toFixed(4)) + ' 个百分点'
      : fmt(key, Math.abs(delta)).replace(/^\+/, '');
    return rom[level-1] + ' 级 ' + before + '，' + (delta > 0 ? '增加 ' : '减少 ') + difference;
  }

  function benefits(n) {
    const level = levels[n-1], prev = levels[n-2];
    const expanded = n > 1 && compareLevels.has(n);
    const control = n > 1 ? '<button type="button" class="shrine-compare" aria-expanded="' +
      expanded + '" aria-controls="shrine-values">' + (expanded?'收起比较':'与上一级比较') + '</button>' : '';
    const rows = level.base.map(([key,value,scope]) => {
      const change = changeText(key,value,prev,scope,n);
      const fresh = change === '本级新增';
      const hint = expanded && !fresh ? '<small class="shrine-delta">'+esc(change)+'</small>' : '';
      return '<div class="shrine-row"><div><small>'+esc(scope)+'</small>'+link('effects/'+key,E[key][0]+' ↗')+
        '</div><div class="shrine-read"><b>'+esc(fmt(key,value))+'</b>'+
        (fresh?'<small class="shrine-new">本级新增</small>':'')+hint+'</div></div>';
    }).join('');
    return '<div class="shrine-top"><h2>本级效果</h2>'+control+'</div>'+
      '<div class="shrine-condition"><strong>生效条件</strong>地产信仰与持有者一致</div>'+
      '<div id="shrine-values">'+rows+'</div>';
  }

  window.buildingSheet = function () {
    const original = originalSheet();
    if (view !== chain) return original;
    const n = levelMemory[view] || 1;
    const dom = document.createElement('template');
    dom.innerHTML = original;
    const root = dom.content;
    root.querySelector('.r45-banner')?.remove();
    const footer = root.querySelector('.versionNote');
    if (footer) footer.textContent='宗教圣迹样本 · Build 27064095；其他页面沿用第一批修订 1 的数据范围。';
    const heading = root.querySelector('.workhead h1');
    heading.textContent = levels[n-1].name + ' ';
    const number = document.createElement('i'); number.textContent=rom[n]; heading.append(number);
    const crumb = root.querySelector('.workhead small');
    crumb.append(' › '+group);
    root.querySelectorAll('.gradepick button').forEach((b,i) =>
      b.setAttribute('aria-label', levels[i].name+' '+rom[i+1]+' 级'));
    const cost = root.querySelector('.statstrip span');
    cost.firstChild.textContent = (n===1?'首建':'升级')+'基础造价 ';
    if (sectionTab !== 'rules') {
      const grid = root.querySelector('.deskgrid');
      if (grid) {
        const card = document.createElement('section'); card.className='card shrine-effects';
        card.innerHTML = benefits(n);
        grid.replaceWith(card);
      }
    }
    return dom.innerHTML;
  };

  document.addEventListener('click', e => {
    const button=e.target.closest('.shrine-compare');
    if (!button || view!==chain) return;
    const n=levelMemory[view]||1;
    if(compareLevels.has(n))compareLevels.delete(n);else compareLevels.add(n);
    const card=button.closest('.shrine-effects');
    card.innerHTML=benefits(n);
    card.querySelector('button').focus({preventScroll:true});
  });
  if (!location.hash) history.replaceState(null,'','#'+publicAlias.encode(chain+'/2'));
  sync();
})();
