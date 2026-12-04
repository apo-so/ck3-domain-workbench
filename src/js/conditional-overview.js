(() => {
  'use strict';
  const NEW_GATES = /* @json spaced versions/27064095/district-gates.json */ null;
  const NEW_GATE_CHAINS = new Set(['amber_oil_maker_1','artillery_works_1','bowyers_workshop_1','comfit_maker_1','communal_bread_ovens_1','cooper_workshop_1','dyehouse_1','firewood_collection_1','fish_saltery_1','fodder_stores_1','forestry_resource_building_1','grain_stores_1','harness_forge_1','hemp_thatching_1','horse_studfarm_1','ivory_carvers_1','ivory_labor_elephants_1','luxury_ceramics_workshops_1','military_elephant_compound_1','mine_tier_1','pan_smith_1','quilting_workshop_1','sacred_elephant_compound_1','salt_resource_building_1','sorghum_stalk_builder_1','stone_masons_1','stone_statue_workshop_1','straw_weavery_1','tea_resource_building_1','trackers_lodge_1','tunnelers_guild_1','warhorse_training_1']);
  const SKIP = new Set(['grindstone_maker_1', 'oath_faithful_building_01']);
  const GOV_ROLE = '伯爵领持有者政体';
  const TRIBAL_IDS = ['county-government:tribal_government', 'county-government:wanua_government'];
  const TRIBAL_SET = new Set(TRIBAL_IDS);
  const ROMAN = n => (typeof romanAny === 'function' ? romanAny(n) : String(n));

  const originalRender = window.renderGeneralBuilding;
  if (typeof originalRender !== 'function') return;

  // 旧的简版政体预览由本脚本的税额卡取代，避免同页两套税额。
  const originalGovPreview=window.govBranchPreview41;
  window.govBranchPreview41=d=>generalRequest?.chain==='charcoal_production_1'?originalGovPreview(d):'';

  function isGeneralPage() {
    return typeof view !== 'undefined' && view === 'general' && !!generalRequest && !!currentLevel();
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

  function supplyInfo(d) {
    return (d.extra || []).filter(rule =>
      rule.kind === '供货' && rule.good && typeof rule.need === 'number' && rule.need > 0 &&
      Array.isArray(rule.effects) && rule.effects.length &&
      rule.effects.every(e => typeof e[1] === 'number' && Number.isFinite(e[1]))
    );
  }

  function capOf(rule) {
    const n = Number(rule.times);
    return Number.isInteger(n) && n > 0 ? n : 1;
  }

  function qtyOf(rule) {
    const q = Number(quantityOf(rule));
    return Number.isFinite(q) ? Math.max(0, Math.min(capOf(rule), q)) : capOf(rule);
  }

  function gateText(d, chain) {
    const gate = (d.gates || []).find(g => g.phase === '所需区划等级');
    const n = NEW_GATES[d.id];
    if (NEW_GATE_CHAINS.has(chain) && Number.isInteger(n) && n > 0) {
      const newText = '所处区划至少达到 ' + n + ' 级';
      const old = gate && /至少达到\s*(\d+)\s*级/.exec(gate.text || '');
      if (old && Number(old[1]) !== n) return newText + '（Build 27064095；旧版页面标注 ' + old[1] + ' 级）';
      return newText;
    }
    if (gate && gate.text) return gate.text;
    return Number.isInteger(n) && n > 0 ? '所处区划至少达到 ' + n + ' 级' : '';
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
      '<label class="gx-govlabel">伯爵领持有者政体<select id="gx-gov">' +
        option('', '未选政体（两档并列）', !gov) + opts +
      '</select></label>' +
      rows +
      '<p class="gx-note">' + (gov ? '已选政体，税额随政体二选一；' : '未选政体，两档并列；') + '两档不相加。清空供货不会移除这里的税额。</p>' +
    '</div>';
  }

  function supplyBlock(supplies) {
    if (!supplies.length) return '';
    const items = supplies.map((rule, index) => {
      const cap = capOf(rule);
      const qty = qtyOf(rule);
      const full = qty === cap;
      const key = ruleKey(rule);
      const options = Array.from({ length: cap + 1 }, (_, i) => option(String(i), i + ' 份', i === qty)).join('');
      const quick = Array.from(new Set([0, 1, cap])).filter(n => n <= cap)
        .map(n => '<button type="button" class="gx-quickbtn" data-gx-portion="' + n + '" aria-pressed="' + (n === qty) + '">' + (n * rule.need) + ' 单位</button>').join('');
      const per = rule.effects.map(e => effectLine(e[0], e[1], e[2])).join('');
      const now = qty > 0
        ? rule.effects.map(e => effectLine(e[0], e[1] * qty, e[2])).join('')
        : '<span class="gx-fx gx-none">供货收益已移除；不供货时只保留上面的税额与基础效果。</span>';
      const condition = (rule.tests || []).length && rule.cond && rule.cond !== '通用'
        ? '<p class="gx-cond">触发条件：' + esc(rule.cond) + '</p>' : '';
      return '<div class="gx-need" data-gx-need="' + esc(key) + '">' +
        '<div class="gx-needhead"><h4>' + esc(rule.good) + '</h4><span>每份 ' + rule.need + ' 单位</span></div>' +
        '<p class="gx-assume">默认满配 · ' + esc(rule.good) + ' ' + (cap * rule.need) + ' 单位（' + cap + ' 份）</p>' +
        condition +
        '<div class="gx-fxlist"><span class="gx-fxlabel">每份：</span>' + per + '</div>' +
        '<p class="gx-cap">' + (cap > 1 ? ('本级最多 ' + cap + ' 份 · ' + (cap * rule.need) + ' 单位') : ('本级未明示叠加上限 · 按 1 份试算 · ' + rule.need + ' 单位')) + '</p>' +
        '<div class="gx-controls">' +
          '<label>投入份数<select data-gx-fill="' + esc(key) + '" data-gx-index="' + index + '">' + options + '</select></label>' +
          '<button type="button" data-gx-step="-1" aria-label="减少一份' + esc(rule.good) + '"' + (qty === 0 ? ' disabled' : '') + '>−</button>' +
          '<button type="button" data-gx-step="1" aria-label="增加一份' + esc(rule.good) + '"' + (qty === cap ? ' disabled' : '') + '>＋</button>' +
        '</div>' +
        '<div class="gx-quick" role="group" aria-label="' + esc(rule.good) + '快捷用量">' + quick + '</div>' +
        '<div class="gx-now"><span>' + (full ? '默认满配' : '当前投入') + ' · ' + esc(rule.good) + ' ' + (qty * rule.need) + ' 单位（' + qty + ' 份）</span>' + now + '</div>' +
      '</div>';
    }).join('');
    return '<div class="gx-block gx-supply" data-gx-supplyblock>' +
      '<h3>供货才能额外得<span>每份用量与受益者</span></h3>' + items +
    '</div>';
  }

  function baseBlock(d) {
    if (!d.base || !d.base.length) return '';
    return '<div class="gx-block gx-base"><h3>不供货也能得 · 基础效果<span>本级固定</span></h3><div class="gx-fxlist">' +
      d.base.map(e => effectLine(e[0], e[1], e[2])).join('') + '</div></div>';
  }

  function summaryCard(r, d) {
    const taxes = taxInfo(d);
    const supplies = supplyInfo(d);
    if (!taxes.length && !supplies.length) return '';
    const host = D.districts[r.district];
    const gate = gateText(d, r.chain);
    const colArr = [];
    if (taxes.length || (d.base && d.base.length)) colArr.push('<div class="gx-col">' + baseBlock(d) + taxBlock(taxes) + '</div>');
    if (supplies.length) colArr.push('<div class="gx-col">' + supplyBlock(supplies) + '</div>');
    const cols = colArr.join('');
    return '<section class="card gx-summary" data-gx-summary>' +
      '<div class="gx-title"><h2>本级条件收益摘要</h2><span>默认概览 · 先看结果</span></div>' +
      '<p class="gx-context">宿主：<b>' + esc(host ? host.name : r.district) + '</b> · 本级门槛：<b>' + esc(gate || '无额外区划等级要求') + '</b></p>' +
      '<div class="gx-grid' + (colArr.length === 1 ? ' gx-single' : '') + '">' + cols + '</div>' +
      '<p class="gx-foot">税额与供货分开：政体税额二选一、不相加；清空供货只移除依赖供货的收益，税额与基础效果保留。</p>' +
    '</section>';
  }

  function emptyBaseText(d) {
    const taxes = taxInfo(d);
    const supplies = supplyInfo(d);
    const parts = [];
    if (taxes.length) {
      parts.push('不供货时按政体得：' + taxes.map(t => {
        const other = typeof t.other === 'number' ? valueText(t.key, t.other) : '—';
        const tribal = typeof t.tribal === 'number' ? valueText(t.key, t.tribal) : '—';
        return esc(t.label) + ' ' + esc(other) + '（其他政体）或 ' + esc(tribal) + '（部落制、村社制）';
      }).join('；'));
    }
    if (supplies.length) {
      parts.push('供货后另有：' + supplies.map(s =>
        esc(s.good) + ' 每份 ' + s.need + ' 单位 → ' +
        s.effects.map(e => ((E[e[0]] && E[e[0]][0]) || e[0]) + ' ' + valueText(e[0], e[1])).join('、')
      ).join('；'));
    }
    return parts.length ? parts.join('。') + '。' : '本级无独立基础加成；条件收益见「条件与供货」。';
  }

  function enhance(html, r) {
    if (!html || typeof html !== 'string') return html;
    const d = getGeneralLevel(r);
    if (!d) return html;
    if (SKIP.has(r.chain)) return html;
    let out = html;

    const gate = gateText(d, r.chain);
    if (gate) {
      const stat = '<span>本级门槛 <b>所需区划等级：' + esc(gate) + '</b></span>';
      out = out.replace(/(<span>宿主 <b>[^<]*<\/b><\/span>)/, '$1' + stat);
    }

    // 专用页面已处理税额、供货输入和试算，保留上面插入的宿主门槛。
    if (r.chain === 'charcoal_production_1' || r.chain === 'entrepot_aromatic_market_1') return out;
    const summary = summaryCard(r, d);
    if (summary) {
      if (/<details class="card buildGates"/.test(out)) {
        out = out.replace(/(<details class="card buildGates")/, summary + '$1');
      } else if (out.includes('<div class="deskgrid">')) {
        out = out.replace('<div class="deskgrid">', summary + '<div class="deskgrid">');
      }
    }

    if (out.includes('本级没有独立基础修正。')) {
      out = out.replace(/本级没有独立基础修正。/g, emptyBaseText(d));
    } else if (out.includes('本级未列无条件基础效果')) {
      out = out.replace(/本级未列无条件基础效果/g, emptyBaseText(d));
    }
    return out;
  }

  window.renderGeneralBuilding = function (r) {
    const html = originalRender(r);
    if (!r || r.section === 'rules') return html;
    return enhance(html, r);
  };

  function repaint(focus) {
    const y = window.scrollY || 0;
    paint();
    requestAnimationFrame(() => {
      window.scrollTo(0, y);
      if (!focus) return;
      if (focus.id) {
        const el = document.getElementById(focus.id);
        if (el) { el.focus({ preventScroll: true }); return; }
      }
      if (focus.key != null) {
        for (const el of document.querySelectorAll('[data-gx-fill]')) {
          if (el.dataset.gxFill === focus.key) { el.focus({ preventScroll: true }); break; }
        }
      }
    });
  }

  document.addEventListener('change', event => {
    const el = event.target;
    if (!el || !isGeneralPage()) return;
    if (el.id === 'gx-gov') {
      for (const id of [...picked]) if (String(id).startsWith('county-government:')) picked.delete(id);
      if (el.value) picked.add(el.value);
      repaint({ id: 'gx-gov' });
      return;
    }
    if (el.matches && el.matches('[data-gx-fill]')) {
      const key = el.getAttribute('data-gx-fill');
      const rule = (currentLevel().extra || []).find(x => x.kind === '供货' && ruleKey(x) === key);
      if (!rule) return;
      const cap = capOf(rule);
      const qty = Math.max(0, Math.min(cap, Number(el.value) || 0));
      fills.set(key, qty);
      repaint({ key });
    }
  });

  document.addEventListener('click', event => {
    const target = event.target;
    if (!target || !isGeneralPage()) return;
    const step = target.closest('[data-gx-step]');
    if (step) {
      const select = step.parentElement.querySelector('select[data-gx-fill]');
      if (!select) return;
      const cap = select.options.length - 1;
      const next = Math.max(0, Math.min(cap, select.selectedIndex + Number(step.dataset.gxStep)));
      select.selectedIndex = next;
      select.dispatchEvent(new Event('change', { bubbles: true }));
      return;
    }
    const portion = target.closest('[data-gx-portion]');
    if (portion) {
      const select = portion.closest('[data-gx-need]')?.querySelector('select[data-gx-fill]');
      if (!select) return;
      const value = Number(portion.dataset.gxPortion);
      select.value = String(value);
      select.dispatchEvent(new Event('change', { bubbles: true }));
    }
  });

  // 城堡/内堡/法庭等非通用建筑页仍走原渲染，补一条“默认满配”说明。
  function markCastleDefaults() {
    if (typeof view === 'undefined' || view === 'general') return;
    for (const used of document.querySelectorAll('.used')) {
      const parent = used.parentElement;
      if (!parent || parent.querySelector('.gx-default-note')) continue;
      const note = document.createElement('p');
      note.className = 'gx-default-note';
      note.textContent = '默认满配（首次进入按原版满配试算；可在条件与供货中调整）';
      parent.insertBefore(note, used);
    }
  }

  const originalPaint = window.paint;
  if (typeof originalPaint === 'function') {
    window.paint = function () {
      const result = originalPaint.apply(this, arguments);
      markCastleDefaults();
      return result;
    };
  }

  const originalBuildingSheet = window.buildingSheet;
  if (typeof originalBuildingSheet === 'function') {
    window.buildingSheet = function () {
      const html = originalBuildingSheet.apply(this, arguments);
      if (typeof view === 'undefined' || view === 'general') return html;
      if (html.includes('gx-default-note') || !html.includes('<div class="used">')) return html;
      return html.replace(/<div class="used">/g,
        '<p class="gx-default-note">默认满配（首次进入按原版满配试算；可在条件与供货中调整）</p><div class="used">');
    };
  }

  // 主脚本先于本层渲染了首屏；这里用已包装的 paint 重画一次。
  window.paint();
})();
