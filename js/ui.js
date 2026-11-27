/* Pre-Trade Lens — ui.js
   State + rendering. Every financial result comes from PTLCalc (js/calc.js);
   this file parses input, holds application state and renders it. It never
   computes a portfolio result of its own, and it never substitutes its own
   formula for what the calculation layer returned.

   Independent states (changing one leaves the others alone):
     trade        stock selection + raw amount text
     claims       post text + the completed check for that exact text
     rules        applied values vs. an open editor draft
     irm          candidate choice vs. adopted basis + confirmation status
     record       the frozen saved decision summary
     presentation view, portfolio expansion, tab, perspective

   Regions are rendered separately so an unrelated change cannot rebuild markup
   the user is looking at: the focused input keeps its value and caret (the
   binder skips value writes on document.activeElement), open <details> that
   live in static markup keep their state, and the reading position never jumps.

   Binding attributes (the hardcoded markup stays as fallback content):
     data-v      textContent            data-w     style.width
     data-left   style.left             data-aria  aria-label
     data-cls    className              data-pill  {cls,text} + data-pill-base
     data-href   href                   data-value input .value
     data-max    max attribute
     data-ref    "attrName|key" -> sets attrName from the resolved key
     data-list   repeats the container's <template> children per array item;
                 item._tpl picks a named template, item._cls adds classes,
                 children marked data-keep stay where they are and any other
                 child is fallback markup that is dropped once data renders.
   Keys are flat dotted strings. Inside a list item a key resolves against the
   item first and the global value map second. Unresolved keys are warned about
   in the console and leave the fallback text in place.
*/
(function () {
  'use strict';

  const body = document.body;
  const C = window.PTLCalc;
  const I18N = window.PTLI18N;

  /* ===== Formatting (display strings only — no financial results) ===== */

  const nf0 = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
  const MINUS = '\u2212';
  const money0 = v => '$' + nf0.format(Math.round(v || 0));
  const moneyRaw = v => '$' + (Number.isInteger(v) ? nf0.format(v) : v.toFixed(2));
  const numRaw = v => (v === null || v === undefined ? '\u2014' : String(v));
  const dp = (v, n) => (v || 0).toFixed(n);
  const pct1 = v => dp(v, 1) + '%';
  const pct2 = v => dp(v, 2) + '%';
  // trimmed percentage: 0 -> "0%", 11.640968 -> "11.64%"
  const pctT = v => String(+dp(v, 2)) + '%';
  const pts1 = v => (v > 0 ? '+' : v < 0 ? MINUS : '') + dp(Math.abs(v), 1) + ' pts';
  const pts2 = v => (v > 0 ? '+' : '') + dp(v, 2) + ' pts';
  // bar widths: `dpn` decimals, trailing zeros dropped ("71%", "88.1%")
  const wOf = (v, dpn) => String(+dp(v, dpn)) + '%';
  const onScale = (pctValue, scaleMax, dpn) => wOf(scaleMax > 0 ? pctValue / scaleMax * 100 : 0, dpn);
  const loss = v => MINUS + money0(v);
  const plural = (n, one, many) => n + ' ' + (n === 1 ? one : many || one + 's');
  const quote = s => '\u201c' + s + '\u201d';
  const lowerFirst = s => (s ? s.charAt(0).toLowerCase() + s.slice(1) : s);
  // shares exactly as the calculation layer returned them — never forced to an integer
  const sharesFmt = v => (v === null || v === undefined ? '\u2014'
    : Number.isInteger(v) ? String(v) : String(+Number(v).toFixed(4)));

  /* ===== Generic binder ===== */

  const SCALAR = '[data-v],[data-w],[data-left],[data-aria],[data-cls],[data-pill],[data-href],[data-value],[data-max],[data-ref]';
  const missing = new Set();

  const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

  // Keys are dotted strings. The global map stores them flat; a list item may
  // store them flat or nested, so try the literal key first, then walk.
  function resolve(obj, path) {
    if (obj == null) return undefined;
    if (has(obj, path)) return obj[path];
    let cur = obj;
    for (const part of path.split('.')) {
      if (cur == null || typeof cur !== 'object' || !has(cur, part)) return undefined;
      cur = cur[part];
    }
    return cur;
  }
  function look(ctx, V, path) {
    const a = resolve(ctx, path);
    if (a !== undefined) return a;
    return resolve(V, path);
  }
  function miss(path) {
    if (missing.has(path)) return;
    missing.add(path);
    console.warn('[PTL] no value for "' + path + '" \u2014 fallback markup kept.');
  }

  function applyEl(el, V, ctx) {
    let p, v;
    const get = name => { const key = el.getAttribute(name); if (!key) return null; v = look(ctx, V, key); if (v === undefined) miss(key); return v === undefined ? null : v; };

    if (el.hasAttribute('data-cls')) { p = get('data-cls'); if (typeof p === 'string') el.className = p; }
    if (el.hasAttribute('data-pill')) {
      p = get('data-pill');
      if (p && typeof p === 'object') {
        el.className = (el.getAttribute('data-pill-base') || 'pill') + ' ' + p.cls;
        el.textContent = p.text;
      }
    }
    if (el.hasAttribute('data-v')) { p = get('data-v'); if (p !== null) el.textContent = String(p); }
    if (el.hasAttribute('data-w')) { p = get('data-w'); if (typeof p === 'string') el.style.width = p; }
    if (el.hasAttribute('data-left')) { p = get('data-left'); if (typeof p === 'string') el.style.left = p; }
    if (el.hasAttribute('data-aria')) { p = get('data-aria'); if (typeof p === 'string') el.setAttribute('aria-label', p); }
    if (el.hasAttribute('data-href')) { p = get('data-href'); if (typeof p === 'string') el.setAttribute('href', p); }
    if (el.hasAttribute('data-max')) { p = get('data-max'); if (p !== null) el.setAttribute('max', String(p)); }
    // Never write into the control the user is typing in: that is what keeps the
    // caret and the raw text alive across a live re-render.
    if (el.hasAttribute('data-value') && el !== document.activeElement) {
      p = get('data-value'); if (p !== null) el.value = String(p);
    }
    if (el.hasAttribute('data-ref')) {
      const spec = el.getAttribute('data-ref');
      const bar = spec.indexOf('|');
      if (bar > 0) {
        const attr = spec.slice(0, bar), key = spec.slice(bar + 1);
        v = look(ctx, V, key);
        if (v === undefined) miss(key); else el.setAttribute(attr, String(v));
      }
    }
  }

  function renderList(container, V, ctx) {
    const key = container.getAttribute('data-list');
    const items = look(ctx, V, key);
    if (!Array.isArray(items)) { miss(key); return; }
    const kids = Array.prototype.slice.call(container.children);
    const tpls = kids.filter(k => k.tagName === 'TEMPLATE');
    if (!tpls.length) { console.warn('[PTL] "' + key + '" has no <template>.'); return; }
    const named = {};
    let fallback = null;
    tpls.forEach(t => { if (t.dataset.tpl) named[t.dataset.tpl] = t; else fallback = t; });
    fallback = fallback || tpls[0];

    // Clones go where the first template stood and data-keep children stay in
    // their relative order. The templates themselves are kept (parked last, where
    // they render nothing) so the same list can be rendered again after its data
    // changes; every other original child is fallback markup and is dropped.
    const slots = [];
    let placed = false;
    kids.forEach(k => {
      if (k.tagName === 'TEMPLATE') { if (!placed) { placed = true; slots.push(null); } return; }
      if (k.hasAttribute('data-keep')) slots.push(k);
    });
    const clones = items.map(item => {
      const tpl = (item && item._tpl && named[item._tpl]) || fallback;
      const node = tpl.content.firstElementChild.cloneNode(true);
      if (item && item._cls) node.className = (node.className ? node.className + ' ' : '') + item._cls;
      bind(node, V, item);
      return node;
    });
    // data-keep children are shared, so they bind against the global map only
    slots.forEach(k => { if (k) bind(k, V, null); });

    while (container.firstChild) container.removeChild(container.firstChild);
    slots.forEach(slot => {
      if (slot === null) clones.forEach(c => container.appendChild(c));
      else container.appendChild(slot);
    });
    tpls.forEach(t => container.appendChild(t));
  }

  // Elements inside a descendant list are left to that list's own render pass,
  // so item-relative keys are never looked up against the global map. A node that
  // was detached by an earlier list rebuild in this same pass never reaches root,
  // and must not be bound again.
  function ownedBy(root, el) {
    for (let n = el.parentElement; n; n = n.parentElement) {
      if (n === root) return true;
      if (n.hasAttribute('data-list')) return false;
    }
    return false;
  }

  function bind(root, V, ctx) {
    if (!root || root.nodeType !== 1) return;
    applyEl(root, V, ctx);
    Array.prototype.forEach.call(root.querySelectorAll(SCALAR), el => { if (ownedBy(root, el)) applyEl(el, V, ctx); });
    Array.prototype.forEach.call(root.querySelectorAll('[data-list]'), el => { if (ownedBy(root, el)) renderList(el, V, ctx); });
  }

  /* ===== Constants ===== */

  const IMPORT_BEAT = 180;              // ms between two account-import checks
  const IMPORT_ENTER = 900;             // ms the finished import stays on screen
  const CMP_SCALE = 10;                 // companies bars: 0-10% of the portfolio
  const TECH_SCALE = 40;                // technology bars: 0-40% of the portfolio
  const BETA_SCALE = 2.0;               // beta marker track: 0-2.0
  // A shared bar scale grows when a value or a limit marker would not fit it,
  // and stays at its approved default whenever everything already fits.
  const scaleEnd = (base, ...vals) => {
    const m = Math.max(base, ...vals);
    return m <= base ? base : Math.ceil(m / 2) * 2;
  };
  const RULE_KEYS = ['issuerPct', 'techPct', 'eqMin', 'eqMax', 'fiMin', 'fiMax'];
  const RULE_LABEL = {
    issuerPct: 'Company cap', techPct: 'Sector cap',
    eqMin: 'Equity minimum', eqMax: 'Equity maximum',
    fiMin: 'Bond minimum', fiMax: 'Bond maximum',
  };
  const NATURE = { fact: { cls: 'fact', text: 'Fact' }, mixed: { cls: 'mixed', text: 'Mixed' }, inference: { cls: 'inference', text: 'Inference' } };
  const VERDICT = { direct: { cls: 'direct', text: 'Direct support' }, partial: { cls: 'partial', text: 'Partial support' } };
  const PENDING = { id: 'formal', share: 0 };   // Iron Mountain not counted yet

  // Short document label + page suffix, both derived from the pinned document set.
  function shortDoc(doc) {
    return String((doc && doc.name) || '').replace(/^NVIDIA Q2 FY2027\s*/i, '') || 'Document';
  }
  function locParts(loc) {
    return String(loc || '').split(/\s*(?:·|\/)\s*/).filter(s => s && !/^PDF pp?\.?/i.test(s));
  }
  function evSrc(e) {
    const doc = e.document || {};
    return e.page ? `${shortDoc(doc)} · PDF p. ${e.page}` : `${shortDoc(doc)} · ${doc.date} · ${doc.period}`;
  }
  function evLinkLabel(e) {
    const clean = locParts(e.loc).join(' · ');
    if (e.page) return `${shortDoc(e.document)} · p.${e.page}`;
    return clean && clean.split(' ').length <= 2 ? `${shortDoc(e.document)} · ${clean}` : shortDoc(e.document);
  }
  // Supplied PDF page anchors are appended where the corpus carries one.
  function evUrl(e) {
    const doc = e.document || {};
    if (!doc.url) return '#';
    return e.page ? `${doc.url}#page=${e.page}` : doc.url;
  }

  /* ===== Runtime ===== */

  let DATA = null;      // case.json
  let BASE = null;      // PTLCalc.buildState(DATA) with the configured default rules
  let NIL_REC = null;   // structurally complete "nothing saved" record
  let S = null;         // application state
  let LAST = null;      // the model behind the current render
  let generation = 0;   // bumped by Reset so pending callbacks stop acting

  /* ===== Input parsing (text -> number, no financial results) ===== */

  function parseAmountText(raw) {
    const t = String(raw == null ? '' : raw).trim();
    if (!t) return { value: null, reason: 'Enter an amount to preview this purchase.' };
    if (!/^[+-]?(\d{1,3}(,\d{3})+|\d+)(\.\d*)?$/.test(t)) {
      return { value: null, reason: 'Enter a number — digits, optional thousands separators, at most two decimals.' };
    }
    if ((t.split('.')[1] || '').length > 2) {
      return { value: Number(t.replace(/,/g, '')), reason: 'Use at most two decimals.' };
    }
    const n = Number(t.replace(/,/g, ''));
    if (!isFinite(n)) return { value: null, reason: 'Enter a number.' };
    return { value: n, reason: null };
  }

  // Percentages typed by the user; blank is not zero.
  function parsePctText(raw) {
    const t = String(raw == null ? '' : raw).trim();
    if (!t) return null;
    if (!/^[+-]?(\d+(\.\d*)?|\.\d+)$/.test(t)) return null;
    const n = Number(t);
    return isFinite(n) ? n : null;
  }

  function parseRuleDraft(draft) {
    const out = {};
    for (const k of RULE_KEYS) {
      const label = RULE_LABEL[k];
      const t = String((draft || {})[k] == null ? '' : draft[k]).trim();
      if (!t) return { ok: false, reason: `${label} cannot be blank — an empty field is not zero.` };
      if (!/^[+-]?(\d+(\.\d*)?|\.\d+)$/.test(t)) return { ok: false, reason: `${label} must be a number.` };
      out[k] = Number(t);
    }
    const v = C.validateRules(out);
    if (!v.ok) {
      const friendly = String(v.reason).replace(
        new RegExp('^(' + RULE_KEYS.join('|') + ')'),
        m => RULE_LABEL[m]);
      return { ok: false, reason: friendly.charAt(0).toUpperCase() + friendly.slice(1) };
    }
    return { ok: true, rules: out };
  }

  /* ===== State ===== */

  function initialState(data) {
    const base = C.buildState(data);
    return {
      // presentation
      view: 'v00',
      // ① starts with the plan folded away; expanding it is the user's choice and
      // survives navigation until Reset. ② always shows the panel in full.
      planOpen: false,
      pfExpanded: false,
      pfTab: 'overview',
      perspective: 'pv-before',
      // account import: idle until the account row is clicked, then the checks
      // run one at a time and either complete or stop at the first disagreement
      connPhase: 'idle',
      impSteps: [],
      impFail: null,
      // trade: stock first, amount only once the user supplies one
      stockId: '',
      amountText: '',
      sliderValue: 0,
      // rules
      rules: Object.assign({}, base.rules),
      rulesOpen: false,
      rulesDraft: null,
      rulesError: '',
      rulesNote: '',
      // claims: empty editor until the user loads or pastes a post
      claimText: '',
      claimResult: null,
      claimError: '',
      claimRunning: false,
      // Iron Mountain
      irmCandidate: { id: 'formal' },
      irmCustomText: '0',
      irmAdopted: { id: 'formal', share: 0, reviewed: false },
      irmError: '',
      irmNote: '',
      // has the user touched the inclusion-basis choices at all? Only the cue reads
      // this: until they do, the sample walkthrough may suggest the revenue share,
      // and from then on their own choice is the one that gets answered with Apply.
      irmPicked: false,
      // saved record
      record: null,
      // Guidance-only flags. Nothing but the cue and the beat engine reads them,
      // and Reset clears them all, so a replay walks the same path again.
      summaryUpdated: false,
      summaryViewed: false,
      claimsGuided: false,      // ① findings have been read through to Continue
      impactGuided: false,      // ② the first impact review has been read
      irmIntroDone: false,      // ② the Business connections heading has been shown
      irmAppliedDone: false,    // ② the applied basis + stress walk is finished
      stressSeen: false,        // ② the stress card has been looked at
      outdatedSpotted: false,   // ③ the Outdated differences have been pointed out
      // portfolio: expanded ETF look-through rows
      funds: {},
    };
  }

  const sampleEn = () => (((DATA || {}).content || {}).sample || {}).text || '';
  const sampleZh = () => (((DATA || {}).content || {}).sample || {}).textZh || '';
  // The editor loads the sample in the interface language, but both pinned wordings are
  // recognised as the sample: they are one post with two fixed texts, mapped to each
  // other in case.json rather than translated at run time.
  const sampleText = () => (I18N.getLang() === 'zh' && sampleZh()) || sampleEn();
  const isSampleText = t => {
    const s = String(t == null ? '' : t).trim();
    return !!s && (s === sampleEn().trim() || (!!sampleZh() && s === sampleZh().trim()));
  };

  // The matcher is handed a corpus whose pinned sample, statement quotes and framing
  // question are the ones in the interface language. Everything else — findings,
  // evidence, gaps, the scripted answer — is the very same object, so both languages
  // produce identical results for the same post. No translation service is involved.
  function corpusFor() {
    const c = (DATA || {}).content || {};
    if (I18N.getLang() !== 'zh' || !sampleZh()) return c;
    return Object.assign({}, c, {
      sample: Object.assign({}, c.sample, { text: c.sample.textZh }),
      statements: (c.statements || []).map(s => (s.quoteZh ? Object.assign({}, s, { quote: s.quoteZh }) : s)),
      notChecked: (c.notChecked || []).map(n => (n.quoteZh ? Object.assign({}, n, { quote: n.quoteZh }) : n)),
      answer: (c.answer && c.answer.questionZh)
        ? Object.assign({}, c.answer, { question: c.answer.questionZh })
        : c.answer,
    });
  }

  function basisLabel(id) {
    const bases = (BASE.irm && BASE.irm.bases) || [];
    const b = bases.find(x => x.id === id);
    return b ? (b.kind || b.label || id) : id;
  }

  const linkName = () => (BASE.companies || {})[BASE.linkId] || BASE.linkId || 'Iron Mountain';

  // The custom field holds a percentage; the calculation layer takes 0-1.
  function customShare() {
    const pct = parsePctText(S.irmCustomText);
    if (pct === null) return null;
    const share = pct / 100;
    return C.validateIrmShare(share).ok ? share : null;
  }

  function candidateBasis() {
    const id = S.irmCandidate.id;
    if (id === 'revenue') return { id: 'revenue', share: BASE.linkRevenueShare || 0 };
    if (id === 'custom') return { id: 'custom', share: customShare() };
    return { id: 'formal', share: 0 };
  }

  function adoptedBasis() {
    const a = S.irmAdopted;
    return { id: a.id, share: a.share, reviewed: !!a.reviewed, label: basisLabel(a.id) };
  }

  function savedAtStamp(d) {
    const p = n => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
  }

  // A structurally complete record for "nothing saved yet", so every summary key
  // resolves and the hidden saved markup holds no stale content.
  function nilRecord() {
    const before = C.snapshotPortfolio(BASE, null, PENDING);
    const funding = C.checkFunding(null, BASE.cash);
    return {
      savedAt: null, valid: false,
      plan: { stockId: null, name: null, amount: 0, shares: 0, price: BASE.target ? BASE.target.price : null, spent: 0 },
      rules: Object.assign({}, BASE.rules),
      irmBasis: { id: 'formal', label: null, share: 0, reviewed: false },
      claim: { ran: false, text: null, isSample: false, counts: null, answer: null, statements: [], unassessed: [], retrieval: null },
      checks: C.checkLimits(before, null, BASE.rules, funding),
      before, after: before,
      funding, stress: null,
    };
  }

  /* ===== Model: state + case facts -> calculation outputs ===== */

  function computeModel() {
    const state = Object.assign({}, BASE, { rules: S.rules });
    const parsed = parseAmountText(S.amountText);
    const usable = parsed.value !== null && !parsed.reason;
    const plan = (S.stockId && usable) ? { stockId: S.stockId, amount: parsed.value } : null;
    const adopted = adoptedBasis();
    const sim = C.simulateTrade(state, plan, adopted);

    // `A` is the after picture when there is one; otherwise the baseline stands in
    // so after-gated keys still resolve. Everything it feeds is hidden under st-empty.
    const A = sim.after || sim.before;
    const beforePending = C.snapshotPortfolio(state, null, PENDING);
    const afterPending = sim.valid ? C.snapshotPortfolio(state, plan, PENDING) : beforePending;
    const checks = C.checkLimits(sim.before, sim.after, S.rules, sim.funding);
    const threshold = C.irmCapThreshold(state, sim.valid ? plan : null, S.rules);
    const stress = C.stressScenarios(sim.before, A, null);
    const fresh = S.record
      ? C.isSummaryOutdated(S.record, state, plan, S.rules, adopted, S.claimResult)
      : { outdated: false, diffs: [] };
    const perspective = (S.perspective === 'pv-after' && sim.valid) ? 'pv-after' : 'pv-before';

    return {
      state, parsed, plan, adopted, sim, A, beforePending, afterPending,
      checks, threshold, stress, fresh, perspective,
      valid: sim.valid,
      amountError: amountErrorOf(parsed, sim),
    };
  }

  function amountErrorOf(parsed, sim) {
    if (!S.stockId) return '';
    // an empty amount is a missing input, not a mistake: the placeholder guides
    if (parsed.reason) return String(S.amountText || '').trim() === '' ? '' : parsed.reason;
    if (parsed.value === null) return '';
    const v = C.validateAmount(parsed.value, BASE.cash);
    if (!v.ok) {
      return v.kind === 'insufficient-cash'
        ? `${v.reason} Available cash is ${money0(BASE.cash)}, so this plan is short by ${money0(v.shortfall)}.`
        : v.reason;
    }
    if (!sim.valid) return sim.reason || 'This amount cannot be turned into a purchase.';
    return '';
  }

  /* ===== Outcome wording (shared by the live conclusion and the saved record) ===== */

  const capFirst = s => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

  // Every cap breach gets its own sentence, generated from the check that produced
  // it — the figures and the limit come from the outcome, never from a fixed example.
  function breachLine(o) {
    return o.scope === 'tech'
      ? `${o.name} exposure: ${pct2(o.value)}, above the ${pctT(o.limit)} cap.`
      : `${o.name} exposure: ${pct2(o.value)}, above the ${pctT(o.limit)} company cap.`;
  }

  // Short status phrase covering ALL breaches, not just the first.
  function checkPhrase(breaches, deviations) {
    if (breaches.length > 1) return `${breaches.length} caps exceeded`;
    if (breaches.length === 1) return `${breaches[0].scope === 'tech' ? 'technology' : 'company'} cap breach`;
    if (deviations.length) return 'allocation target deviation';
    return 'within every limit';
  }
  const checkCls = (breaches, deviations) => (breaches.length ? 'breach' : deviations.length ? 'warn' : 'ok');

  /* ===== Value builder: model -> flat display map ===== */

  function buildValues(M) {
    const V = {};
    const state = M.state;
    const rules = S.rules;
    const total = state.total;
    const corpus = DATA.content || {};
    const posTxt = corpus.positionText || {};
    const tgtTxt = corpus.targetText || {};
    const companies = state.companies;
    const target = state.target;
    const tId = target.id;
    const tShort = companies[tId] || tgtTxt.name || target.name;
    const linkId = state.linkId;
    const linkShort = companies[linkId] || (posTxt[linkId] || {}).name || linkId;
    const linkPos = state.positions.find(p => p.id === linkId);
    const linkValue = linkPos ? linkPos.value : 0;
    const irm = state.irm || {};
    const facts = irm.facts || {};
    const bases = irm.bases || [];
    const revShare = state.linkRevenueShare || 0;
    const docs = corpus.documents || {};

    const sim = M.sim;
    const before = sim.before;
    const A = M.A;
    const checks = M.checks;
    const adopted = M.adopted;
    const adoptedShare = C.basisShare(adopted);
    const candidate = candidateBasis();
    const threshold = M.threshold;

    const nvdaBefore = before.companies[tId], nvdaAfter = A.companies[tId];
    const nvdaCheck = checks.companies.find(c => c.id === tId) || { status: 'ok', overPts: 0 };
    const techBefore = before.tech, techAfter = A.tech;
    const allocB = before.allocation, allocA = A.allocation;
    const betaB = before.beta, betaA = A.beta;
    // the sector chart shows the business-adjusted breakdown: the adopted link
    // share moves once from Real estate into Technology, on both pictures
    const secB = C.adjustSectors(before.sectors, linkId, techBefore.linkApplied, total);
    const secA = C.adjustSectors(A.sectors, linkId, techAfter.linkApplied, total);
    const deviations = checks.deviations;

    const secById = (sb, key) => (key === 'OTHER' ? sb.other : sb.sectors.find(s => s.key === key)) || { value: 0, pct: 0 };
    const weightOf = (betaSnap, id) => { const r = betaSnap.rows.find(x => x.id === id); return r ? r.weightPct : 0; };

    /* ---- account connection (Import portfolio) ---- */
    const acct = C.accountSummary(state);
    V['acct.lede'] = `Pre-Trade Lens reads the holdings you already own and checks one proposed purchase against your own limits \u2014 the ${pctT(rules.issuerPct)} single-company cap, the ${pctT(rules.techPct)} technology-related cap and your allocation targets \u2014 before you place it. It does not trade, and nothing leaves this page.`;
    V['acct.label'] = [acct.broker, acct.numberMasked].filter(Boolean).join(' ') || 'No account in the data file';
    V['acct.sub'] = `${acct.currency} brokerage account \u00b7 holdings as of ${acct.asOf || 'an unstated date'}`;
    V['acct.rowAria'] = `Import portfolio from the ${acct.broker || ''} account ${acct.numberMasked || ''}`.replace(/\s+/g, ' ');
    V['acct.go'] = S.connPhase === 'running' ? 'Reading\u2026'
      : S.connPhase === 'done' ? 'Connected'
      : S.connPhase === 'failed' ? 'Not imported'
      : 'Connect \u2192';

    const nSteps = C.importStepCount();
    const ranSteps = S.impSteps.length;
    V['imp.title'] = S.connPhase === 'failed' ? 'Import stopped'
      : S.connPhase === 'done' ? 'Portfolio imported'
      : 'Reading your portfolio\u2026';
    V['imp.pill'] = S.connPhase === 'failed' ? { cls: 'breach', text: `stopped at ${ranSteps} of ${nSteps}` }
      : S.connPhase === 'done' ? { cls: 'ok', text: `${nSteps} of ${nSteps} checks passed` }
      : { cls: 'muted', text: `${ranSteps} of ${nSteps} checks` };
    V['imp.steps'] = S.impSteps.map(s => ({
      mark: s.ok ? '\u2713' : '\u2715',
      label: s.label,
      detail: s.detail,
      pill: s.ok ? { cls: 'ok', text: 'OK' } : { cls: 'breach', text: 'Failed' },
      _cls: s.ok ? '' : 'bad',
    })).concat(S.connPhase === 'running'
      ? C.importStepLabels().slice(ranSteps).map(l => ({ mark: '\u2026', label: l.label, detail: 'Waiting\u2026', pill: { cls: 'muted', text: 'Queued' } }))
      : []);
    V['imp.fail'] = S.impFail ? `Import stopped at ${quote(S.impFail.label)} \u2014 ${S.impFail.detail}` : '';
    V['imp.failHint'] = S.impFail
      ? 'Nothing was imported, so no portfolio, check or summary is shown. The disagreement is quoted exactly as it was found in the account file.'
      : '';
    V['imp.done'] = `Portfolio loaded \u2014 ${acct.positionCount} holdings, ${money0(acct.total)}. Continuing to 01 Claims check\u2026`;

    /* ---- plan panel ---- */
    V['plan.stockOption'] = tId;
    V['plan.stockOptionFull'] = `${tId} · ${tgtTxt.name || target.name}`;
    // The collapsed bar on 01 carries the whole plan, so it stays readable on its own.
    V['plan.slim'] = !S.stockId ? 'Your plan'
      : sim.valid ? `Your plan · ${tId} · ${money0(sim.amount)} · ${sharesFmt(sim.shares)} shares`
        : `Your plan · ${tId}`;
    V['plan.amountInput'] = S.amountText;
    V['plan.error'] = M.amountError;
    V['plan.sliderMax'] = String(state.cash);
    V['plan.sliderValue'] = String(S.sliderValue);
    V['plan.sliderEnd'] = `${money0(state.cash)} (all available cash)`;
    V['plan.shares'] = sim.valid ? sharesFmt(sim.shares) : '\u2014';
    V['plan.priceRef'] = `Reference price ${moneyRaw(sim.price === null ? target.price : sim.price)}`;

    /* ---- footer compliance line ---- */
    // the checked-on date comes from the pinned corpus, never from a literal here
    V['footer.checkedAt'] = (corpus.retrieval || {}).checkedAt || '';

    /* ---- applied rules + open draft ---- */
    V['rules.items'] = [
      { label: 'Company cap', value: pctT(rules.issuerPct) },
      { label: 'Sector cap', value: pctT(rules.techPct) },
      { label: 'Equity target', value: `${rules.eqMin}\u2013${rules.eqMax}%` },
      { label: 'Bond target', value: `${rules.fiMin}\u2013${rules.fiMax}%` },
    ];
    const draft = S.rulesDraft || RULE_KEYS.reduce((o, k) => (o[k] = String(rules[k]), o), {});
    RULE_KEYS.forEach(k => { V['rules.draft.' + k] = draft[k]; V['rules.' + k] = numRaw(rules[k]); });
    V['rules.error'] = S.rulesError;
    V['rules.note'] = S.rulesNote;

    /* ---- collapsed portfolio summary (baseline) ---- */
    V['alloc.total.money'] = money0(total);
    ['equity', 'bonds', 'cash'].forEach(k => {
      V[`alloc.before.${k}.money`] = money0(allocB[k].value);
      V[`alloc.before.${k}.pct1`] = pct1(allocB[k].pct);
      V[`alloc.after.${k}.money`] = money0(allocA[k].value);
      V[`alloc.after.${k}.pct1`] = pct1(allocA[k].pct);
    });
    // the header chips describe whichever view is selected, like every other tab
    const pfAlloc = M.perspective === 'pv-after' ? allocA : allocB;
    ['equity', 'bonds', 'cash'].forEach(k => {
      V[`pf.${k}.money`] = money0(pfAlloc[k].value);
      V[`pf.${k}.pct1`] = pct1(pfAlloc[k].pct);
    });

    /* ---- Overview panel ---- */
    const ariaOf = a => `${a.title}: equity ${pct1(a.equity.pct)} (${money0(a.equity.value)}), bonds ${pct1(a.bonds.pct)} (${money0(a.bonds.value)}), cash ${pct1(a.cash.pct)} (${money0(a.cash.value)})`;
    const stack = (prefix, a) => {
      V[`${prefix}.aria`] = ariaOf(a);
      ['equity', 'bonds', 'cash'].forEach(k => {
        V[`${prefix}.${k}.w`] = pct1(a[k].pct);
        // a segment under 5% is too narrow to carry its own label
        V[`${prefix}.${k}.pct1`] = a[k].pct < 5 ? '' : pct1(a[k].pct);
        V[`${prefix}.${k}.label`] = `${k.charAt(0).toUpperCase() + k.slice(1)} ${money0(a[k].value)}`;
      });
    };
    stack('ov.before', Object.assign({ title: 'Before purchase' }, allocB));
    stack('ov.after', Object.assign({ title: 'After purchase' }, allocA));
    V['ov.after.sub'] = sim.valid
      ? `${money0(sim.spent)} ${tId} · ${sharesFmt(sim.shares)} shares`
      : `No valid trade yet — ${money0(sim.spent)} ${tId}`;
    const deltaOf = (label, b, a2) => {
      const d = a2.pct - b.pct;
      return {
        cls: 'delta ' + (Math.abs(d) < 0.05 ? 'flat' : d > 0 ? 'up' : 'down'),
        text: Math.abs(d) < 0.05 ? `${label} unchanged` : `${label} ${pts1(d)}`,
      };
    };
    ['equity', 'bonds', 'cash'].forEach(k => {
      const d = deltaOf(k.charAt(0).toUpperCase() + k.slice(1), allocB[k], allocA[k]);
      V[`ov.delta.${k}.cls`] = d.cls;
      V[`ov.delta.${k}.text`] = d.text;
    });
    V['ov.delta.total'] = `Total still ${money0(total)}`;

    /* ---- Holdings (perspective-aware, with ETF look-through expansion) ---- */
    const showAfter = sim.valid && M.perspective === 'pv-after';
    const rows = [];
    let newInserted = false;
    const newRow = () => ({
      _tpl: 'new',
      name: `${tId} · ${tgtTxt.name || target.name}`,
      type: tgtTxt.type || 'Stock',
      qty: sharesFmt(sim.shares),
      price: moneyRaw(sim.price),
      value: money0(sim.spent),
      action: 'Planned purchase',
    });
    state.positions.forEach((p, i) => {
      const t = posTxt[p.id] || {};
      const lookKeys = Object.keys(p.look || {});
      const isFund = p.kind === 'equity' && /ETF/i.test(t.type || '') && lookKeys.length > 0;
      const value = (showAfter && p.kind === 'cash') ? sim.funding.remaining : p.value;
      rows.push({
        _tpl: isFund ? 'fund' : 'plain',
        fundId: p.id,
        name: `${p.id} · ${t.name || p.name}`,
        type: t.type || p.kind,
        qty: p.qty === null || p.qty === undefined ? '\u2014' : nf0.format(p.qty),
        price: p.price === null || p.price === undefined ? '\u2014' : moneyRaw(p.price),
        value: money0(value),
        action: isFund ? (S.funds[p.id] ? 'Hide ETF \u25b4' : 'Expand ETF \u25be') : '\u2014',
      });
      if (isFund && S.funds[p.id]) {
        const tracked = lookKeys.reduce((a, k) => a + p.value * p.look[k], 0);
        rows.push({
          _tpl: 'detail',
          head: `Look-through · ${p.id} ${money0(p.value)} · ${lookKeys.length} tracked ${lookKeys.length === 1 ? 'company' : 'companies'}`,
          rows: lookKeys.map(k => ({
            id: k,
            name: companies[k] || k,
            weight: `${pctT(p.look[k] * 100)} weight`,
            amount: money0(p.value * p.look[k]),
          })),
          note: `Tracked companies account for ${pct1(tracked / (p.value || 1) * 100)} of this fund; the remaining ${money0(Math.max(0, p.value - tracked))} is not attributed to a covered company here. Look-through re-attributes value already owned — it never adds to the account total.`,
        });
      }
      const next = state.positions[i + 1];
      if (showAfter && !newInserted && p.kind === 'equity' && (!next || next.kind !== 'equity')) {
        rows.push(newRow()); newInserted = true;
      }
    });
    V['holdings'] = rows;

    /* ---- Companies ---- */
    const cmpMaxPct = state.coveredIds.reduce((m, id) => Math.max(m, before.companies[id].pct, A.companies[id].pct), 0);
    const cmpScaleMax = scaleEnd(CMP_SCALE, rules.issuerPct * 1.25, cmpMaxPct * 1.1);
    V['cmp.capLegend'] = `${pctT(rules.issuerPct)} single-issuer cap`;
    const cmpRow = id => {
      const b = before.companies[id], a = A.companies[id];
      const chk = checks.companies.find(c => c.id === id);
      const side = (snapShot, cls) => {
        const over = snapShot.pct > rules.issuerPct + 1e-9;
        return {
          val: `${pct2(snapShot.pct)} · ${money0(snapShot.total)}`,
          valCls: cls + (over ? ' breach-text' : ''),
          pill: over ? { cls: 'breach', text: 'Over cap' } : { cls: 'ok', text: 'Within' },
        };
      };
      return {
        name: `${id} · ${companies[id]}`,
        direct: { w: onScale(b.direct / total * 100, cmpScaleMax, 1) },
        etf: { w: onScale(b.etf / total * 100, cmpScaleMax, 1) },
        purchase: { w: onScale(a.purchase / total * 100, cmpScaleMax, 1) },
        cap: { left: onScale(rules.issuerPct, cmpScaleMax, 1) },
        before: side(b, 'cmp-val only-pv-before'),
        after: side(a, 'cmp-val only-pv-after'),
        _chk: chk,
      };
    };
    V['cmp.rows'] = state.coveredIds.map(cmpRow);
    V['cmp.axis.capLeft'] = onScale(rules.issuerPct, cmpScaleMax, 1);
    V['cmp.axis.cap'] = `${pctT(rules.issuerPct)} cap`;
    V['cmp.axis.midLeft'] = onScale(cmpScaleMax / 2, cmpScaleMax, 1);
    V['cmp.axis.mid'] = pctT(cmpScaleMax / 2);
    V['cmp.axis.end'] = pctT(cmpScaleMax);

    /* ---- Sectors ---- */
    const secMaxPct = Math.max(
      ...secB.sectors.map(s => s.pct), ...secA.sectors.map(s => s.pct),
      secB.other.pct, secA.other.pct, secB.bonds.pct, secA.bonds.pct, secB.cash.pct, secA.cash.pct);
    // one shared scale with room for every value AND the technology cap marker
    const SEC_SCALE = scaleEnd(Math.max(35, secMaxPct * 1.1), rules.techPct * 1.25);
    const SEC_CLASS = { IT: 'it', COMM: 'comm', FIN: 'fin', RE: 're', OTHER: 'other' };
    const adjValue = techBefore.linkApplied;
    const adjPct = pctT(adoptedShare * 100);
    const secNote = key => (key === 'IT'
      ? (adjValue > 0 ? `formal + adopted ${adjPct}` : 'formal')
      : key === 'OTHER' ? 'residual'
        : key === 'RE' && linkId ? (adjValue > 0 ? `formal \u2212 adopted ${adjPct}` : `incl. ${linkShort}`)
          : '');
    // The marker, its label and the adjusted technology exposure share one basis:
    // the applied rules and the adopted Iron Mountain share. The label sits beside
    // the marker on the technology row; the axis underneath stays a numeric scale.
    const capLeftPct = SEC_SCALE > 0 ? rules.techPct / SEC_SCALE * 100 : 0;
    // keep the chip inside the track: flip it to the left of the marker once the
    // marker sits too far right for the label to fit beside it
    const capSide = capLeftPct > 62 ? 'left' : 'right';
    const secRow = key => {
      const b = secById(secB, key), a = secById(secA, key);
      const cls = SEC_CLASS[key] || 'other';
      const changed = Math.abs(a.pct - b.pct) >= 0.05;
      return {
        name: key === 'OTHER' ? 'Other equity' : state.sectorNames[key] || key,
        note: secNote(key),
        // only the technology-related row has a limit marker and label: it is the
        // one sector the applied sector cap governs
        capCls: key === 'IT' ? 'sec-cap-line' : 'sec-cap-line hidden',
        capTagCls: key === 'IT' ? `sec-cap-tag ${capSide}` : 'sec-cap-tag hidden',
        before: { fillCls: `sec-fill ${cls} only-pv-before`, w: onScale(b.pct, SEC_SCALE, 1), val: `${pct2(b.pct)} · ${money0(b.value)}` },
        after: { fillCls: `sec-fill ${cls} only-pv-after`, w: onScale(a.pct, SEC_SCALE, 1), val: `${pct2(a.pct)} · ${money0(a.value)}` },
        delta: changed ? `${pts1(a.pct - b.pct)}` : '',
      };
    };
    V['sec.cap.left'] = wOf(capLeftPct, 1);
    V['sec.cap.label'] = `${pctT(rules.techPct)} cap`;
    V['sec.groupLabel'] = adjValue > 0 ? 'Equity sectors · business-adjusted' : 'Equity sectors';
    V['sec.equity'] = Object.keys(state.sectorNames).concat(['OTHER']).map(secRow);
    V['sec.other'] = ['bonds', 'cash'].map(k => ({
      name: k === 'bonds' ? 'Bonds' : 'Cash',
      note: '',
      before: { fillCls: `sec-fill ${k} only-pv-before`, w: onScale(secB[k].pct, SEC_SCALE, 1), val: `${pct2(secB[k].pct)} · ${money0(secB[k].value)}` },
      after: { fillCls: `sec-fill ${k} only-pv-after`, w: onScale(secA[k].pct, SEC_SCALE, 1), val: `${pct2(secA[k].pct)} · ${money0(secA[k].value)}` },
      delta: k === 'cash' && Math.abs(secA.cash.pct - secB.cash.pct) >= 0.05 ? pts1(secA.cash.pct - secB.cash.pct) : '',
    }));
    [10, 20, 30].forEach(t => { V[`sec.axis.t${t}`] = onScale(t, SEC_SCALE, 1); });
    V['sec.axis.end'] = pctT(SEC_SCALE);

    /* ---- Risk (beta) ---- */
    const betaPill = (v, prev) => {
      if (prev === null) return Math.abs(v - 1) <= 0.05 ? { cls: 'muted', text: 'Close to the market' } : v > 1 ? { cls: 'warn', text: 'Above the market' } : { cls: 'muted', text: 'Below the market' };
      if (v > prev + 0.005) return { cls: 'warn', text: 'More sensitive than before' };
      if (v < prev - 0.005) return { cls: 'ok', text: 'Less sensitive than before' };
      return { cls: 'muted', text: 'Unchanged from before' };
    };
    [['before', betaB, null], ['after', betaA, betaB.equityBeta]].forEach(([tag, snap, prev]) => {
      V[`beta.${tag}.num`] = dp(snap.equityBeta, 2);
      V[`beta.${tag}.left`] = wOf(snap.equityBeta / BETA_SCALE * 100, 1);
      V[`beta.${tag}.pill`] = betaPill(snap.equityBeta, prev);
      V[`beta.${tag}.equityValue`] = money0(snap.equityValue);
      V[`beta.${tag}.cover`] = `Your ${snap.coveredCount} equity holdings (${money0(snap.equityValue)})` +
        (tag === 'after' && sim.valid ? `, including the new ${money0(sim.spent)} ${tShort} position,` : ',') +
        ` weighted by value. Bonds (${money0(snap.excluded.bonds)}) and cash (${money0(snap.excluded.cash)}) are excluded` +
        (tag === 'before' ? ' — no beta is supplied for them.' : '.');
    });
    V['beta.rows'] = betaA.rows.map(r => r.isNew
      ? { _tpl: 'new', name: `${r.id} · ${r.name}`, beta: dp(r.beta, 2), value: money0(r.value), after: { weight: pct1(r.weightPct) } }
      : {
        _tpl: 'plain',
        name: `${r.id} · ${(posTxt[r.id] || {}).name || r.name}`,
        beta: dp(r.beta, 2),
        value: money0(r.value),
        before: { weight: pct1(weightOf(betaB, r.id)) },
        after: { weight: pct1(r.weightPct) },
      });

    /* ---- Business connections (contribution flow) ---- */
    // Each source node reports its OWN independent contribution, so the ownership
    // nodes use the zero-basis picture; only the Iron Mountain node and the total
    // node carry the adopted share.
    const candShare = C.isBasisAdoptable(candidate) ? C.basisShare(candidate) : 0;
    const candValue = linkValue * candShare;
    const adoptedValue = linkValue * adoptedShare;
    const techBeforePending = M.beforePending.tech;
    const techAfterPending = M.afterPending.tech;
    const techScaleMax = scaleEnd(TECH_SCALE, rules.techPct * 1.1,
      techBefore.pct * 1.1, techAfter.pct * 1.1, techBeforePending.pct * 1.1, techAfterPending.pct * 1.1);

    V['bc.own.pill'] = { cls: 'ok', text: 'Already counted' };
    V['bc.own.desc'] = 'Formal information technology you already own: the tech stocks in your account plus the tech slices inside your ETFs.';
    V['bc.own.contrib'] = `${money0(techBeforePending.formal)} · ${dp(techBeforePending.pct, 2)} pts of the total`;
    V['bc.own.direct'] = techBeforePending.parts.filter(p => p.kind === 'direct')
      .map(p => ({ text: `${p.id} · ${companies[p.id] || p.name} \u2014 ${money0(p.value)}` }));
    V['bc.own.etf'] = techBeforePending.parts.filter(p => p.kind === 'fund')
      .map(p => ({ text: `${p.id} · IT slice \u2014 ${money0(p.value)}` }));
    V['bc.own.nvdaBold'] = `${money0(nvdaBefore.etf)} of ${tShort}`;

    V['bc.plan.title'] = `This ${tShort} purchase`;
    V['bc.plan.pill'] = { cls: 'fact', text: 'Planned purchase' };
    V['bc.plan.desc'] = `${money0(sim.spent)} · ${sharesFmt(sim.shares)} shares. ${tShort} supplies the hardware behind the same ${state.relationship ? state.relationship.label : 'AI / data center'} build-out your ETF tech slices already track, and it is formally ${state.sectorNames.IT || 'information technology'} — so it counts in full, with no assumption needed.`;
    V['bc.plan.contrib'] = `+${money0(sim.spent)} · ${pts2(techAfterPending.pct - techBeforePending.pct)} of the total`;
    V['bc.plan.note'] = `Only the new ${money0(sim.spent)} is added here; the ${money0(nvdaBefore.etf)} of ${tShort} inside your ETFs stays in Existing tech holdings, so nothing is counted twice.`;

    V['bc.irm.pill'] = { cls: 'mixed', text: 'New tech-connection' };
    V['bc.irm.holding'] = money0(linkValue);
    V['bc.irm.revenueBold'] = `~${pct2(revShare * 100)} of ${facts.period} revenue`;
    V['bc.irm.facts'] = `($${(facts.dataCenterK / 1000).toFixed(1)}M of $${(facts.revenueK / 1000).toFixed(1)}M)`;
    V['bc.irm.pending'] = `Potential +${money0(candValue)} · ${pts2(candValue / total * 100)} \u2014 not counted yet`;
    V['bc.irm.applied'] = `Adopted ${pctT(adoptedShare * 100)} · +${money0(adoptedValue)} · ${pts2(adoptedValue / total * 100)} \u2014 counted`;
    V['bc.irm.appliedNote'] = `Applied basis: ${basisLabel(adopted.id)} (${pctT(adoptedShare * 100)}). The real estate classification is unchanged — this only adds to the technology-related check.`;

    const tv = (prefix, tech) => {
      V[`bc.tv.${prefix}.money`] = money0(tech.total);
      V[`bc.tv.${prefix}.pct`] = `${pct2(tech.pct)} of the portfolio`;
      V[`bc.tv.${prefix}.room`] = tech.headroomPts >= 0
        ? `${dp(tech.headroomPts, 2)} pts of headroom to the ${pctT(tech.capPct)} limit`
        : `${dp(Math.abs(tech.headroomPts), 2)} pts over the ${pctT(tech.capPct)} limit`;
      V[`bc.cap.${prefix}`] = onScale(tech.pct, techScaleMax, 1);
    };
    tv('bp', techBeforePending);
    tv('ba', techBefore);
    tv('ap', techAfterPending);
    tv('aa', techAfter);
    // the total node's badge describes the same view as its numbers
    const techPill = tech => tech.pct > rules.techPct + 1e-9
      ? { cls: 'breach', text: `Over the ${pctT(rules.techPct)} limit` }
      : { cls: 'ok', text: `Within the ${pctT(rules.techPct)} limit` };
    V['bc.tv.pillBefore'] = techPill(techBefore);
    V['bc.tv.pillAfter'] = techPill(techAfter);
    V['bc.cap.line'] = onScale(rules.techPct, techScaleMax, 1);
    V['bc.cap.lineLabel'] = `${pctT(rules.techPct)} limit`;
    V['bc.incl.own'] = `Existing tech holdings \u2014 ${money0(techBefore.formal)}`;
    V['bc.incl.plan'] = `This ${tShort} purchase \u2014 ${money0(sim.spent)}`;
    V['bc.incl.applied'] = `${linkShort} adopted ${pctT(adoptedShare * 100)} \u2014 ${money0(adoptedValue)}`;
    V['bc.incl.pending'] = `${linkShort} potential ${money0(candValue)}`;

    /* ---- View 01: claims check ---- */
    const sample = corpus.sample || {};
    V['claims.sample.handle'] = sample.author || '';
    V['claims.sample.meta'] = `· ${sample.date} · fictional post`;
    V['claims.error'] = S.claimError;
    const claim = S.claimResult;
    if (claim && claim.ran) {
      const c = claim.counts;
      V['claims.answer'] = claim.answer && claim.answer.applicable ? claim.answer.text : 'No scripted overall finding applies to this text.';
      V['claims.sb.direct.pill'] = { cls: 'direct', text: 'Direct support' };
      V['claims.sb.direct.count'] = String(c.direct);
      V['claims.sb.direct.unit'] = c.direct === 1 ? 'statement' : 'statements';
      V['claims.sb.partial.pill'] = { cls: 'partial', text: 'Partial support' };
      V['claims.sb.partial.count'] = String(c.partial);
      V['claims.sb.partial.unit'] = c.partial === 1 ? 'statement' : 'statements';
      V['claims.sb.unassessed.pill'] = { cls: 'muted', text: 'Not checked' };
      V['claims.sb.unassessed.count'] = String(c.unassessed + c.notChecked);
      V['claims.sb.unassessed.unit'] = (c.unassessed + c.notChecked) === 1 ? 'statement' : 'statements';
      V['claims.statements'] = claim.matched.map(m => ({
        quoteText: quote(m.quote),
        naturePill: NATURE[m.nature] || { cls: 'mixed', text: m.nature },
        verdictPill: VERDICT[m.verdict] || { cls: 'partial', text: m.verdict },
        finding: m.found,
        gaps: (m.gaps || []).join(' '),
        evSummary: `Evidence (${m.evidence.length})`,
        evidence: m.evidence.map(e => ({
          src: evSrc(e),
          loc: locParts(e.loc).join(' · '),
          par: e.paraphrase,
          url: evUrl(e),
          linkText: 'Official source \u2197',
        })),
      }));
      V['claims.unassessed'] = claim.unassessed.map(u => ({ quoteText: quote(u.quote), why: `\u2014 ${u.why}` }));
    } else {
      V['claims.answer'] = '';
      ['direct', 'partial', 'unassessed'].forEach(k => {
        V[`claims.sb.${k}.pill`] = { cls: k === 'direct' ? 'direct' : k === 'partial' ? 'partial' : 'muted', text: k === 'direct' ? 'Direct support' : k === 'partial' ? 'Partial support' : 'Not checked' };
        V[`claims.sb.${k}.count`] = '0';
        V[`claims.sb.${k}.unit`] = k === 'unassessed' ? 'statements' : 'statements';
      });
      V['claims.statements'] = [];
      V['claims.unassessed'] = [];
    }

    /* ---- View 02: portfolio impact ---- */
    V['impact.amount'] = sim.valid ? money0(sim.amount) : '\u2014';
    V['impact.shares'] = sim.valid ? `${sharesFmt(sim.shares)} shares` : '\u2014';
    V['impact.sentenceTail'] = ` of ${tId} · ${tgtTxt.name || target.name} at ${moneyRaw(sim.price === null ? target.price : sim.price)} per share.`;
    const breaches = checks.breaches;
    V['impact.banner.left'] = !sim.valid
      ? { cls: 'muted', text: 'No valid trade' }
      : { cls: checkCls(breaches, deviations), text: capFirst(checkPhrase(breaches, deviations)) };
    // the conclusion box is coloured by the actual outcome: passing looks passing
    V['impact.banner.cls'] = 'conclusion-banner ' + (!sim.valid ? 'muted' : checkCls(breaches, deviations));
    V['impact.banner.text'] = !sim.valid
      ? (M.amountError || 'Select a stock and enter a fundable amount to preview the impact.')
      : breaches.length > 1
        ? `This ${money0(sim.spent)} purchase would exceed ${breaches.length} limits:`
        : breaches.length === 1
          ? (breaches[0].scope === 'tech'
            ? `Technology-related exposure would reach ${pct2(breaches[0].value)}, above the ${pctT(breaches[0].limit)} cap.`
            : `${breaches[0].name} would reach ${pct2(breaches[0].value)} of the portfolio, above the ${pctT(breaches[0].limit)} single-company cap.`)
          : deviations.length
            ? `${deviations.map(d => d.name).join(' and ')} would leave the target range after this trade.`
            : `Every limit and target stays satisfied after this ${money0(sim.spent)} purchase.`;
    // with more than one breach the headline cannot carry them all, so each is
    // listed inside the same banner: no breach is discoverable only in the table
    V['impact.banner.lines'] = breaches.length > 1 ? breaches.map(o => ({ text: breachLine(o) })) : [];
    V['impact.banner.right'] = sim.funding.ok
      ? { cls: 'ok', text: 'Fundable from cash' }
      : { cls: 'breach', text: `Short of cash by ${money0(sim.funding.shortfall)}` };

    const rangePill = st => st === 'ok' ? { cls: 'ok', text: 'Within' }
      : { cls: 'warn', text: st === 'target-deviation-below' ? 'Below target' : 'Above target' };
    V['impact.rows'] = [
      {
        label: `${tShort} exposure`,
        before: pct2(nvdaBefore.pct), after: pct2(nvdaAfter.pct),
        afterCls: 'ba-after' + (nvdaCheck.status === 'cap-breach' ? ' breach-text' : ''),
        limit: `cap ${pctT(rules.issuerPct)}`,
        pill: nvdaCheck.status === 'cap-breach' ? { cls: 'breach', text: 'Breach' } : { cls: 'ok', text: 'Within' },
      },
      {
        label: 'Technology exposure',
        before: pct2(techBefore.pct), after: pct2(techAfter.pct),
        afterCls: 'ba-after' + (techAfter.over ? ' breach-text' : ''),
        limit: `cap ${pctT(rules.techPct)}`,
        pill: techAfter.over ? { cls: 'breach', text: 'Breach' } : { cls: 'ok', text: 'Within' },
      },
      {
        label: 'Cash',
        before: money0(sim.funding.availableCash), after: money0(sim.funding.remaining),
        afterCls: 'ba-after',
        limit: `available ${money0(sim.funding.availableCash)}`,
        pill: sim.funding.ok ? { cls: 'ok', text: 'OK' } : { cls: 'breach', text: 'Short' },
      },
      {
        label: 'Equity allocation',
        before: pct1(allocB.equity.pct), after: pct1(allocA.equity.pct),
        afterCls: 'ba-after',
        limit: `target ${rules.eqMin}\u2013${rules.eqMax}%`,
        pill: rangePill(checks.allocation.equity.status),
      },
      {
        label: 'Bond allocation',
        before: pct1(allocB.bonds.pct), after: pct1(allocA.bonds.pct),
        afterCls: 'ba-after',
        limit: `target ${rules.fiMin}\u2013${rules.fiMax}%`,
        pill: rangePill(checks.allocation.bonds.status),
      },
    ];
    V['impact.companiesSummary'] = `All ${state.coveredIds.length} company checks`;
    V['impact.companies'] = checks.companies.map(x => ({
      name: `${x.id} · ${companies[x.id]}`,
      after: pct2(x.afterPct === null ? x.beforePct : x.afterPct),
      cap: pctT(x.capPct),
      pill: x.status === 'cap-breach' ? { cls: 'breach', text: 'Breach' } : { cls: 'ok', text: 'Within' },
    }));

    /* ---- View 02: Business connections card (the Iron Mountain basis choice) ---- */
    V['irm.statusPill'] = adopted.reviewed
      ? { cls: 'ok', text: 'Applied' }
      : { cls: 'muted', text: 'Not counted yet' };
    V['irm.countingLead'] = adopted.reviewed ? 'Currently counting' : 'No basis adopted yet — currently counting';
    V['irm.currentShare'] = pctT(adoptedShare * 100);
    V['irm.formalSector'] = `Formal sector: ${state.sectorNames.RE || 'Real estate'}.`;
    V['irm.disclosure'] = `${facts.period} disclosure: Global Data Center is a separate reportable segment \u2014 segment revenue $${nf0.format(facts.dataCenterK)}K \u00f7 consolidated revenue $${nf0.format(facts.revenueK)}K \u2248 ${pct2(revShare * 100)}.`;
    const irmDoc = irm.document || {};
    const irmExcerpt = (irm.excerpts || [])[0] || {};
    V['irm.url'] = irmDoc.url ? `${irmDoc.url}#page=${irmExcerpt.page || ''}`.replace(/#page=$/, '') : '#';
    V['irm.linkLabel'] = `${String(irmDoc.name || '').replace(/\s*\(SEC\)\s*/, '')} (${locParts(irmExcerpt.loc).join(' · ') || 'Note 10'}, PDF p. ${irmExcerpt.page}) \u2197`;
    const lower = s => (s ? s.charAt(0).toLowerCase() + s.slice(1) : s);
    V['irm.choice.formal'] = `Count ${pctT(0)} as tech \u2014 ${lower((bases[0] || {}).label)}`;
    V['irm.choice.revenue'] = `Count ~${pct2(revShare * 100)} as tech \u2014 ${lower((bases[1] || {}).label)}`;
    V['irm.choice.customLead'] = 'Choose my own percentage';
    V['irm.customInput'] = S.irmCustomText;
    V['irm.error'] = S.irmError;
    V['irm.note'] = S.irmNote;
    const sameAsAdopted = C.isBasisAdoptable(candidate) &&
      Math.abs(C.basisShare(candidate) - adoptedShare) < 1e-9 && candidate.id === adopted.id;
    // a candidate that already matches the adopted basis needs no warning; the
    // Applied status and the active percentage beside it say as much
    V['irm.candidateLabel'] = sameAsAdopted
      ? ''
      : 'Candidate choice — not applied until you press \u201cApply this choice\u201d';
    V['irm.preview'] = bases.map(b => {
      const basis = b.id === 'custom' ? { id: 'custom', share: customShare() } : { id: b.id, share: b.share };
      const pv = C.previewIrmBasis(state, M.plan, rules, basis);
      if (!pv.adoptable) {
        return { _tpl: 'draft', label: `${(b.label || 'My own percentage')} (draft)`, pct: '\u2014', status: 'Enter 0\u2013100%' };
      }
      return {
        _tpl: 'rated',
        // the supplied basis wording, not the internal id
        label: `Count ${pctT(pv.share * 100)} — ${b.kind || b.label || b.id}`,
        pct: pct2(pv.tech.pct),
        pill: pv.status === 'cap-breach' ? { cls: 'breach', text: 'Over cap' } : { cls: 'ok', text: 'Within' },
      };
    });
    V['irm.threshold.cap'] = pctT(rules.techPct);
    V['irm.threshold.share'] = threshold.share === null ? (threshold.label || 'Unavailable') : dp(threshold.share * 100, 1) + '%';
    V['irm.threshold.note'] = threshold.reason === 'cap-already-reached'
      ? 'The cap is already reached without Iron Mountain, so no inclusion share applies. Supporting information only — never auto-adopted.'
      : threshold.reason === 'unreachable'
        ? 'Not reachable within 0\u2013100% of this holding. Supporting information only — never auto-adopted.'
        : threshold.reason === 'no-valid-trade'
          ? 'Unavailable without a valid trade — supporting information only, never auto-adopted.'
          : 'Supporting information only — not auto-adopted.';

    /* ---- View 02: stress test (three independent estimates) ---- */
    const stressCopy = {
      'equity-market': `Adding ${tShort} (beta ${dp(target.beta, 2)}) raises the portfolio\u2019s market sensitivity, so the same 10% fall costs more after the trade.`,
      rates: 'The trade spends cash, not bonds, so rate sensitivity is unchanged before and after.',
      'formal-tech': `The new ${tShort} shares add to formal tech holdings, so a tech downturn hits harder after the trade.`,
    };
    V['impact.stress'] = M.stress.map(s => ({
      title: s.title,
      trigger: s.trigger,
      before: `before ${loss(s.before)}`,
      after: loss(s.after),
      expl: stressCopy[s.id] || s.expl,
    }));

    /* ---- View 03: live current-plan strip (never frozen) ---- */
    const liveAmount = sim.valid ? money0(sim.amount) : '\u2014';
    const liveShares = sim.valid ? `${sharesFmt(sim.shares)} shares` : 'no valid trade';
    V['sum.current.amount'] = liveAmount;
    V['sum.current.shares'] = liveShares;
    V['sum.stale.amount'] = liveAmount;
    V['sum.stale.shares'] = liveShares;
    V['sum.stale.notice'] = staleNotice(M);

    buildRecordValues(V, S.record || NIL_REC);

    /* ---- compact strip ---- */
    V['strip.amount'] = money0(sim.spent);
    V['strip.shares'] = sharesFmt(sim.shares);
    V['strip.nvda.pct'] = pct2(nvdaAfter.pct);
    V['strip.nvda.pill'] = nvdaCheck.status === 'cap-breach' ? { cls: 'breach', text: 'Breach' } : { cls: 'ok', text: 'OK' };
    V['strip.tech.pct'] = pct2(techAfter.pct);
    V['strip.tech.pill'] = techAfter.over ? { cls: 'breach', text: 'Breach' } : { cls: 'ok', text: 'OK' };
    V['strip.cash'] = money0(sim.funding.remaining);

    return V;
  }

  /* ---- Freshness wording ---- */
  const DIFF_LABEL = {
    stock: 'the stock', amount: 'the amount', shares: 'the share count',
    irmBasis: 'the Iron Mountain basis', 'irmBasis.id': 'the Iron Mountain method',
    irmReviewed: 'the Iron Mountain confirmation',
    claim: 'the claims-check status', 'claim.text': 'the checked text',
    'claim.matched': 'the matched-statement count', 'claim.direct': 'the direct-support count',
    'claim.partial': 'the partial-support count', 'claim.unassessed': 'the unassessed count',
    'claim.notChecked': 'the not-checked count',
  };
  function diffText(diffs) {
    const fmt = (field, v) => {
      if (v === null || v === undefined || v === '') return 'none';
      if (field === 'amount') return money0(v);
      if (field === 'shares') return sharesFmt(v);
      if (field === 'irmBasis') return pctT((v || 0) * 100);
      if (field === 'irmBasis.id') return basisLabel(v);
      if (field.indexOf('rules.') === 0) return numRaw(v) + '%';
      return String(v);
    };
    return (diffs || []).map(d => {
      const isRule = d.field.indexOf('rules.') === 0;
      const label = isRule ? (RULE_LABEL[d.field.slice(6)] || d.field) : (DIFF_LABEL[d.field] || d.field);
      // the checked text is compared as a whole, so only the fact that it differs is reported
      if (d.field === 'claim.text') return `${label} (different text now)`;
      return `${label} (${fmt(d.field, d.current)} now, ${fmt(d.field, d.saved)} saved)`;
    }).join('; ');
  }

  // An unusable live plan is reported as such, rather than as a list of fields
  // that "changed" only because there is no plan to compare against.
  function staleNotice(M) {
    const unchanged = 'the current plan matches this saved record.';
    if (!S.record) return unchanged;
    if (!M.valid) {
      // first sentence only: the inline field message carries the full detail
      const issue = S.stockId
        ? lowerFirst(String(M.amountError || 'This plan is not a valid trade.').split(/\.\s|\.$/)[0])
        : 'no stock is selected';
      return `${issue}, so this saved record cannot be matched against a live plan. The saved content, timestamp and charts below are unchanged.`;
    }
    if (!M.fresh.outdated) return unchanged;
    // a different checked text already explains any count difference it caused
    const diffs = M.fresh.diffs.some(d => d.field === 'claim.text')
      ? M.fresh.diffs.filter(d => d.field.indexOf('claim.') !== 0 || d.field === 'claim.text')
      : M.fresh.diffs;
    return `${diffText(diffs)}. The saved content, timestamp and charts below are unchanged.`;
  }

  /* ---- View 03 saved content: built exclusively from the snapshot ---- */
  function buildRecordValues(V, rec) {
    const total = BASE.total;
    const companies = BASE.companies;
    const corpus = DATA.content || {};
    const docs = corpus.documents || {};
    const tId = BASE.target.id;
    const tShort = companies[tId] || (corpus.targetText || {}).name || BASE.target.name;
    const linkId = BASE.linkId;
    const linkShort = companies[linkId] || linkId;
    const bases = (BASE.irm && BASE.irm.bases) || [];
    const revShare = BASE.linkRevenueShare || 0;
    const rules = rec.rules;
    const before = rec.before, after = rec.after;
    const nvdaBefore = before.companies[tId], nvdaAfter = after.companies[tId];
    const nvdaCheck = (rec.checks.companies || []).find(c => c.id === tId) || { status: 'ok', overPts: 0 };
    const techBefore = before.tech, techAfter = after.tech;
    const allocB = before.allocation, allocA = after.allocation;
    const funding = rec.funding;
    const adoptedShare = rec.irmBasis.share;
    const outcomes = rec.checks.outcomeList || [];
    // the frozen outcomes of this record only: a later live plan cannot reach them
    const breaches = outcomes.filter(o => o.kind === 'cap-breach');
    const deviations = outcomes.filter(o => o.kind === 'target-deviation');
    // Iron Mountain's own slice of the technology bar, taken from the basis frozen in
    // this record. At 0% nothing is counted, so the slice is drawn instead as a dashed
    // outline of the disclosed potential and labelled as not counted.
    const irmCounted = adoptedShare > 0 && techBefore.linkApplied > 0;
    const irmValue = irmCounted ? techBefore.linkApplied : techBefore.linkValue * revShare;
    const irmPts = total > 0 ? irmValue / total * 100 : 0;
    const irmBasisNote = rec.irmBasis.id === 'custom'
      ? 'your chosen share'
      : `${(((BASE.irm || {}).facts) || {}).period || 'disclosed'} revenue share`;
    const nvdaScaleMax = scaleEnd(CMP_SCALE, rules.issuerPct * 1.5, nvdaBefore.pct * 1.1, nvdaAfter.pct * 1.1);
    // the outlined potential sits outside the counted total, so it can need more scale
    const recTechScaleMax = scaleEnd(TECH_SCALE, rules.techPct * 1.1, techBefore.pct * 1.1,
      (techAfter.pct + (irmCounted ? 0 : irmPts)) * 1.1);

    V['sum.savedAt'] = rec.savedAt ? `Saved ${rec.savedAt}` : 'Not saved yet';
    V['sum.action'] = `Buy ${rec.plan.stockId || tId} · ${rec.plan.name || tShort}`;
    V['sum.amount'] = money0(rec.plan.amount);
    V['sum.shares'] = `${sharesFmt(rec.plan.shares)} shares @ ${moneyRaw(rec.plan.price)}`;
    V['sum.pill.check'] = { cls: checkCls(breaches, deviations), text: `Trade check: ${checkPhrase(breaches, deviations)}` };
    V['sum.breaches'] = breaches.length > 1 ? breaches.map(o => ({ text: breachLine(o) })) : [];
    V['sum.pill.funding'] = funding.ok ? { cls: 'ok', text: 'Fundable from cash' } : { cls: 'breach', text: 'Not fundable from cash' };
    V['sum.pill.irm'] = {
      cls: rec.irmBasis.reviewed ? 'muted' : 'warn',
      text: `IRM basis: ${pctT(adoptedShare * 100)} · ${rec.irmBasis.reviewed ? 'applied' : 'not counted yet'}`,
    };
    V['sum.frozenHint'] = `Frozen at save time. The charts below reflect this saved ${money0(rec.plan.amount)} trade, before and after it.`;

    const cl = rec.claim;
    if (cl.ran) {
      const c = cl.counts || {};
      const ret = cl.retrieval || {};
      V['sum.cc.overall'] = cl.answer && cl.answer.applicable
        ? cl.answer.text
        : 'No scripted overall finding applies to this text.';
      V['sum.cc.counts'] = `${plural(c.matched || 0, 'matched statement')} · ${c.direct || 0} direct · ${c.partial || 0} partial · ${plural(c.unassessed || 0, 'unassessed passage')} · ${plural((ret.docs || []).length, 'reference doc')} · ${ret.passages || 0} passages checked`;
      V['sum.cc.rows'] = cl.statements.map(m => ({
        quoteText: quote(m.quote),
        verdictPill: VERDICT[m.verdict] || { cls: 'partial', text: m.verdict },
        finding: m.found,
        gaps: lowerFirst((m.gaps || []).join(' ')),
        links: (m.evidence || []).map(e => ({ text: `${evLinkLabel(e)} \u2197`, url: evUrl(e) })),
        evidence: (m.evidence || []).map(e => ({ head: `${shortDoc(e.document)} · ${e.loc}:`, par: e.paraphrase })),
      }));
      const firstUnassessed = cl.unassessed[0];
      V['sum.cc.unassessedCls'] = cl.unassessed.length ? 'cc-unassessed' : 'cc-unassessed hidden';
      V['sum.cc.unassessed.quote'] = firstUnassessed ? quote(firstUnassessed.quote) : '\u2014';
      V['sum.cc.unassessed.note'] = (firstUnassessed ? `${firstUnassessed.why} ` : '') +
        'An unassessed statement is not declared false \u2014 it simply has no assessed evidence.';
    } else {
      V['sum.cc.overall'] = '';
      V['sum.cc.counts'] = '';
      V['sum.cc.rows'] = [];
      V['sum.cc.unassessedCls'] = 'cc-unassessed hidden';
      V['sum.cc.unassessed.quote'] = '\u2014';
      V['sum.cc.unassessed.note'] = 'An unassessed statement is not declared false \u2014 it simply has no assessed evidence.';
    }

    /* charts */
    V['sum.chart.nvda.title'] = `${tShort} exposure`;
    V['sum.chart.nvda.cap'] = `cap ${pctT(rules.issuerPct)}`;
    V['sum.chart.nvda.capLeft'] = onScale(rules.issuerPct, nvdaScaleMax, 2);
    V['sum.chart.nvda.before.etfW'] = onScale(nvdaBefore.etf / total * 100, nvdaScaleMax, 2);
    V['sum.chart.nvda.before.val'] = pct2(nvdaBefore.pct);
    V['sum.chart.nvda.after.newW'] = onScale(nvdaAfter.purchase / total * 100, nvdaScaleMax, 2);
    V['sum.chart.nvda.after.val'] = pct2(nvdaAfter.pct);
    const nvdaBreach = nvdaCheck.status === 'cap-breach';
    V['sum.chart.nvda.after.valCls'] = 'chart-val' + (nvdaBreach ? ' breach-text' : '');
    V['sum.chart.nvda.labelCls'] = nvdaBreach ? 'breach-label' : 'ok-label';
    V['sum.chart.nvda.breachBold'] = nvdaBreach
      ? `Exceeds the ${pctT(rules.issuerPct)} cap by ${dp(nvdaCheck.overPts, 2)} pts.`
      : `Within the ${pctT(rules.issuerPct)} cap.`;
    V['sum.chart.nvda.breachRest'] = `After = ${money0(nvdaBefore.etf)} already held via ETFs + ${money0(rec.plan.spent)} new purchase.`;
    V['sum.chart.nvda.lg.etf'] = `Held via ETFs · ${money0(nvdaBefore.etf)}`;
    V['sum.chart.nvda.lg.new'] = `New purchase · ${money0(rec.plan.spent)}`;
    V['sum.chart.nvda.lg.cap'] = `${pctT(rules.issuerPct)} cap`;
    V['sum.chart.tech.title'] = 'Technology exposure';
    V['sum.chart.tech.cap'] = `cap ${pctT(rules.techPct)}`;
    V['sum.chart.tech.capLeft'] = onScale(rules.techPct, recTechScaleMax, 1);
    V['sum.chart.tech.before.etfW'] = onScale(techBefore.formal / total * 100, recTechScaleMax, 2);
    V['sum.chart.tech.irmCls'] = irmCounted ? 'seg irm' : 'seg irm potential';
    V['sum.chart.tech.irmW'] = onScale(irmPts, recTechScaleMax, 2);
    V['sum.chart.tech.before.val'] = pct2(techBefore.pct);
    V['sum.chart.tech.after.newW'] = onScale((techAfter.pct - techBefore.pct), recTechScaleMax, 2);
    V['sum.chart.tech.after.val'] = pct2(techAfter.pct);
    V['sum.chart.tech.labelCls'] = techAfter.over ? 'breach-label' : 'ok-label';
    V['sum.chart.tech.ok'] = (techAfter.over
      ? `Exceeds the ${pctT(rules.techPct)} cap by ${dp(techAfter.pct - rules.techPct, 2)} pts.`
      : `Within the ${pctT(rules.techPct)} cap.`)
      + (irmCounted
        ? ` Includes ${pct2(adoptedShare * 100)} of ${linkShort} (${irmBasisNote}).`
        : ` ${linkShort} is not counted \u2014 the basis saved with this record is ${pctT(adoptedShare * 100)}.`);
    V['sum.chart.tech.lg.irmCls'] = irmCounted ? 'sw irm' : 'sw irm potential';
    V['sum.chart.tech.lg.irm'] = irmCounted
      ? `${linkShort} counted \u00b7 ${pct2(adoptedShare * 100)} of holding \u00b7 ${money0(techBefore.linkApplied)}`
      : `${linkShort} \u00b7 not counted`;
    V['sum.chart.tech.lg.cap'] = `${pctT(rules.techPct)} cap`;
    V['sum.ba.cash.before'] = money0(funding.availableCash);
    V['sum.ba.cash.after'] = money0(funding.remaining);
    V['sum.ba.equity.before'] = pct1(allocB.equity.pct);
    V['sum.ba.equity.after'] = pct1(allocA.equity.pct);

    /* supporting record */
    V['sum.sup.rules.issuer'] = pctT(rules.issuerPct);
    V['sum.sup.rules.tech'] = pctT(rules.techPct);
    V['sum.sup.rules.equity'] = `${rules.eqMin}\u2013${rules.eqMax}%`;
    V['sum.sup.rules.bonds'] = `${rules.fiMin}\u2013${rules.fiMax}%`;
    V['sum.sup.irm.adopted'] = `${basisLabel(rec.irmBasis.id)} · ${pctT(adoptedShare * 100)}${rec.irmBasis.reviewed ? '' : ' · not counted yet'}`;
    const notAdopted = bases.filter(b => b.id !== 'custom' && b.id !== rec.irmBasis.id);
    V['sum.sup.irm.notAdopted'] = notAdopted.length
      ? notAdopted.map(b => `${b.kind || b.label} · ${b.id === 'revenue' ? '~' + pct2((b.share || revShare) * 100) : pctT((b.share || 0) * 100)}`).join(' · ')
      : 'None of the supplied bases';
    const c = cl.ran ? cl.counts : null;
    V['sum.sup.claims.matched'] = c ? `${c.matched} · ${c.direct} direct, ${c.partial} partial` : 'Not checked when saved';
    V['sum.sup.claims.unassessed'] = c ? plural(c.unassessed, 'passage') : '\u2014';
    V['sum.sup.sources.docs'] = ((cl.retrieval && cl.retrieval.docs) || []).map(k => shortDoc(docs[k])).join(' · ') +
      ` · ${linkShort} ${((BASE.irm || {}).facts || {}).period || ''}`.trim();
    V['sum.sup.sources.method'] = 'Preset matching, not live research';
  }

  /* ===== Rendering ===== */

  const REGIONS = [
    ['connect', '#view-00'],
    ['plan', '.trade-plan'],
    ['portfolio', '.portfolio-overview'],
    ['claims', '#view-01'],
    ['impact', '#view-02'],
    ['strip', '#view-03 .current-strip'],
    ['record', '#view-03 .saved-decision'],
    ['compact', '.compact-strip'],
    ['footer', '.app-footer'],
  ];
  const ALL_REGIONS = REGIONS.map(r => r[0]);
  const TRADE_REGIONS = ['plan', 'portfolio', 'impact', 'strip', 'compact'];
  const IRM_REGIONS = ['portfolio', 'impact', 'strip', 'compact'];

  function setOne(list, val) {
    list.forEach(c => { if (c !== val) body.classList.remove(c); });
    body.classList.add(val);
  }

  function applyState(M) {
    setOne(['v00', 'v01', 'v02', 'v03'], S.view);
    setOne(['cn-idle', 'cn-running', 'cn-done', 'cn-failed'], 'cn-' + S.connPhase);
    setOne(['sel-none', 'sel-stock'], S.stockId ? 'sel-stock' : 'sel-none');
    setOne(['st-empty', 'st-pop'], M.valid ? 'st-pop' : 'st-empty');
    setOne(['plan-open', 'plan-closed'], S.planOpen ? 'plan-open' : 'plan-closed');
    setOne(['pf-collapsed', 'pf-expanded'], S.pfExpanded ? 'pf-expanded' : 'pf-collapsed');
    setOne(['pv-before', 'pv-after'], M.perspective);
    setOne(['irm-pending', 'irm-applied'], S.irmAdopted.reviewed ? 'irm-applied' : 'irm-pending');
    setOne(['ck-none', 'ck-done'], S.claimResult ? 'ck-done' : 'ck-none');
    setOne(['rec-none', 'rec-saved'], S.record ? 'rec-saved' : 'rec-none');
    setOne(['sum-current', 'sum-outdated'], (S.record && M.fresh.outdated) ? 'sum-outdated' : 'sum-current');
    setOne(['claim-checked', 'claim-unchecked'], (S.record && S.record.claim.ran) ? 'claim-checked' : 'claim-unchecked');
  }

  // Control state that the value binder does not express (classes, disabled flags).
  function syncControls(M) {
    document.querySelectorAll('.nav-step').forEach(s => s.classList.toggle('on', s.dataset.goto === S.view));
    document.querySelectorAll('[data-pf-tab]').forEach(t => t.classList.toggle('on', t.dataset.pfTab === S.pfTab));
    document.querySelectorAll('[data-pf-panel]').forEach(p => p.classList.toggle('on', p.dataset.pfPanel === S.pfTab));

    document.querySelectorAll('.ba-toggle button').forEach(b => {
      const isAfter = b.dataset.ba === 'pv-after';
      b.disabled = isAfter && !M.valid;
      b.title = b.disabled ? 'After is unavailable until there is a valid trade — choose a stock and enter a fundable amount.' : '';
      b.classList.toggle('on', b.dataset.ba === M.perspective);
    });

    const ed = document.querySelector('[data-rules-editor]');
    if (ed) { ed.classList.toggle('open', S.rulesOpen); ed.classList.toggle('is-draft', S.rulesOpen); }

    const sel = document.getElementById('stock-select');
    if (sel && sel.value !== S.stockId) sel.value = S.stockId;
    const amt = document.getElementById('amount');
    const sl = document.getElementById('amount-slider');
    if (amt) amt.disabled = !S.stockId;
    if (sl) sl.disabled = !S.stockId;

    document.querySelectorAll('input[name="irm-basis"]').forEach(r => { r.checked = r.dataset.irm === S.irmCandidate.id; });

    const ta = document.getElementById('claim-text');
    if (ta && ta.value !== S.claimText) ta.value = S.claimText;
    const head = document.querySelector('[data-sample-head]');
    if (head) head.hidden = !isSampleText(S.claimText);
    const find = document.querySelector('[data-action="find-evidence"]');
    if (find) {
      find.disabled = !DATA || S.claimRunning || !String(S.claimText || '').trim() ||
        !!(S.claimResult && S.claimResult.input === S.claimText);
    }

    // The Save button is only rendered while there is no record; once one exists the
    // card shows the "Saved · view in Decision summary" entry instead, so nothing
    // greys out without saying why.
    const save = document.querySelector('[data-action="save-summary"]');
    if (save) save.disabled = !M.valid || !M.sim.funding.ok;
    const upd = document.querySelector('[data-action="update-summary"]');
    if (upd) upd.disabled = !S.record || !M.fresh.outdated || !M.valid;

    const conn = document.querySelector('[data-action="connect-account"]');
    if (conn) conn.disabled = S.connPhase === 'running' || S.connPhase === 'done';

    syncCue(M);
    updateStripNow();
  }

  /* ===== Guidance: one cue, plus a few short beats =====
     The cue is one soft ring around the control that continues the demo journey from
     wherever the user actually happens to be. It is derived from live state on every
     render, so a step that is finished, skipped, hidden, disabled or folded away is
     never pulsed.

     A beat is the presentation around a result that has already been calculated and
     already painted: a short reading pause, at most one slow scroll, and a brief
     emphasis on a heading. Beats never click, never select a basis, never apply a
     rules draft, never adopt, never save and never update — those stay the user's own
     explicit actions. Any wheel, touch, pointer or key input stops an automatic
     scroll where it is, and under `prefers-reduced-motion` nothing moves at all.

     Nothing here can delay a calculation or read as the machine working: every pause
     starts after the render that produced the result, and the cue is silent while the
     import or a claims check is genuinely running. */

  const READ_PAUSE = 1600;    // ① the findings stay put before the page offers to move
  const REVIEW_PAUSE = 1500;  // ② the impact is read before the Iron Mountain walk starts
  const SPOT_MS = 2600;       // one emphasis; must match the .spotlight animation length
  const SCROLL_MS = 2000;     // slow enough to read the findings while they pass

  const CLAIMS_NEXT = '#view-01 .view-footer [data-goto="v02"]';
  const IMPACT_NEXT = '#view-02 .view-footer [data-goto="v03"]';

  let cueEl = null;
  let spotEls = [];
  let guideBusy = false;       // a beat is in flight, so nothing is pulsed meanwhile
  let guideTimers = [];
  let scrollRaf = 0;
  let scrollDone = null;
  let scrollingByGuide = false;
  let userTookOver = false;    // the user moved the page, so no beat may move it again

  const reduceMotion = () =>
    !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function after(ms, fn) {
    const gen = generation;
    const t = setTimeout(() => {
      guideTimers = guideTimers.filter(x => x !== t);
      if (gen !== generation) return;   // Reset won
      fn();
    }, ms);
    guideTimers.push(t);
  }

  // The sticky nav covers whatever sits at the very top of the viewport, so a scroll
  // target is parked just below it — the same offset the nav's own jump uses.
  function navOffset() {
    const nav = document.querySelector('.main-nav');
    return nav && nav.getClientRects().length ? nav.offsetHeight + 12 : 12;
  }

  function fitsInView(el) {
    const r = el.getBoundingClientRect();
    return r.top >= navOffset() - 4 && r.bottom <= window.innerHeight - 8;
  }

  function clearSpots() {
    spotEls.forEach(el => el.classList.remove('spotlight'));
    spotEls = [];
  }

  function spotlight(sel) {
    const el = document.querySelector(sel);
    if (!el || !el.getClientRects().length) return;
    el.classList.add('spotlight');
    if (spotEls.indexOf(el) < 0) spotEls.push(el);
    after(SPOT_MS, () => {
      el.classList.remove('spotlight');
      spotEls = spotEls.filter(x => x !== el);
    });
  }

  function stopScroll(cancelled) {
    if (scrollRaf) { cancelAnimationFrame(scrollRaf); scrollRaf = 0; }
    const done = scrollDone;
    scrollDone = null;
    scrollingByGuide = false;
    if (done) done(cancelled);
  }

  // One slow ease towards the target. Skipped when the target is already readable,
  // when the user has taken over the page, and when reduced motion is asked for.
  function gentleScrollTo(sel, done) {
    const el = document.querySelector(sel);
    if (!el || !el.getClientRects().length || reduceMotion() || userTookOver || fitsInView(el)) {
      done(false);
      return;
    }
    const from = window.scrollY;
    const to = Math.max(0, Math.round(el.getBoundingClientRect().top + from - navOffset()));
    if (Math.abs(to - from) < 4) { done(false); return; }
    const t0 = Date.now();
    scrollingByGuide = true;
    scrollDone = done;
    const step = () => {
      const p = Math.min(1, (Date.now() - t0) / SCROLL_MS);
      const e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      window.scrollTo(0, Math.round(from + (to - from) * e));
      if (p < 1) scrollRaf = requestAnimationFrame(step);
      else { scrollRaf = 0; stopScroll(false); }
    };
    scrollRaf = requestAnimationFrame(step);
  }

  // Reset, and anything else that abandons pending work, drops the whole presentation.
  function cancelGuidance() {
    guideTimers.forEach(clearTimeout);
    guideTimers = [];
    if (scrollRaf) { cancelAnimationFrame(scrollRaf); scrollRaf = 0; }
    scrollDone = null;
    scrollingByGuide = false;
    userTookOver = false;
    clearSpots();
    guideBusy = false;
  }

  // ① Path 1: the findings are on screen, so give them a moment, then walk the page
  // down through them to the one button that leaves the claims.
  function beatClaims() {
    if (guideBusy || S.claimsGuided || S.view !== 'v01' || S.claimRunning) return;
    if (!(S.claimResult && S.claimResult.input === S.claimText)) return;
    guideBusy = true;
    userTookOver = false;
    after(READ_PAUSE, () => {
      if (S.view !== 'v01' || S.claimRunning || !(S.claimResult && S.claimResult.input === S.claimText)) {
        guideBusy = false; syncCue(LAST); return;
      }
      gentleScrollTo(CLAIMS_NEXT, () => {
        S.claimsGuided = true;
        guideBusy = false;
        syncCue(LAST);
      });
    });
  }

  // ② Path 2: the impact has been read, so bring Business connections into view and
  // say why Iron Mountain is on the page at all — its heading and its disclosure.
  function beatImpact(M) {
    if (guideBusy || S.impactGuided || S.view !== 'v02' || S.record || !M.valid) return;
    guideBusy = true;
    userTookOver = false;
    after(REVIEW_PAUSE, () => {
      if (S.view !== 'v02' || S.record || !LAST || !LAST.valid) { guideBusy = false; syncCue(LAST); return; }
      gentleScrollTo('.irm-card', () => {
        if (S.view !== 'v02') { guideBusy = false; syncCue(LAST); return; }
        spotlight('.irm-card .card-title');
        spotlight('.irm-disclosure');
        after(SPOT_MS, () => {
          S.impactGuided = true;
          S.irmIntroDone = true;
          guideBusy = false;
          syncCue(LAST);
        });
      });
    });
  }

  // ② Path 2: an explicit Apply has landed. Hold on the confirmation and the share it
  // changed, then move down to the stress scenarios — never straight to Save.
  function beatApplied() {
    if (guideBusy || S.irmAppliedDone || S.view !== 'v02' || !S.irmAdopted.reviewed) return;
    guideBusy = true;
    userTookOver = false;
    spotlight('.irm-card .apply-note');
    spotlight('.irm-card .irm-current');
    after(SPOT_MS, () => {
      if (S.view !== 'v02') { guideBusy = false; syncCue(LAST); return; }
      gentleScrollTo('.stress-card-wrap', () => {
        if (S.view !== 'v02') { guideBusy = false; syncCue(LAST); return; }
        spotlight('.stress-card-wrap .card-title');
        after(SPOT_MS, () => {
          S.irmAppliedDone = true;
          S.stressSeen = true;
          guideBusy = false;
          syncCue(LAST);
        });
      });
    });
  }

  // ③ Summary path: point once at what actually differs before offering Update.
  function beatOutdated(M) {
    if (guideBusy || S.outdatedSpotted || S.view !== 'v03') return;
    if (!S.record || !M.fresh.outdated) return;
    S.outdatedSpotted = true;
    guideBusy = true;
    userTookOver = false;
    gentleScrollTo('.outdated-notice', () => {
      if (S.view !== 'v03') { guideBusy = false; syncCue(LAST); return; }
      spotlight('.outdated-notice');
      after(SPOT_MS, () => { guideBusy = false; syncCue(LAST); });
    });
  }

  function nextCueSelector(M) {
    if (S.view === 'v00') {
      if (S.connPhase === 'idle') return '[data-action="connect-account"]';
      if (S.connPhase === 'failed') return '[data-action="connect-retry"]';
      return null;                                  // running or done: no cue
    }
    if (S.view === 'v01') {
      // Path 1 stays on the claims. The plan rail and the top navigation are
      // deliberately never pulsed here, so nothing pulls the user off the findings.
      if (S.claimRunning) return null;
      if (!String(S.claimText || '').trim()) return '[data-action="load-sample"]';
      if (!(S.claimResult && S.claimResult.input === S.claimText)) return '[data-action="find-evidence"]';
      return S.claimsGuided ? CLAIMS_NEXT : null;   // reading pause: nothing to press yet
    }
    if (S.view === 'v02') {
      // Path 2: choose the stock, type any amount, then read the three cards in order.
      if (!S.stockId) return '#stock-select';
      if (!M.valid || !M.sim.funding.ok) return '#amount';
      if (!S.record) {
        if (!S.impactGuided) return null;           // the impact is still being read
        // The basis stays optional: the FY2025 revenue share is suggested only until
        // the user picks one for themselves — including the formal 0%. Choosing is not
        // applying, so an unapplied choice is answered with Apply, and reaching the
        // stress scenarios by hand ends the walk and offers Save.
        if (!S.stressSeen && !S.irmAdopted.reviewed) {
          return S.irmPicked
            ? '[data-action="adopt-basis"]'
            : 'input[name="irm-basis"][data-irm="revenue"]';
        }
        return '[data-action="save-summary"]';
      }
      if (M.fresh.outdated) return IMPACT_NEXT;
      // straight after saving, the way on is to look at the record; once it has been
      // seen, the journey's last turn is to revise the amount by hand
      return S.summaryViewed ? '#amount' : '.save-card [data-goto="v03"]';
    }
    if (!S.record) return '.only-rec-none [data-goto="v02"]';
    if (M.fresh.outdated) return '[data-action="update-summary"]';
    if (!S.summaryUpdated) return '.current-strip [data-goto="v02"]';
    return '[data-action="reset"]';
  }

  // A control the user cannot see or cannot use gets no ring: that is what keeps the
  // cue honest when a panel is folded, a view is hidden or a button is disabled.
  function cueTarget(sel) {
    if (!sel) return null;
    const el = document.querySelector(sel);
    if (!el || el.disabled) return null;
    // a radio is reached through its label, and the label is what the ring should sit on
    const box = el.type === 'radio' && el.closest('label') ? el.closest('label') : el;
    if (box.disabled || !box.getClientRects().length) return null;
    if (getComputedStyle(box).visibility === 'hidden') return null;
    return box;
  }

  function syncCue(M) {
    // while the narrow-screen scrim blocks the page there is nothing to guide to
    const scrim = document.querySelector('.guide-scrim');
    const blocked = !!(scrim && getComputedStyle(scrim).display !== 'none');
    if (M && !blocked) { beatClaims(); beatImpact(M); beatApplied(); beatOutdated(M); }
    const next = (blocked || guideBusy) ? null : cueTarget(M ? nextCueSelector(M) : null);
    if (cueEl && cueEl !== next) cueEl.classList.remove('cue-next');
    if (next) next.classList.add('cue-next');
    cueEl = next;
  }

  function render(names) {
    if (!DATA || !S) return;
    const M = computeModel();
    LAST = M;
    const V = buildValues(M);
    applyState(M);
    const want = names ? new Set(names) : null;
    const touched = [];
    REGIONS.forEach(([name, sel]) => {
      if (want && !want.has(name)) return;
      const el = document.querySelector(sel);
      if (el) { bind(el, V, null); touched.push(el); }
    });
    syncControls(M);
    // bind() always writes the English source; the language layer translates what it
    // just wrote, so a re-render can never leave a region half-translated.
    if (I18N.getLang() === 'zh') {
      touched.forEach(el => I18N.translateTree(el));
      // syncControls() writes the before/after tooltip directly, and the render that
      // changed it may not have touched the portfolio region it lives in.
      document.querySelectorAll('.ba-toggle button').forEach(el => I18N.translateTree(el));
    }
    window.PTLValues = V;
    window.PTLDebug = { data: DATA, state: M.state, model: M, S, V, activity: ACT, cancelPendingWork };
  }

  /* ===== Compact strip: scroll condition ===== */

  function stripShouldShow() {
    if (!LAST || S.view !== 'v02' || !S.pfExpanded || !LAST.valid) return false;
    const panel = document.querySelector('.pf-details');
    if (!panel) return false;
    return panel.getBoundingClientRect().bottom <= 0;
  }
  function updateStripNow() {
    body.classList.toggle('strip-on', stripShouldShow());
  }
  // One rect read plus a class toggle per scroll event: cheap enough to do inline,
  // and it does not depend on animation frames (which are paused in a hidden tab).
  function onScrollOrResize() {
    if (!DATA || !S) return;
    if (!scrollingByGuide) {
      // The page moved because the user moved it, so no beat may move it again.
      userTookOver = true;
      if (scrollRaf || scrollDone) stopScroll(true);
    }
    updateStripNow();
    // Reaching the stress scenarios by hand ends the Iron Mountain walk. The basis is
    // optional, so scrolling past it must still let the journey continue to Save.
    if (scrollingByGuide || S.view !== 'v02' || S.stressSeen || !S.impactGuided) return;
    const stress = document.querySelector('.stress-card-wrap');
    if (!stress || !stress.getClientRects().length) return;
    if (stress.getBoundingClientRect().top > navOffset() + 4) return;
    S.stressSeen = true;
    syncCue(LAST);
  }

  /* ===== Agent activity (Guide drawer · in memory only) ===== */

  // One group per operation the user actually triggered. Each group carries its own
  // steps, and every step names the role that handled it, so a single group can mix
  // roles. Nothing is prefilled, no step is recorded for work that did not happen,
  // and re-rendering, opening the drawer or switching views never adds an entry.
  let ACT = [];
  let actSeq = 0;
  let guideOpen = false;
  let guideTab = 'activity';

  const ROLE = {
    human: { cls: 'role human', label: 'Human' },
    data: { cls: 'role data', label: 'Data' },
    code: { cls: 'role code', label: 'Code' },
    llm: { cls: 'role llm', label: 'LLM' },
  };
  // Processing status only. What the work *found* is the separate result pill, so a
  // calculation that completed and then found a breach says both.
  const STATUS_PILL = {
    running: { cls: 'muted', text: 'Running' },
    done: { cls: 'ok', text: 'Completed' },
    failed: { cls: 'breach', text: 'Failed' },
    cancelled: { cls: 'warn', text: 'Cancelled' },
  };
  const actStamp = d => { const p = n => String(n).padStart(2, '0'); return `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`; };
  // A per-step processing label, deliberately quieter than the group's result pill so
  // "this step finished" never reads as "the trade passed".
  const STEP_STATUS = {
    queued: { cls: 'act-st queued', label: 'Queued' },
    running: { cls: 'act-st running', label: 'Running' },
    done: { cls: 'act-st done', label: 'Done' },
    scripted: { cls: 'act-st scripted', label: 'Scripted' },
    failed: { cls: 'act-st failed', label: 'Failed' },
    cancelled: { cls: 'act-st cancelled', label: 'Cancelled' },
  };
  const actStep = (role, text, result, extra) => Object.assign({
    role: ROLE[role].label, roleCls: ROLE[role].cls, text, result: result || '',
    status: 'done', links: [],
  }, extra || {});
  const wordCount = t => String(t == null ? '' : t).trim().split(/\s+/).filter(Boolean).length;

  function tradeOutcome(M) {
    if (!M || !M.valid) return { cls: 'muted', text: 'No valid trade' };
    return { cls: checkCls(M.checks.breaches, M.checks.deviations), text: capFirst(checkPhrase(M.checks.breaches, M.checks.deviations)) };
  }

  // The concrete finding behind a trade check, in the same words the banner uses.
  function outcomeDetail(M) {
    const b = M.checks.breaches, d = M.checks.deviations;
    if (b.length) {
      return b.map(o => o.scope === 'tech'
        ? `technology-related exposure ${pct2(o.value)} over the ${pctT(o.limit)} cap`
        : `${o.name} ${pct2(o.value)} over the ${pctT(o.limit)} company cap`).join('; ')
        + ` · ${money0(M.sim.funding.remaining)} cash left`;
    }
    if (d.length) return `${d.map(x => x.name).join(' and ')} would leave the target range`;
    return `every cap and allocation target stays satisfied · ${money0(M.sim.funding.remaining)} cash left`;
  }

  function addGroup(g) {
    ACT.forEach(a => { a.open = false; });        // the newest group is the open one
    ACT.unshift(Object.assign({
      id: 'act' + (++actSeq), at: new Date(), open: true,
      kind: 'event', status: 'done', result: null, hist: '', scripted: false, steps: [],
    }, g));
    renderActivity();
    return ACT[0];
  }

  // Earlier groups keep the results they produced; only a short label is added.
  function markHistorical(kind, label, except) {
    let touched = false;
    ACT.forEach(a => { if (a.kind === kind && a !== except && !a.hist) { a.hist = label; touched = true; } });
    if (touched) renderActivity();
  }

  function renderActivity() {
    const el = document.getElementById('gd-activity');
    if (!el) return;
    bind(el, {
      'act.emptyCls': ACT.length ? 'act-empty hidden' : 'act-empty',
      'act.listCls': ACT.length ? 'act-list' : 'act-list hidden',
      'act.groups': ACT.map(g => ({
        title: g.title,
        time: actStamp(g.at),
        statusPill: STATUS_PILL[g.status] || STATUS_PILL.done,
        resultPill: g.result || { cls: 'muted', text: 'No result' },
        scriptedCls: g.scripted ? 'act-scripted' : 'act-scripted hidden',
        hist: g.hist || '',
        histCls: g.hist ? 'act-hist' : 'act-hist hidden',
        steps: g.steps.map(s => {
          const st = STEP_STATUS[s.status] || STEP_STATUS.done;
          return Object.assign({}, s, {
            status: st.label,
            statusCls: st.cls,
            linksCls: (s.links && s.links.length) ? 'act-step-links' : 'act-step-links hidden',
          });
        }),
      })),
    }, null);
    // `open` is a boolean attribute the value binder cannot express
    Array.prototype.forEach.call(el.querySelectorAll('.act-group'), (d, i) => { d.open = !!(ACT[i] && ACT[i].open); });
    const badge = document.getElementById('act-count');
    if (badge) { badge.textContent = String(ACT.length); badge.hidden = ACT.length === 0; }
    if (I18N.getLang() === 'zh') I18N.translateTree(el);
  }

  function toggleGuide() {
    guideOpen = !guideOpen;
    body.classList.toggle('guide-open', guideOpen);
    const btn = document.querySelector('[data-action="toggle-guide"][aria-expanded]');
    if (btn) btn.setAttribute('aria-expanded', String(guideOpen));
    const el = document.getElementById('guide-drawer');
    if (el) el.setAttribute('aria-hidden', String(!guideOpen));
    if (guideOpen) renderActivity();
    if (LAST) syncCue(LAST);        // the narrow-screen scrim decides whether a cue is shown at all
  }

  /* ---- Help and methods: the drawer's second panel ----
     One shared panel for the consolidated small print. A contextual help link
     anywhere on the page opens this same drawer at the relevant topic; opening or
     closing it never re-renders the plan, the results or the saved record. */
  function setGuideTab(tab) {
    guideTab = tab === 'help' ? 'help' : 'activity';
    body.classList.toggle('gd-help', guideTab === 'help');
    body.classList.toggle('gd-activity', guideTab !== 'help');
    document.querySelectorAll('.gd-tab').forEach(b => {
      const on = b.dataset.gdTab === guideTab;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', String(on));
    });
    if (guideTab === 'help') renderHelp();
  }

  function openGuide(tab, topic) {
    setGuideTab(tab);
    if (!guideOpen) toggleGuide();
    if (tab === 'help') showHelpTopic(topic);
  }

  // Scrolls inside the drawer body only, so the analysis beneath keeps its place.
  // The header's Help entry names no topic and simply starts at the top.
  function showHelpTopic(id) {
    const pane = document.querySelector('.gd-body');
    if (!pane) return;
    document.querySelectorAll('.hm-flash').forEach(el => el.classList.remove('hm-flash'));
    const el = id && document.getElementById(id);
    if (!el) { pane.scrollTop = 0; return; }
    pane.scrollTop = Math.max(0, el.offsetTop - pane.offsetTop - 10);
    el.classList.add('hm-flash');
    setTimeout(() => el.classList.remove('hm-flash'), 1500);
  }

  // Sources is the only topic that reads the data file: the same pinned documents
  // the statement-level links beside each finding already point to.
  function renderHelp() {
    const el = document.getElementById('gd-help');
    if (!el || !DATA) return;
    const content = DATA.content || {};
    const docs = content.documents || {};
    const retrieval = content.retrieval || {};
    const sources = (retrieval.docs || []).filter(k => docs[k]).map(k => ({
      name: `${docs[k].name} \u2197`,
      url: docs[k].url,
      detail: [docs[k].date, docs[k].period, docs[k].scope].filter(Boolean).join(' \u00b7 '),
    }));
    const irmDoc = (DATA.irm || {}).document;
    if (irmDoc && irmDoc.url) {
      sources.push({
        name: `${irmDoc.name} \u2197`,
        url: irmDoc.url,
        detail: [irmDoc.period, irmDoc.checked].filter(Boolean).join(' \u00b7 '),
      });
    }
    bind(el, {
      'help.sources': sources,
      'help.passages': String(retrieval.passages || 0),
      'help.checkedAt': retrieval.checkedAt || '',
      'help.mode': retrieval.mode || '',
    }, null);
    if (I18N.getLang() === 'zh') I18N.translateTree(el);
  }

  // Pending work is cancelled, never allowed to finish later: the generation bump
  // and the phase reset both stop the timer chain, and a group that is no longer
  // `running` can never be completed by a callback that survives.
  function cancelPendingWork() {
    generation++;
    cancelGuidance();                // a paused beat must not survive the work it pointed at
    if (S && S.connPhase === 'running') {
      S.connPhase = 'idle';
      S.impSteps = [];
      S.impFail = null;
      render(['connect']);
    }
    ACT.forEach(g => {
      if (g.status !== 'running') return;
      g.status = 'cancelled';
      g.result = { cls: 'warn', text: 'Cancelled' };
      // a step that never produced its result must not be shown wearing one
      g.steps = g.steps.map(s => {
        if (s.status === 'running') return Object.assign({}, s, { status: 'cancelled', result: 'Cancelled before it finished' });
        if (s.status === 'queued') return Object.assign({}, s, { status: 'cancelled', result: 'Never started' });
        return s;
      });
    });
    renderActivity();
  }
  const RUNNING_TEXT = 'Running\u2026';

  /* --- the operations that produce activity --- */

  function recordImportStart() {
    const a = C.accountSummary(BASE);
    return addGroup({
      kind: 'import',
      title: 'Account validation',
      status: 'running',
      result: { cls: 'muted', text: 'Reading holdings' },
      steps: [
        actStep('human', 'Chose the account to connect', `${a.broker} ${a.numberMasked}`),
        actStep('data', 'Account file supplied with the demo — nothing was fetched',
          `${a.positionCount} holdings · ${money0(a.total)} · as of ${a.asOf}`),
        actStep('code', `Reconciling the holdings — ${C.importStepCount()} checks`, RUNNING_TEXT, { status: 'running' }),
      ],
    });
  }

  function recordImportEnd(g, ok) {
    if (!g || g.status !== 'running') return;      // a cancelled import stays cancelled
    const a = C.accountSummary(BASE);
    const steps = g.steps.slice(0, 2);
    if (ok) {
      g.status = 'done';
      g.result = { cls: 'ok', text: 'Reconciled' };
      steps.push(actStep('code', `Reconciled the holdings — ${C.importStepCount()} checks`,
        `${a.securitiesCount} securities ${money0(a.securitiesValue)} + cash ${money0(a.cash)} = ${money0(a.total)} · every check agreed`));
    } else {
      const f = S.impFail;
      g.status = 'failed';
      g.result = { cls: 'breach', text: 'Did not reconcile' };
      steps.push(actStep('code', `Stopped at check ${S.impSteps.length} of ${C.importStepCount()} — ${f.label}`, f.detail, { status: 'failed' }));
    }
    g.steps = steps;
    renderActivity();
  }

  function recordSampleLoad() {
    const s = (corpusFor().sample) || {};
    addGroup({
      kind: 'sample',
      title: 'Post loaded for checking',
      result: { cls: 'muted', text: 'Not checked yet' },
      steps: [
        actStep('human', 'Loaded the preset social post into the editor', `${wordCount(s.text)} words`),
        actStep('data', 'Preset post supplied with the demo', `${s.author || 'unknown author'} · ${s.date || 'undated'} · fictional`),
      ],
    });
  }

  // The preset claims check is narrated as a short scripted sequence — queued, then
  // running, then its finishing label — so the steps can be followed. The matching
  // itself already ran synchronously and its results are on screen immediately; only
  // this narration is paced, and nothing here suggests a live retrieval or model call.
  const CLAIM_BEAT = 180;

  function recordClaimCheck() {
    const res = S.claimResult;
    if (!res || !res.ran) return;
    const c = res.counts || {};
    const ret = res.retrieval || {};
    const docs = ((DATA.content || {}).documents) || {};
    const notAssessed = (c.unassessed || 0) + (c.notChecked || 0);
    const docLinks = (ret.docs || []).filter(k => docs[k] && docs[k].url)
      .map(k => ({ text: `${docs[k].name} \u2197`, url: docs[k].url }));
    const steps = [
      actStep('human', 'Requested the claims check', `${wordCount(res.input)} words of post text`),
      actStep('data', 'Pinned disclosures loaded from the demo data',
        `${plural((ret.docs || []).length, 'document')} \u00b7 ${ret.passages} passages \u00b7 checked ${ret.checkedAt}`,
        { status: 'queued', links: docLinks }),
      actStep('code', 'Matched the post against the pinned corpus locally',
        `${plural(c.matched || 0, 'matched statement')} \u00b7 ${c.direct || 0} direct \u00b7 ${c.partial || 0} partial \u00b7 `
        + `${plural(notAssessed, 'passage')} not assessed`,
        { status: 'queued' }),
    ];
    // Scripted demo prose, recorded only because it was really shown. The answer text
    // stays in the finding card and is never repeated here.
    if (res.answer && res.answer.applicable) {
      steps.push(actStep('llm', 'Preset overall answer applied',
        'Scripted demo text \u2014 shown in Overall finding', { status: 'queued', finish: 'scripted' }));
    }
    if ((res.matched || []).length) {
      steps.push(actStep('llm', 'Preset findings and gaps attached to the matched statements',
        `${plural(res.matched.length, 'explanation')} \u00b7 scripted demo text`,
        { status: 'queued', finish: 'scripted' }));
    }
    const g = addGroup({
      kind: 'claim',
      title: 'Claims check',
      status: 'running',
      scripted: true,
      // no outcome yet — kept distinct from the processing pill, which says Running
      result: { cls: 'muted', text: 'Pending' },
      steps,
    });
    markHistorical('claim', 'Superseded by a newer check', g);
    stageSteps(g, { cls: notAssessed ? 'warn' : 'ok', text: `${c.matched || 0} matched \u00b7 ${notAssessed} not assessed` });
  }

  // Walks the queued steps one beat at a time (running, then the finishing label) and
  // closes the group with the result that was already computed. The generation guard
  // and the status guard mean a cancelled group can never be completed later.
  function stageSteps(g, finalResult) {
    const gen = generation;
    let i = 1;                        // step 0 is the user's own action, already done
    let running = true;
    const tick = () => {
      if (gen !== generation || g.status !== 'running') return;
      if (i >= g.steps.length) {
        g.status = 'done';
        g.result = finalResult;
        renderActivity();
        return;
      }
      const s = g.steps[i];
      g.steps[i] = running
        ? Object.assign({}, s, { status: 'running', pending: s.result, result: RUNNING_TEXT })
        : Object.assign({}, s, { status: s.finish || 'done', result: s.pending === undefined ? s.result : s.pending });
      if (!running) i += 1;
      running = !running;
      renderActivity();
      setTimeout(tick, CLAIM_BEAT);
    };
    setTimeout(tick, CLAIM_BEAT);
  }

  // Consecutive plan edits share one group, so typing an amount does not produce a
  // new entry per keystroke; the group always shows the latest result.
  function recordTrade(humanText, humanResult) {
    const M = LAST;
    if (!M) return;
    const head = ACT[0];
    const merge = !!(head && head.kind === 'trade' && head.status === 'done');
    const g = merge ? head : addGroup({ kind: 'trade', title: 'Purchase plan', edits: 0, steps: [] });
    g.edits = (g.edits || 0) + 1;
    g.at = new Date();
    g.status = 'done';
    g.result = tradeOutcome(M);
    const sim = M.sim;
    const steps = [actStep('human', humanText, g.edits > 1
      ? `${humanResult} · ${g.edits} consecutive edits merged, latest shown`
      : humanResult)];
    if (sim.valid) {
      steps.push(actStep('code', 'Simulated the cash-only purchase',
        `${sharesFmt(sim.shares)} shares · ${money0(sim.spent)} spent · ${money0(sim.funding.remaining)} cash left`));
      steps.push(actStep('code', 'Recomputed exposures and ran every check', outcomeDetail(M)));
    } else {
      // say what is actually missing rather than quoting the generic no-plan reason
      const why = !S.stockId ? 'No stock selected yet — nothing to simulate'
        : (M.parsed.value === null || M.parsed.reason) ? 'No usable amount yet — nothing to simulate'
        : (sim.reason || M.amountError || 'This plan cannot be turned into a purchase');
      steps.push(actStep('code', 'Validated the plan', why));
    }
    g.steps = steps;
    renderActivity();
  }

  function recordRulesApply(before, after) {
    const changed = RULE_KEYS.filter(k => before[k] !== after[k]);
    const M = LAST;
    const g = addGroup({
      kind: 'rules',
      title: 'Rules applied',
      result: M && M.valid ? tradeOutcome(M) : { cls: 'muted', text: 'Baseline recomputed' },
      steps: [
        actStep('human', changed.length ? 'Applied the edited rules' : 'Applied the rules unchanged',
          changed.length ? changed.map(k => `${RULE_LABEL[k]} ${pctT(before[k])} \u2192 ${pctT(after[k])}`).join(' · ') : 'No value changed'),
        actStep('code', 'Recomputed exposures, checks and the inclusion sensitivity from the applied rules',
          M && M.valid ? outcomeDetail(M) : 'No valid trade yet — the baseline and the charts were recomputed'),
      ],
    });
    if (changed.length) markHistorical('trade', 'Superseded by newer rules', g);
  }

  // short names for the activity log — the supplied basis labels are too long here
  const BASIS_SHORT = { formal: 'formal classification', revenue: 'FY2025 revenue proxy', custom: 'custom percentage' };

  function recordIrm(action) {
    const M = LAST;
    if (!M) return;
    const share = C.basisShare(M.adopted);
    const snap = M.sim.valid ? M.sim.after : M.sim.before;
    const tech = snap ? snap.tech : null;
    const facts = ((BASE.irm || {}).facts) || {};
    const doc = ((BASE.irm || {}).document) || {};
    const cap = S.rules.techPct;
    const steps = [
      actStep('human', action === 'adopt'
        ? `Applied the ${BASIS_SHORT[S.irmAdopted.id] || basisLabel(S.irmAdopted.id)}`
        : 'Reset the inclusion to the formal classification',
        `Counting ${pctT(share * 100)} of the ${linkName()} holding toward the sector cap`),
    ];
    if (facts.period || doc.url) {
      steps.push(actStep('data', `${facts.period || 'Pinned'} disclosure — reference content supplied with the demo`,
        facts.dataCenterK
          ? `Global Data Center $${nf0.format(facts.dataCenterK)}K \u00f7 consolidated $${nf0.format(facts.revenueK)}K \u2248 ${pct2((BASE.linkRevenueShare || 0) * 100)}`
          : 'Not fetched live',
        { links: doc.url ? [{ text: `${doc.name} \u2197`, url: doc.url }] : [] }));
    }
    if (tech) {
      const over = tech.pct > cap + 1e-9;
      steps.push(actStep('code', 'Recomputed technology-related exposure on the adopted basis',
        `${money0(tech.total)} = ${pct2(tech.pct)} of the portfolio, ${over ? 'above' : 'within'} the ${pctT(cap)} cap`));
    }
    if (M.threshold && M.threshold.available && M.threshold.share !== null) {
      steps.push(actStep('code', 'Recomputed the inclusion share that would reach the cap',
        `${pctT(M.threshold.share * 100)} of the ${linkName()} holding`));
    }
    const over = tech ? tech.pct > cap + 1e-9 : false;
    const g = addGroup({
      kind: 'irm',
      title: action === 'adopt' ? 'Inclusion basis applied' : 'Inclusion basis reset',
      result: tech ? { cls: over ? 'breach' : 'ok', text: `${over ? 'Over' : 'Within'} the ${pctT(cap)} cap` } : null,
      steps,
    });
    markHistorical('trade', 'Superseded by a newer inclusion basis', g);
  }

  // Two short rows: the user's action and the Code step that captured it. The record's
  // full content — including any frozen scripted answer — stays in ③ Decision summary,
  // and the financial outcome stays in the group's result pill, separate from the save.
  function recordSaved(isUpdate) {
    const rec = S.record;
    if (!rec || !rec.checks) return;
    const outcomes = rec.checks.outcomeList || [];
    const breaches = outcomes.filter(o => o.kind === 'cap-breach');
    const deviations = outcomes.filter(o => o.kind === 'target-deviation');
    addGroup({
      kind: 'record',
      title: isUpdate ? 'Decision summary updated' : 'Decision summary saved',
      result: { cls: checkCls(breaches, deviations), text: capFirst(checkPhrase(breaches, deviations)) },
      steps: [
        actStep('human', isUpdate ? 'Updated the saved decision summary' : 'Saved the decision summary',
          `${money0(rec.plan.amount)} \u00b7 ${sharesFmt(rec.plan.shares)} shares \u00b7 ${rec.savedAt}`),
        actStep('code', 'Captured the plan and the existing evidence',
          rec.claim && rec.claim.ran
            ? 'Saved the current plan, checks and existing Claims check findings.'
            : 'Saved the current plan and checks \u2014 no claims check in this record.'),
      ],
    });
  }

  /* ===== Actions ===== */

  function gotoView(v) {
    S.view = v;
    setOne(['v00', 'v01', 'v02', 'v03'], v);
    document.querySelectorAll('.nav-step').forEach(s => s.classList.toggle('on', s.dataset.goto === v));
    if (v === 'v03' && S.record) S.summaryViewed = true;
    if (LAST) syncCue(LAST);        // the next action depends on the screen, and this path does not re-render
    updateStripNow();
    scrollToNav();
  }

  // Bring the selected view into view just below the sticky navigation. The nav
  // itself cannot be used as the target: once it is stuck, its rect no longer
  // reflects its document position.
  function scrollToNav() {
    const nav = document.querySelector('.main-nav');
    const main = document.querySelector('main.layout');
    if (!nav || !main) return;
    const docTop = main.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: Math.max(0, docTop - nav.offsetHeight), behavior: 'smooth' });
  }

  function setTab(name) {
    S.pfTab = name;
    document.querySelectorAll('[data-pf-tab]').forEach(t => t.classList.toggle('on', t.dataset.pfTab === name));
    document.querySelectorAll('[data-pf-panel]').forEach(p => p.classList.toggle('on', p.dataset.pfPanel === name));
  }

  function setPerspective(p) {
    if (p === 'pv-after' && !(LAST && LAST.valid)) return;
    S.perspective = p;
    render(['portfolio']);
  }

  // What the human step of a plan edit shows: the normalized amount when it parses,
  // otherwise exactly what was typed.
  function amountLabel(text) {
    const p = parseAmountText(text);
    if (p.value !== null && !p.reason) return money0(p.value);
    const raw = String(text == null ? '' : text).trim();
    return raw || 'Amount cleared';
  }

  function setAmountText(text, humanText) {
    S.amountText = text;
    const parsed = parseAmountText(text);
    if (!parsed.reason && parsed.value !== null && parsed.value >= 0 && parsed.value <= BASE.cash) {
      S.sliderValue = parsed.value;
    }
    render(TRADE_REGIONS);
    recordTrade(humanText || 'Changed the purchase amount', amountLabel(text));
  }

  function openRules() {
    S.rulesOpen = true;
    S.rulesDraft = RULE_KEYS.reduce((o, k) => (o[k] = String(S.rules[k]), o), {});
    S.rulesError = '';
    S.rulesNote = '';
    render(['plan']);
  }

  function closeRules() {
    S.rulesOpen = false;
    S.rulesDraft = null;
    S.rulesError = '';
    render(['plan']);
  }

  function applyRules() {
    const res = parseRuleDraft(S.rulesDraft || {});
    if (!res.ok) { S.rulesError = res.reason; S.rulesNote = ''; render(['plan']); return; }
    const before = Object.assign({}, S.rules);
    S.rules = res.rules;
    S.rulesOpen = false;
    S.rulesDraft = null;
    S.rulesError = '';
    // confirmation appears together with the refreshed results, after the editor closes
    S.rulesNote = 'Rules applied. Portfolio checks updated.';
    render(TRADE_REGIONS);
    recordRulesApply(before, S.rules);
  }

  function loadSample() {
    S.claimText = sampleText();
    S.claimResult = null;
    S.claimError = '';
    render(['claims', 'strip']);
    recordSampleLoad();
  }

  function runCheck() {
    if (!DATA || S.claimRunning) return;
    const text = S.claimText;
    if (!String(text || '').trim()) {
      S.claimError = 'Enter or load a post before running the claims check.';
      render(['claims']);
      return;
    }
    if (S.claimResult && S.claimResult.input === text) return;   // duplicate submission
    S.claimRunning = true;
    S.claimError = '';
    const gen = generation;
    try {
      const res = C.runClaimCheck(text, corpusFor());
      if (gen !== generation) return;
      S.claimResult = res;
    } finally {
      S.claimRunning = false;
    }
    render(['claims', 'strip']);
    recordClaimCheck();
  }

  function adoptBasis() {
    const cand = candidateBasis();
    if (!C.isBasisAdoptable(cand)) {
      S.irmError = 'Enter a percentage between 0 and 100 to apply this choice.';
      S.irmNote = '';
      render(['impact']);
      return;
    }
    S.irmAdopted = { id: cand.id, share: C.basisShare(cand), reviewed: true };
    S.irmError = '';
    S.irmNote = `Basis applied — counting ${pctT(C.basisShare(cand) * 100)} of your ${linkName()} holding toward the technology check.`;
    S.irmAppliedDone = false;   // every explicit Apply earns its own confirmation beat
    render(IRM_REGIONS);
    recordIrm('adopt');
  }

  function resetIrm() {
    S.irmCandidate = { id: 'formal' };
    S.irmCustomText = '0';
    S.irmAdopted = { id: 'formal', share: 0, reviewed: true };
    S.irmError = '';
    S.irmNote = `Basis applied — counting 0% of your ${linkName()} holding toward the technology check.`;
    S.irmAppliedDone = false;   // the formal basis is applied just as deliberately
    render(IRM_REGIONS);
    recordIrm('reset');
  }

  function saveRecord(isUpdate) {
    const M = LAST || computeModel();
    if (!M.valid || !M.sim.funding.ok) return;
    if (isUpdate && (!S.record || !M.fresh.outdated)) return;
    if (isUpdate) S.summaryUpdated = true;
    S.record = C.buildSummarySnapshot(M.state, M.plan, S.rules, M.adopted, S.claimResult, savedAtStamp(new Date()));
    render(['impact', 'strip', 'record']);
    recordSaved(isUpdate);
  }

  // Changing language is a presentation change and nothing else. State is not touched,
  // so no draft is applied, no input is edited, no activity entry is recorded, no
  // summary is marked outdated and no saved record is replaced: every bound value is
  // rebuilt from the same state and then translated on its way into the DOM. The
  // language lives outside initialState, so Reset clears the session but keeps it.
  function setLanguage(l) {
    const next = l === 'zh' ? 'zh' : 'en';
    if (!DATA || I18N.getLang() === next) return;
    const y = window.scrollY;
    I18N.setLang(next);
    document.querySelectorAll('.lang-opt').forEach(b => {
      const on = b.getAttribute('data-lang') === next;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', String(on));
    });
    render(ALL_REGIONS);
    renderActivity();
    renderHelp();
    I18N.translateTree(document.body);   // header, nav, drawer chrome and footer
    if (LAST) syncCue(LAST);
    window.scrollTo(0, y);               // the reading position survives the switch
  }

  function resetAll() {
    cancelPendingWork();             // stops any callback in flight and marks it cancelled
    ACT = [];                        // the previous session is cleared with it
    actSeq = 0;
    S = initialState(DATA);
    NIL_REC = nilRecord();
    setTab(S.pfTab);
    render(ALL_REGIONS);
    renderActivity();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // The import runs the real reconciliation checks one at a time and shows each
  // result as it is produced; a step that does not reconcile stops the flow.
  function connectAccount() {
    if (!DATA || S.connPhase === 'running') return;
    const gen = generation;
    S.connPhase = 'running';
    S.impSteps = [];
    S.impFail = null;
    render(['connect']);
    const group = recordImportStart();
    const last = C.importStepCount() - 1;
    let i = 0;
    const tick = () => {
      if (gen !== generation || S.connPhase !== 'running') return;   // Reset won
      const step = C.importStep(DATA, i);
      if (!step) { importDone(gen, group); return; }
      S.impSteps.push(step);
      if (!step.ok) {
        S.impFail = step;
        S.connPhase = 'failed';
        render(['connect']);
        recordImportEnd(group, false);
        return;
      }
      if (i >= last) { importDone(gen, group); return; }
      i += 1;
      render(['connect']);
      setTimeout(tick, IMPORT_BEAT);
    };
    setTimeout(tick, IMPORT_BEAT);
  }

  function importDone(gen, group) {
    S.connPhase = 'done';
    render(['connect']);
    recordImportEnd(group, true);
    setTimeout(() => {
      if (gen !== generation || S.view !== 'v00') return;
      gotoView('v01');
    }, IMPORT_ENTER);
  }

  const ACTIONS = {
    // The header Guide entry lands on Agent activity; the ✕ and the scrim only ever close.
    'toggle-guide': () => { if (guideOpen) toggleGuide(); else openGuide('activity'); },
    // The right-edge tabs name the section they open.
    'open-guide': el => openGuide(el.dataset.gdTab),
    'gd-tab': el => setGuideTab(el.dataset.gdTab),
    'open-help': el => openGuide('help', el.getAttribute('data-help')),
    'connect-account': connectAccount,
    'connect-retry': connectAccount,
    'toggle-portfolio': () => {
      S.pfExpanded = !S.pfExpanded;
      setOne(['pf-collapsed', 'pf-expanded'], S.pfExpanded ? 'pf-expanded' : 'pf-collapsed');
      updateStripNow();
    },
    // The plan panel collapses on 01 only; the choice is kept until Reset.
    'toggle-plan': () => { S.planOpen = !S.planOpen; render(['plan']); },
    'edit-rules': openRules,
    'rules-apply': applyRules,
    'rules-cancel': closeRules,
    'load-sample': loadSample,
    'find-evidence': runCheck,
    'focus-stock': () => {
      const sel = document.getElementById('stock-select');
      if (!sel) return;
      sel.scrollIntoView({ block: 'center', behavior: 'smooth' });
      sel.focus();
    },
    'expand-fund': el => {
      const id = el.getAttribute('data-fund');
      if (!id) return;
      S.funds[id] = !S.funds[id];
      render(['portfolio']);
    },
    'adopt-basis': adoptBasis,
    'restore-formal': resetIrm,
    'save-summary': () => saveRecord(false),
    'update-summary': () => saveRecord(true),
    'reset': resetAll,
    'set-lang': el => setLanguage(el.getAttribute('data-lang')),
  };

  /* ===== Events (delegated, so they survive every re-render) ===== */

  document.addEventListener('click', e => {
    const t = e.target;
    if (!(t instanceof Element)) return;
    const el = t.closest('[data-action],[data-goto],[data-pf-tab],[data-ba]');
    if (!el || el.disabled) return;
    if (el.dataset.goto) { gotoView(el.dataset.goto); return; }
    if (el.dataset.pfTab) { setTab(el.dataset.pfTab); return; }
    if (el.dataset.ba) { setPerspective(el.dataset.ba); return; }
    const fn = ACTIONS[el.dataset.action];
    if (fn) fn(el, e);
  });

  document.addEventListener('input', e => {
    const el = e.target;
    if (!(el instanceof Element) || !DATA) return;
    if (el.id === 'amount') { setAmountText(el.value, 'Entered an amount'); return; }
    if (el.id === 'amount-slider') { setAmountText(nf0.format(Number(el.value)), 'Moved the amount slider'); return; }
    if (el.id === 'claim-text') {
      S.claimText = el.value;
      // editing invalidates the completed check for the previous text
      if (S.claimResult) { S.claimResult = null; render(['claims', 'strip']); }
      else { S.claimError = ''; syncControls(LAST); }
      return;
    }
    if (el.dataset && el.dataset.rule && S.rulesDraft) {
      S.rulesDraft[el.dataset.rule] = el.value;
      if (S.rulesError) { S.rulesError = ''; render(['plan']); }
      return;
    }
    if (el.id === 'irm-custom') {
      S.irmCustomText = el.value;
      if (S.irmCandidate.id !== 'custom') S.irmCandidate = { id: 'custom' };
      S.irmPicked = true;
      S.irmError = '';
      S.irmNote = '';   // editing the candidate is browsing, not applying
      render(IRM_REGIONS);
    }
  });

  document.addEventListener('change', e => {
    const el = e.target;
    if (!(el instanceof Element) || !DATA) return;
    if (el.id === 'stock-select') {
      S.stockId = el.value || '';
      render(TRADE_REGIONS);
      const label = el.selectedIndex >= 0 ? el.options[el.selectedIndex].textContent.trim() : '';
      recordTrade(S.stockId ? 'Chose the purchase target' : 'Cleared the purchase target', S.stockId ? label : 'No stock selected');
      return;
    }
    if (el.name === 'irm-basis' && el.dataset.irm) {
      S.irmCandidate = { id: el.dataset.irm };
      S.irmPicked = true;
      S.irmError = '';
      S.irmNote = '';   // picking a candidate is browsing, not applying
      render(IRM_REGIONS);
    }
  });

  // Typing in the custom field selects that choice, so the label click and the
  // field click cannot disagree about which candidate is active.
  document.addEventListener('focusin', e => {
    if (!DATA || !e.target || e.target.id !== 'irm-custom') return;
    if (S.irmCandidate.id === 'custom') { S.irmPicked = true; return; }
    S.irmCandidate = { id: 'custom' };
    S.irmPicked = true;
    S.irmNote = '';
    render(IRM_REGIONS);
  });

  // `toggle` does not bubble, so it is captured: collapsing an older group is the
  // user's choice and is stored on the record, which keeps it across re-renders.
  document.addEventListener('toggle', e => {
    const d = e.target;
    if (!(d instanceof Element) || !d.classList.contains('act-group') || !d.parentElement) return;
    const groups = Array.prototype.filter.call(d.parentElement.children, c => c.classList.contains('act-group'));
    const i = groups.indexOf(d);
    if (ACT[i]) ACT[i].open = d.open;
  }, true);

  // Esc closes the drawer exactly like the ✕; it never touches inputs or results.
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && guideOpen) toggleGuide();
  });

  window.addEventListener('scroll', onScrollOrResize, { passive: true });
  window.addEventListener('resize', onScrollOrResize);

  // Any input of the user's own takes the page back: an automatic scroll stops where
  // it is and the beat simply carries on from there without moving anything again.
  ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(ev =>
    window.addEventListener(ev, () => {
      userTookOver = true;
      if (scrollRaf || scrollDone) stopScroll(true);
    }, { capture: true, passive: true }));

  /* ===== Start ===== */

  function fail(err) {
    console.error('[PTL] case.json could not be loaded:', err);
    const box = document.querySelector('[data-load-error]');
    const txt = document.querySelector('[data-load-error-text]');
    if (txt) txt.textContent = (err && err.message ? err.message : String(err)) + '.';
    if (box) box.hidden = false;
  }

  function start(data) {
    DATA = data;
    BASE = C.buildState(data);
    S = initialState(data);
    NIL_REC = nilRecord();
    const sel = document.getElementById('stock-select');
    if (sel) sel.value = '';
    setTab(S.pfTab);
    render(ALL_REGIONS);
    renderActivity();     // replaces the drawer's fallback markup with the empty state
    renderHelp();         // the Sources topic is the only part read from the data file
  }

  // js/case-data.js mirrors case.json as a classic script, because a double-clicked
  // file (file:) cannot fetch(). Over HTTP the mirror is identical, and fetch stays
  // as the fallback for when the mirror is missing.
  if (window.PTLCaseData) {
    start(window.PTLCaseData);
  } else {
    fetch('case.json', { cache: 'no-store' })
      .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(start)
      .catch(fail);
  }
})();
