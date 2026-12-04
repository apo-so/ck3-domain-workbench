(() => {
  'use strict';
  const prevRender = window.renderGeneralBuilding;
  if (typeof prevRender !== 'function') return;

  // 当前收益小计中不保留 0 值条目：清空供货后，三项折扣不再以 0% 留在“当前收益”。
  const prevScenarioResults = window.scenarioResults;
  if (typeof prevScenarioResults === 'function') {
    window.scenarioResults = function () {
      const html = prevScenarioResults.apply(this, arguments);
      return String(html).replace(/<a class="total"[^>]*>[\s\S]*?<\/a>/g,
        chip => /<b>0(?:%|／月)?<\/b>/.test(chip) ? '' : chip);
    };
  }

  const SKIP = new Set(['grindstone_maker_1', 'oath_faithful_building_01', 'charcoal_production_1', 'entrepot_aromatic_market_1']);
  const GOV_ROLE = '伯爵领持有者政体';
  const TRIBAL_IDS = ['county-government:tribal_government', 'county-government:wanua_government'];
  const TRIBAL_SET = new Set(TRIBAL_IDS);
  const GATE_FIX = {
    firewood_collection_1: 3, firewood_collection_2: 3,
    straw_weavery_1: 3, straw_weavery_2: 3,
    amber_oil_maker_1: 3, amber_oil_maker_2: 3,
    trackers_lodge_1: 3, trackers_lodge_2: 3,
    harness_forge_1: 3, harness_forge_2: 3,
    sacred_elephant_compound_1: 3, sacred_elephant_compound_2: 3,
    military_elephant_compound_1: 3, military_elephant_compound_2: 3
  };

  function patchGate(d) {
    const n = GATE_FIX[d.id];
    if (!Number.isInteger(n)) return;
    const gates = d.gates || (d.gates = []);
    const g = gates.find(x => x.phase === '所需区划等级');
    const text = '所处区划至少达到 ' + n + ' 级';
    if (g) g.text = text;
    else gates.unshift({ phase: '所需区划等级', text, scope: '当前地块；括注切换检查对象', complete: true, line: null });
  }

  function selectedGov() {
    for (const id of picked) if (String(id).startsWith('county-government:')) return id;
    return '';
  }

  function taxInfo(d) {
    const out = new Map();
    for (const rule of d.extra || []) {
      if (rule.kind !== '条件' || !Array.isArray(rule.tests) || rule.tests.length !== 1) continue;
      const test = rule.tests[0];
      if (test.requireCategory !== GOV_ROLE || !Array.isArray(test.ids)) continue;
      if (!TRIBAL_IDS.every(id => test.ids.includes(id))) continue;
      const tier = test.exclude ? 'other' : 'tribal';
      for (const effect of rule.effects || []) {
        const k = effect[0], v = effect[1], scope = effect[2] || '此处地产';
        if (!/tax/.test(String(k)) || typeof v !== 'number' || !Number.isFinite(v)) continue;
        if (!out.has(k)) out.set(k, { key: k, label: (E[k] && E[k][0]) || k, scope, other: null, tribal: null });
        out.get(k)[tier] = v;
      }
    }
    return [...out.values()].filter(t => typeof t.other === 'number' || typeof t.tribal === 'number');
  }

  function isTaxRule(r) {
    if (r.kind !== '条件' || !Array.isArray(r.tests)) return false;
    return r.tests.some(t => t.requireCategory === GOV_ROLE && TRIBAL_IDS.every(id => (t.ids || []).includes(id))) &&
      (r.effects || []).some(e => /tax/.test(String(e[0])));
  }

  function activeOriginals(d) {
    return (d.extra || []).filter(r => {
      try { return usableRule(r) && matches(r); } catch (e) { return false; }
    });
  }

  function scenarioRule(r) {
    try { return cR15ScenarioSupply(r, picked); } catch (e) { return r; }
  }

  function capOf(rule) {
    const n = Number(rule.times);
    return Number.isInteger(n) && n > 0 ? n : 1;
  }

  function qtyOf(rule) {
    const q = Number(quantityOf(rule));
    return Number.isFinite(q) ? Math.max(0, Math.min(capOf(rule), q)) : capOf(rule);
  }

  function valueText(k, v) {
    try { return fmt(k, v); } catch (e) { return String(v); }
  }

  function effectLine(k, v, scope) {
    const label = (E[k] && E[k][0]) || k;
    return '<span class="gx-fx"><span class="gx-scope">' + esc(scope || '作用对象待核') + '</span> · ' +
      link('effects/' + k, esc(label) + ' ↗') + ' <b>' + esc(valueText(k, v)) + '</b></span>';
  }

  function taxBlock(taxes) {
    if (!taxes.length) return '';
    const gov = selectedGov();
    const tier = gov ? (TRIBAL_SET.has(gov) ? 'tribal' : 'other') : '';
    const opts = choicesIn(GOV_ROLE).map(([id, meta]) => option(id, meta.name, id === gov)).join('');
    const rows = taxes.map(t => {
      const other = typeof t.other === 'number' ? valueText(t.key, t.other) : '原版未列此档';
      const tribal = typeof t.tribal === 'number' ? valueText(t.key, t.tribal) : '原版未列此档';
      const current = tier === 'tribal' ? t.tribal : tier === 'other' ? t.other : null;
      return '<div class="gx-taxitem" data-gx-tax="' + esc(t.key) + '">' +
        '<div class="gx-taxhead"><span>' + link('effects/' + t.key, esc(t.label) + ' ↗') + '</span><small>' + esc(t.scope) + ' · 每月</small></div>' +
        '<div class="gx-rates">' +
          '<div class="gx-rate' + (tier === 'other' ? ' is-chosen' : '') + '" data-gx-tier="other"><span>其他政体</span><b>' + esc(other) + '</b></div>' +
          '<div class="gx-rate' + (tier === 'tribal' ? ' is-chosen' : '') + '" data-gx-tier="tribal"><span>部落制、村社制</span><b>' + esc(tribal) + '</b></div>' +
        '</div>' +
        (typeof current === 'number' ? '<p class="gx-picked">当前政体：<b>' + esc(valueText(t.key, current)) + '</b> · 只取这一档</p>' : '') +
      '</div>';
    }).join('');
    return '<div class="gx-block gx-tax" data-gx-taxblock>' +
      '<h3>县政体税额<span>此处地产 · 每月 · 不供货也能得</span></h3>' +
      '<label class="gx-govlabel">伯爵领持有者政体<select id="gx1-gov" data-gx1-gov>' +
        option('', '未选政体（两档并列）', !gov) + opts +
      '</select></label>' + rows +
      '<p class="gx-note">' + (gov ? '已选政体，税额随政体二选一；' : '未选政体，两档并列；') + '两档不相加。清空供货不会移除这里的税额。</p>' +
    '</div>';
  }

  function baseBlock(d) {
    if (!d.base || !d.base.length) return '';
    return '<div class="gx-block gx-base"><h3>不供货也能得 · 基础效果<span>本级固定</span></h3><div class="gx-fxlist">' +
      d.base.map(e => effectLine(e[0], e[1], e[2])).join('') + '</div>' +
      '<p class="gx-note">基础效果与当前供货的同名项分别列出，不合并；供货部分见右侧。</p></div>';
  }

  function currentBlock() {
    return '<div class="gx-block gx-current"><h3>当前条件结果<span>与条件页同一计算</span></h3>' +
      scenarioResults(true) +
      '<p class="gx-note">本结果直接复用条件页的规则匹配与份数；未命中分支不计入当前用货和收益。</p></div>';
  }

  function activeSupplyBlock(activeOrig) {
    const supplies = activeOrig.filter(r => r.kind === '供货');
    if (!supplies.length) return '';
    const items = supplies.map((orig, index) => {
      const rule = scenarioRule(orig);
      const cap = capOf(rule);
      const qty = qtyOf(rule);
      const key = ruleKey(rule);
      const explicit = fills.has(key);
      const status = qty === cap ? (explicit ? '当前满配' : '默认满配') : '当前投入';
      const options = Array.from({ length: cap + 1 }, (_, i) => option(String(i), i + ' 份', i === qty)).join('');
      const quick = Array.from(new Set([0, 1, cap])).filter(n => n <= cap)
        .map(n => '<button type="button" class="gx-quickbtn" data-gx1-portion="' + n + '" aria-pressed="' + (n === qty) + '">' + (n * rule.need) + ' 单位</button>').join('');
      const per = rule.effects.map(e => effectLine(e[0], e[1], e[2])).join('');
      const now = qty > 0
        ? rule.effects.map(e => effectLine(e[0], e[1] * qty, e[2])).join('')
        : '<span class="gx-fx gx-none">供货收益已移除；当前税额与基础效果保留。</span>';
      const ref = qty < cap
        ? '<p class="gx-cap">本级满配用量 · ' + (cap * rule.need) + ' 单位（' + cap + ' 份）</p>'
        : '';
      return '<div class="gx-need" data-gx1-need="' + esc(key) + '">' +
        '<div class="gx-needhead"><h4>' + esc(rule.good) + '</h4><span>每份 ' + rule.need + ' 单位</span></div>' +
        '<p class="gx-source">来源：' + esc(rule.good) + ' · ' + esc(rule.cond || '通用') + '</p>' +
        '<p class="gx-assume">' + esc(status) + ' · ' + esc(rule.good) + ' ' + (qty * rule.need) + ' 单位（' + qty + ' 份）</p>' +
        '<div class="gx-fxlist"><span class="gx-fxlabel">每份：</span>' + per + '</div>' +
        '<p class="gx-cap">' + (cap > 1 ? ('本级最多 ' + cap + ' 份 · ' + (cap * rule.need) + ' 单位') : ('本级未明示叠加上限 · 按 1 份试算 · ' + rule.need + ' 单位')) + '</p>' +
        ref +
        '<div class="gx-controls">' +
          '<button type="button" data-gx1-step="-1" aria-label="减少一份' + esc(rule.good) + '"' + (qty === 0 ? ' disabled' : '') + '>−</button>' +
          '<label>投入份数<select id="gx1-fill-' + index + '" data-gx1-fill="' + esc(key) + '">' + options + '</select></label>' +
          '<button type="button" data-gx1-step="1" aria-label="增加一份' + esc(rule.good) + '"' + (qty === cap ? ' disabled' : '') + '>＋</button>' +
        '</div>' +
        '<div class="gx-quick" role="group" aria-label="' + esc(rule.good) + '快捷用量">' + quick + '</div>' +
        '<div class="gx-now"><span>' + esc(status) + ' · ' + esc(rule.good) + ' ' + (qty * rule.need) + ' 单位（' + qty + ' 份）</span>' + now + '</div>' +
      '</div>';
    }).join('');
    return '<div class="gx-block gx-supply" data-gx1-supplyblock>' +
      '<h3>当前供货<span>只列命中当前条件的商品</span></h3>' + items + '</div>';
  }

  function sourceBlock(activeOrig) {
    if (!activeOrig.length) return '';
    const rows = activeOrig.map(orig => {
      const rule = scenarioRule(orig);
      const what = rule.kind === '供货'
        ? '供货：' + esc(rule.good) + ' 每份 ' + rule.need + ' 单位'
        : rule.effects.map(e => ((E[e[0]] && E[e[0]][0]) || e[0]) + ' ' + valueText(e[0], e[1])).join('、');
      return '<div class="gx-inactive-rule"><b>' + esc(rule.cond || '通用') + '</b><p>' + what + '</p></div>';
    }).join('');
    return '<details class="gx-sources"><summary>当前生效规则来源（' + activeOrig.length + '）</summary>' + rows + '</details>';
  }

  function inactiveBlock(inactive) {
    if (!inactive.length) return '';
    const rows = inactive.map(r => {
      const what = r.kind === '供货'
        ? '供货：' + esc(r.good || '商品待核') + ' 每份 ' + (r.need ?? '—') + ' 单位'
        : r.effects.map(e => ((E[e[0]] && E[e[0]][0]) || e[0]) + ' ' + valueText(e[0], e[1])).join('、');
      const fx = (r.effects || []).map(e => effectLine(e[0], e[1], e[2])).join('');
      return '<div class="gx-inactive-rule"><b>' + esc(r.cond || '通用') + '</b><p>' + what + '</p>' +
        (r.kind === '供货' ? '<div class="gx-fxlist">' + fx + '</div>' : '') + '</div>';
    }).join('');
    return '<details class="gx-inactive" data-gx1-inactive><summary>其他未命中分支（' + inactive.length + '，不计入当前用货／收益）</summary>' + rows + '</details>';
  }

  function summaryCard(d) {
    const taxes = taxInfo(d);
    const active = activeOriginals(d);
    const inactive = (d.extra || []).filter(r => !active.includes(r) && !isTaxRule(r));
    if (!taxes.length && !active.length && !inactive.length && !(d.base && d.base.length)) return '';
    const gate = GATE_FIX[d.id] ? ('所处区划至少达到 ' + GATE_FIX[d.id] + ' 级') :
      ((d.gates || []).find(g => g.phase === '所需区划等级')?.text || '无额外区划等级要求');
    const host = D.districts[generalRequest.district];
    const left = baseBlock(d) + taxBlock(taxes) + currentBlock();
    const right = activeSupplyBlock(active) + sourceBlock(active) + inactiveBlock(inactive);
    const cols = '<div class="gx-col">' + left + '</div>' + (right ? '<div class="gx-col">' + right + '</div>' : '');
    return '<section class="card gx-summary gx-rev1" data-gx-summary>' +
      '<div class="gx-title"><h2>本级条件收益摘要</h2><span>默认概览 · 与条件页同源</span></div>' +
      '<p class="gx-context">宿主：<b>' + esc(host ? host.name : generalRequest.district) + '</b> · 本级门槛：<b>' + esc(gate) + '</b></p>' +
      '<div class="gx-grid' + (right ? '' : ' gx-single') + '">' + cols + '</div>' +
      '<p class="gx-foot">当前用货与当前收益只取命中当前条件的分支；未命中分支单独折叠，不计入。清空供货不移除税额和基础效果。</p>' +
    '</section>';
  }

  function newBaseText(d) {
    const active = activeOriginals(d);
    const supplies = active.filter(r => r.kind === '供货');
    const taxes = taxInfo(d);
    const parts = [];
    if (taxes.length) {
      parts.push('不供货时按政体得：' + taxes.map(t => {
        const other = typeof t.other === 'number' ? valueText(t.key, t.other) : '—';
        const tribal = typeof t.tribal === 'number' ? valueText(t.key, t.tribal) : '—';
        return esc(t.label) + ' ' + esc(other) + '（其他政体）或 ' + esc(tribal) + '（部落制、村社制）';
      }).join('；'));
    }
    if (supplies.length) {
      parts.push('当前供货：' + supplies.map(r => {
        const q = qtyOf(scenarioRule(r));
        return esc(r.good) + ' ' + q + ' 份 · ' + (q * r.need) + ' 单位';
      }).join('、'));
    }
    return parts.length ? parts.join('。') + '。' : '本级无独立基础加成；当前条件收益见上方摘要。';
  }

  function replaceBasic(html, d) {
    if (d.base && d.base.length) return html;
    const text = '<p>' + newBaseText(d) + '</p>';
    if (!(d.baseDetails && d.baseDetails.length)) {
      const whole = /<section class="card "><h2>基础效果<\/h2>[\s\S]*?<\/section>/;
      if (whole.test(html)) return html.replace(whole, '<section class="card "><h2>基础效果</h2>' + text + '</section>');
    }
    if (/<h2>基础效果<\/h2><p>[\s\S]*?<\/p>/.test(html)) return html.replace(/(<h2>基础效果<\/h2>)<p>[\s\S]*?<\/p>/, '$1' + text);
    if (/<h2>基础效果<\/h2>/.test(html)) return html.replace('<h2>基础效果</h2>', '<h2>基础效果</h2>' + text);
    return html;
  }

  function replaceSummary(html, summary) {
    const re = /<section class="card gx-summary" data-gx-summary>[\s\S]*?<\/section>/;
    if (!summary) return html.replace(re, '');
    if (re.test(html)) return html.replace(re, summary);
    if (/<details class="card buildGates"/.test(html)) return html.replace(/(<details class="card buildGates")/, summary + '$1');
    if (html.includes('<div class="deskgrid">')) return html.replace('<div class="deskgrid">', summary + '<div class="deskgrid">');
    return html;
  }

  function fixGateText(html, d) {
    if (!GATE_FIX[d.id]) return html;
    return html.replace(/至少达到\s*2\s*级/g, '至少达到 3 级')
      .replace(/至少\s*2\s*级/g, '至少 3 级')
      .replace(/（Build 27064095；旧版页面标注 2 级）/g, '');
  }

  function repaint(focus) {
    const y = window.scrollY || 0;
    paint();
    requestAnimationFrame(() => {
      window.scrollTo(0, y);
      if (focus?.id) document.getElementById(focus.id)?.focus({ preventScroll: true });
      if (focus?.key != null) {
        for (const el of document.querySelectorAll('[data-gx1-fill]')) {
          if (el.dataset.gx1Fill === focus.key) { el.focus({ preventScroll: true }); break; }
        }
      }
    });
  }

  document.addEventListener('change', event => {
    const el = event.target;
    if (!el || typeof view === 'undefined' || view !== 'general' || !generalRequest) return;
    if (el.id === 'gx1-gov') {
      for (const id of [...picked]) if (String(id).startsWith('county-government:')) picked.delete(id);
      if (el.value) picked.add(el.value);
      repaint({ id: 'gx1-gov' });
      return;
    }
    if (el.matches && el.matches('[data-gx1-fill]')) {
      const key = el.getAttribute('data-gx1-fill');
      const d = currentLevel();
      const rule = (d.extra || []).map(scenarioRule).find(x => x.kind === '供货' && ruleKey(x) === key);
      if (!rule) return;
      const qty = Math.max(0, Math.min(capOf(rule), Number(el.value) || 0));
      fills.set(key, qty);
      repaint({ key });
    }
  });

  document.addEventListener('click', event => {
    const target = event.target;
    if (!target || typeof view === 'undefined' || view !== 'general' || !generalRequest) return;
    const step = target.closest('[data-gx1-step]');
    if (step) {
      const select = step.parentElement.querySelector('select[data-gx1-fill]');
      if (!select) return;
      const next = Math.max(0, Math.min(select.options.length - 1, select.selectedIndex + Number(step.dataset.gx1Step)));
      select.selectedIndex = next;
      select.dispatchEvent(new Event('change', { bubbles: true }));
      return;
    }
    const portion = target.closest('[data-gx1-portion]');
    if (portion) {
      const select = portion.closest('[data-gx1-need]')?.querySelector('select[data-gx1-fill]');
      if (!select) return;
      select.value = String(Number(portion.dataset.gx1Portion));
      select.dispatchEvent(new Event('change', { bubbles: true }));
    }
  });

  window.renderGeneralBuilding = function (r) {
    const d = getGeneralLevel(r);
    if (d) patchGate(d);
    let html = prevRender(r);
    if (!d || !r) return html;
    if (r.section === 'rules') return fixGateText(html, d);
    if (SKIP.has(r.chain)) return html;
    html = replaceSummary(html, summaryCard(d));
    html = replaceBasic(html, d);
    return fixGateText(html, d);
  };

  // 上一候选在首屏渲染后才安装本补丁，重画一次让概览立即使用修订逻辑。
  if (typeof window.paint === 'function') window.paint();
})();
