/* Pre-Trade Lens — calc.js
   PURE calculation layer. No DOM access, no globals beyond PTLCalc, no I/O.
   Deterministic: same inputs -> same outputs. All case facts come from case.json
   (shaped into a `state` by buildState); this file never invents numbers.

   Conventions:
     money = number (USD, unrounded)   pct = number 0..100   share = number 0..1
     rules = { issuerPct, techPct, eqMin, eqMax, fiMin, fiMax }
     plan  = { stockId, amount } | null            (null = baseline, no trade)
     basis = { id:'formal'|'revenue'|'custom', share:number 0..1|null, label? }

   Outcome kinds are kept distinct everywhere:
     'cap-breach'          a hard limit would be exceeded
     'target-deviation'    an allocation target range would be left
     'insufficient-cash'   cash-only funding cannot cover the amount
*/
(function (global) {
  'use strict';

  const EPS = 1e-9;
  const isNum = v => typeof v === 'number' && isFinite(v);
  const clone = v => (v === undefined ? v : JSON.parse(JSON.stringify(v)));
  const round = (v, dp) => { const m = Math.pow(10, dp || 0); return Math.round((v + Number.EPSILON) * m) / m; };

  // --- State shaping (pure) ------------------------------------------------
  // case.json -> the plain `state` every function below expects.
  function buildState(data) {
    const positions = clone(data.positions);
    const cashPos = positions.find(p => p.kind === 'cash');
    const rel = (data.content && data.content.relationship && data.content.relationship[0]) || null;
    const linkMember = rel ? (rel.members || []).find(m => m.method === 'position-share') : null;
    return {
      total: data.total,
      account: clone(data.account),
      positions,
      target: clone(data.target),
      companies: clone(data.companies),
      coveredIds: Object.keys(data.companies || {}),
      rules: clone(data.defaults),
      cash: cashPos ? cashPos.value : 0,
      sectorNames: clone((data.content && data.content.sectorNames) || {}),
      relationship: clone(rel),
      // the holding whose business (not formal sector) may be counted toward tech
      linkId: linkMember ? linkMember.company : null,
      linkRevenueShare: isNum(data.irm && data.irm.share) ? data.irm.share : null,
      irm: clone(data.irm),
    };
  }

  // Available cash is the only funding source (agreed scope: no sales, no routes).
  function availableCash(state) { return state.cash; }

  function positionById(state, id) { return state.positions.find(p => p.id === id) || null; }

  // Shares are estimated and may be fractional; the whole amount is spent at the
  // reference price, so no cash is left unspent by rounding.
  function computeShares(amount, price) {
    if (!isNum(amount) || !isNum(price) || price <= 0) return { shares: 0, spent: 0, remainder: 0 };
    const shares = amount / price;
    return { shares, spent: round(amount, 2), remainder: 0 };
  }

  // --- Validation ----------------------------------------------------------
  function validateAmount(amount, cash) {
    if (!isNum(amount)) return { ok: false, reason: 'Enter a number.', shortfall: 0 };
    if (amount <= 0) return { ok: false, reason: 'Enter an amount greater than $0.', shortfall: 0 };
    if (round(amount, 2) !== amount) return { ok: false, reason: 'Use at most two decimals.', shortfall: 0 };
    if (amount > cash + EPS) {
      return { ok: false, reason: 'More than available cash.', shortfall: round(amount - cash, 2), kind: 'insufficient-cash' };
    }
    return { ok: true, reason: null, shortfall: 0 };
  }

  function validateRules(rules) {
    const keys = ['issuerPct', 'techPct', 'eqMin', 'eqMax', 'fiMin', 'fiMax'];
    if (!rules || typeof rules !== 'object') return { ok: false, reason: 'Rules are missing.' };
    for (const k of keys) {
      if (!isNum(rules[k])) return { ok: false, reason: `${k} must be a number.` };
      if (rules[k] < 0 || rules[k] > 100) return { ok: false, reason: `${k} must be between 0 and 100.` };
    }
    if (rules.eqMin > rules.eqMax + EPS) return { ok: false, reason: 'Equity minimum is above its maximum.' };
    if (rules.fiMin > rules.fiMax + EPS) return { ok: false, reason: 'Bond minimum is above its maximum.' };
    if (rules.eqMin + rules.fiMin > 100 + EPS) return { ok: false, reason: 'Equity and bond minimums add to more than 100%.' };
    return { ok: true, reason: null };
  }

  function validateIrmShare(share) {
    if (!isNum(share)) return { ok: false, reason: 'Enter a number.' };
    if (share < 0 || share > 1) return { ok: false, reason: 'Enter a percentage between 0 and 100.' };
    return { ok: true, reason: null };
  }

  // A basis is adoptable only with a usable share; 'custom' without a number is not.
  function basisShare(basis) {
    if (!basis) return 0;
    if (basis.id === 'formal') return 0;
    return isNum(basis.share) ? basis.share : 0;
  }
  function isBasisAdoptable(basis) {
    if (!basis) return false;
    if (basis.id === 'formal') return true;
    return validateIrmShare(basis.share).ok;
  }

  // --- Aggregation ---------------------------------------------------------
  // Equity / bonds / cash. A purchase moves cash -> equity; the total never changes.
  function computeAllocation(state, plan) {
    const sum = kind => state.positions.filter(p => p.kind === kind)
      .reduce((a, p) => a + (p.value || 0), 0);
    let equity = sum('equity'), bonds = sum('bond'), cash = sum('cash');
    let spent = 0;
    if (plan && plan.amount > 0) {
      const tgt = state.target;
      spent = computeShares(plan.amount, tgt && tgt.price).spent;
      equity += spent; cash -= spent;
    }
    const total = state.total;
    const pct = v => (total > 0 ? (v / total) * 100 : 0);
    return {
      total, spent,
      equity: { value: equity, pct: pct(equity) },
      bonds: { value: bonds, pct: pct(bonds) },
      cash: { value: cash, pct: pct(cash) },
      equityCount: state.positions.filter(p => p.kind === 'equity').length + (plan && spent > 0 ? 1 : 0),
    };
  }

  // Direct + fund look-through per covered company. Look-through re-attributes
  // value already owned; it never adds to the account total, and the planned
  // purchase never re-counts shares already held inside a fund.
  function computeCompanyExposure(state, plan) {
    const out = {};
    for (const id of state.coveredIds) {
      let direct = 0, etf = 0;
      for (const p of state.positions) {
        const w = (p.look && p.look[id]) || 0;
        if (!w) continue;
        if (p.id === id) direct += p.value * w; else etf += p.value * w;
      }
      let purchase = 0, shares = 0;
      if (plan && plan.stockId === id && plan.amount > 0) {
        const s = computeShares(plan.amount, state.target.price);
        purchase = s.spent; shares = s.shares;
      }
      const total = direct + etf + purchase;
      out[id] = {
        id, name: state.companies[id],
        direct, etf, purchase, shares, total,
        pct: state.total > 0 ? (total / state.total) * 100 : 0,
        isTarget: !!(plan && plan.stockId === id),
      };
    }
    return out;
  }

  // Formal IT (sector classification) + the planned purchase + only the ADOPTED
  // Iron Mountain portion. The link holding keeps its real estate classification.
  function computeTechExposure(state, plan, basis) {
    const share = basisShare(basis);
    let formal = 0;
    const parts = [];
    for (const p of state.positions) {
      const w = (p.sectors && p.sectors.IT) || 0;
      if (!w) continue;
      formal += p.value * w;
      parts.push({ id: p.id, name: p.name, value: p.value * w, kind: p.id === p.id && p.look && p.look[p.id] === 1 ? 'direct' : 'fund', weight: w });
    }
    let purchase = 0;
    if (plan && plan.amount > 0 && state.target && (state.target.sectors || {}).IT) {
      purchase = computeShares(plan.amount, state.target.price).spent * state.target.sectors.IT;
    }
    const linkPos = state.linkId ? positionById(state, state.linkId) : null;
    const linkValue = linkPos ? linkPos.value : 0;
    const linkApplied = linkValue * share;
    const total = formal + purchase + linkApplied;
    const capPct = state.rules.techPct;
    const pct = state.total > 0 ? (total / state.total) * 100 : 0;
    return {
      formal, purchase, parts,
      linkId: state.linkId, linkValue, linkShare: share, linkApplied,
      total, pct, capPct,
      headroomPts: capPct - pct,
      over: pct > capPct + EPS,
      adopted: isBasisAdoptable(basis) && share > 0,
    };
  }

  // Formal sectors + residual other equity; bonds and cash are reported apart.
  function computeSectorBreakdown(state, plan) {
    const keys = Object.keys(state.sectorNames);
    const byKey = {};
    keys.forEach(k => { byKey[k] = 0; });
    let equityValue = 0, attributed = 0;
    for (const p of state.positions) {
      if (p.kind !== 'equity') continue;
      equityValue += p.value;
      for (const k of keys) {
        const w = (p.sectors && p.sectors[k]) || 0;
        if (!w) continue;
        byKey[k] += p.value * w; attributed += p.value * w;
      }
    }
    if (plan && plan.amount > 0 && state.target) {
      const spent = computeShares(plan.amount, state.target.price).spent;
      equityValue += spent;
      for (const k of keys) {
        const w = (state.target.sectors || {})[k] || 0;
        if (!w) continue;
        byKey[k] += spent * w; attributed += spent * w;
      }
    }
    const pct = v => (state.total > 0 ? (v / state.total) * 100 : 0);
    const sectors = keys.map(k => ({ key: k, name: state.sectorNames[k], value: byKey[k], pct: pct(byKey[k]) }));
    const otherValue = Math.max(0, equityValue - attributed);
    const alloc = computeAllocation(state, plan);
    return {
      sectors,
      other: { key: 'OTHER', name: 'Other equity', value: otherValue, pct: pct(otherValue) },
      equity: { value: equityValue, pct: pct(equityValue) },
      bonds: { value: alloc.bonds.value, pct: alloc.bonds.pct },
      cash: { value: alloc.cash.value, pct: alloc.cash.pct },
    };
  }

  // Business-adjusted sector view: the ADOPTED link share is moved once from the
  // holding's formal sector into technology, on whichever picture is supplied, so
  // Before and After carry the same adjustment and their difference is the trade.
  // Formal classifications, the account total and the asset-class split are untouched.
  function adjustSectors(sectors, linkId, linkApplied, total) {
    const out = clone(sectors);
    if (!linkId || !linkApplied) return out;
    const it = out.sectors.find(s => s.key === 'IT');
    const re = out.sectors.find(s => s.key === 'RE');
    if (!it || !re) return out;
    it.value += linkApplied;
    re.value -= linkApplied;
    const pct = v => (total > 0 ? (v / total) * 100 : 0);
    it.pct = pct(it.value);
    re.pct = pct(re.value);
    return out;
  }

  // Equity beta, with its coverage and denominator explicit. Bonds and cash are
  // excluded (no beta supplied); the whole-portfolio variant is reported apart
  // so the wider denominator is visible rather than implied.
  function computeBeta(state, plan) {
    const rows = [];
    let equityValue = 0, weighted = 0;
    for (const p of state.positions) {
      if (p.kind !== 'equity' || !isNum(p.beta)) continue;
      rows.push({ id: p.id, name: p.name, beta: p.beta, value: p.value, isNew: false });
      equityValue += p.value; weighted += p.value * p.beta;
    }
    if (plan && plan.amount > 0 && state.target && isNum(state.target.beta)) {
      const spent = computeShares(plan.amount, state.target.price).spent;
      if (spent > 0) {
        rows.push({ id: state.target.id, name: state.target.name, beta: state.target.beta, value: spent, isNew: true });
        equityValue += spent; weighted += spent * state.target.beta;
      }
    }
    rows.forEach(r => { r.weightPct = equityValue > 0 ? (r.value / equityValue) * 100 : 0; });
    const bonds = state.positions.filter(p => p.kind === 'bond').reduce((a, p) => a + p.value, 0);
    const alloc = computeAllocation(state, plan);
    return {
      rows,
      equityValue,
      equityBeta: equityValue > 0 ? weighted / equityValue : null,
      coveredCount: rows.length,
      excluded: { bonds, cash: alloc.cash.value },
      // same holdings, wider denominator: bonds and cash counted at zero beta
      wholeBeta: state.total > 0 ? weighted / state.total : null,
      denominator: 'equity',
    };
  }

  // --- Trade simulation ----------------------------------------------------
  function checkFunding(plan, cash) {
    if (!plan || !(plan.amount > 0)) {
      return { ok: true, kind: null, availableCash: cash, required: 0, spent: 0, remaining: cash, shortfall: 0, reason: null };
    }
    const v = validateAmount(plan.amount, cash);
    const spent = Math.min(plan.amount, cash);
    if (!v.ok) {
      return {
        ok: false, kind: v.kind || 'invalid-amount', availableCash: cash, required: plan.amount,
        spent: 0, remaining: cash, shortfall: v.shortfall || 0, reason: v.reason,
      };
    }
    return { ok: true, kind: null, availableCash: cash, required: plan.amount, spent, remaining: cash - spent, shortfall: 0, reason: null };
  }

  // A frozen picture of the portfolio with (plan) or without (null) the trade.
  function snapshotPortfolio(state, plan, basis) {
    const alloc = computeAllocation(state, plan);
    const beta = computeBeta(state, plan);
    const tech = computeTechExposure(state, plan, basis);
    const sectors = computeSectorBreakdown(state, plan);
    const equityBetaValue = beta.rows.reduce((a, r) => a + r.value * r.beta, 0);
    const bondDurValue = state.positions.filter(p => p.kind === 'bond' && isNum(p.dur))
      .reduce((a, p) => a + p.value * p.dur, 0);
    return {
      plan: plan ? { stockId: plan.stockId, amount: plan.amount } : null,
      total: alloc.total,
      allocation: alloc,
      companies: computeCompanyExposure(state, plan),
      tech, sectors, beta,
      // inputs for the three independent stress estimates
      stressInputs: { equityBetaValue, bondDurValue, formalItValue: tech.formal + tech.purchase },
    };
  }

  function simulateTrade(state, plan, basis) {
    const cash = availableCash(state);
    const before = snapshotPortfolio(state, null, basis);
    if (!plan || !plan.stockId || !(plan.amount > 0)) {
      return { valid: false, kind: 'no-trade', reason: 'No stock or amount selected.', amount: 0, shares: 0, price: state.target ? state.target.price : null, spent: 0, funding: checkFunding(null, cash), before, after: null };
    }
    const price = state.target && plan.stockId === state.target.id ? state.target.price : null;
    if (!isNum(price)) {
      return { valid: false, kind: 'no-price', reason: 'No reference price for this stock.', amount: plan.amount, shares: 0, price: null, spent: 0, funding: checkFunding(plan, cash), before, after: null };
    }
    const funding = checkFunding(plan, cash);
    const sh = computeShares(plan.amount, price);
    if (!funding.ok) {
      return { valid: false, kind: funding.kind, reason: funding.reason, amount: plan.amount, shares: 0, price, spent: 0, funding, before, after: null };
    }
    const after = snapshotPortfolio(state, plan, basis);
    return {
      valid: true, kind: null, reason: null,
      amount: plan.amount, price, shares: sh.shares, spent: sh.spent, remainder: sh.remainder,
      funding, before, after,
    };
  }

  // Cap breaches, target deviations and cash shortfalls are reported separately.
  function checkLimits(before, after, rules, funding) {
    const capPct = rules.issuerPct;
    const companies = Object.keys(after ? after.companies : before.companies).map(id => {
      const a = after ? after.companies[id] : null;
      const b = before.companies[id];
      const pct = a ? a.pct : b.pct;
      const over = pct > capPct + EPS;
      return {
        id, name: b.name,
        beforePct: b.pct, afterPct: a ? a.pct : null,
        beforeTotal: b.total, afterTotal: a ? a.total : null,
        capPct, status: over ? 'cap-breach' : 'ok',
        overPts: over ? pct - capPct : 0,
        deltaPts: a ? a.pct - b.pct : 0,
      };
    });
    const rangeStatus = (pct, min, max) => (pct < min - EPS ? 'target-deviation-below' : pct > max + EPS ? 'target-deviation-above' : 'ok');
    const tech = (() => {
      const t = after ? after.tech : before.tech;
      const tb = before.tech;
      return {
        beforePct: tb.pct, afterPct: t.pct, capPct: rules.techPct,
        beforeTotal: tb.total, afterTotal: t.total,
        status: t.pct > rules.techPct + EPS ? 'cap-breach' : 'ok',
        overPts: Math.max(0, t.pct - rules.techPct),
        headroomPts: rules.techPct - t.pct,
        linkApplied: t.linkApplied, linkShare: t.linkShare,
      };
    })();
    const allocRow = (key, min, max) => {
      const b = before.allocation[key].pct, a = after ? after.allocation[key].pct : null;
      const v = a === null ? b : a;
      return { key, beforePct: b, afterPct: a, min, max, status: rangeStatus(v, min, max), deltaPts: a === null ? 0 : a - b };
    };
    const allocation = { equity: allocRow('equity', rules.eqMin, rules.eqMax), bonds: allocRow('bonds', rules.fiMin, rules.fiMax) };
    const fund = funding || null;
    const outcomes = [];
    companies.filter(c => c.status === 'cap-breach').forEach(c => outcomes.push({ kind: 'cap-breach', scope: 'company', id: c.id, name: c.name, value: c.afterPct === null ? c.beforePct : c.afterPct, limit: capPct, overPts: c.overPts }));
    if (tech.status === 'cap-breach') outcomes.push({ kind: 'cap-breach', scope: 'tech', name: 'Technology-related', value: tech.afterPct, limit: tech.capPct, overPts: tech.overPts });
    ['equity', 'bonds'].forEach(k => { if (allocation[k].status !== 'ok') outcomes.push({ kind: 'target-deviation', scope: k, name: k === 'equity' ? 'Equity allocation' : 'Bond allocation', value: allocation[k].afterPct === null ? allocation[k].beforePct : allocation[k].afterPct, range: [allocation[k].min, allocation[k].max], direction: allocation[k].status === 'target-deviation-below' ? 'below' : 'above' }); });
    if (fund && !fund.ok && fund.kind === 'insufficient-cash') outcomes.push({ kind: 'insufficient-cash', scope: 'funding', name: 'Cash', value: fund.required, limit: fund.availableCash, shortfall: fund.shortfall });
    return {
      companies, tech, allocation, funding: fund, outcomes,
      breaches: outcomes.filter(o => o.kind === 'cap-breach'),
      deviations: outcomes.filter(o => o.kind === 'target-deviation'),
      cashProblems: outcomes.filter(o => o.kind === 'insufficient-cash'),
      clean: outcomes.length === 0,
    };
  }

  // --- Iron Mountain -------------------------------------------------------
  // The inclusion share at which the technology cap would be reached.
  // Supporting information only: never adopted automatically.
  function irmCapThreshold(state, plan, rules) {
    const linkPos = state.linkId ? positionById(state, state.linkId) : null;
    const sim = simulateTrade(state, plan, { id: 'formal', share: 0 });
    if (!sim.valid) return { available: false, share: null, reason: 'no-valid-trade', label: 'Unavailable' };
    if (!linkPos || linkPos.value <= 0) return { available: false, share: null, reason: 'no-link-holding', label: 'Unavailable' };
    const capPct = isNum(rules && rules.techPct) ? rules.techPct : state.rules.techPct;
    const targetValue = (capPct / 100) * state.total;
    const tech = sim.after.tech;
    const counted = tech.formal + tech.purchase;
    const needed = targetValue - counted;
    if (needed <= EPS) {
      return { available: true, share: null, reason: 'cap-already-reached', capPct, label: 'Cap already reached without Iron Mountain', techPctAtZero: tech.pct };
    }
    const share = needed / linkPos.value;
    if (share > 1 + EPS) {
      return { available: true, share: null, reason: 'unreachable', capPct, label: 'Not reachable within 0–100% of the holding', maxPct: (counted + linkPos.value) / state.total * 100 };
    }
    return {
      available: true, share, reason: null, capPct,
      pctAtShare: capPct, valueAtShare: needed, linkValue: linkPos.value,
      label: null,
    };
  }

  // Preview a CANDIDATE basis. Pure: the adopted result is untouched.
  function previewIrmBasis(state, plan, rules, basis) {
    const adoptable = isBasisAdoptable(basis);
    const share = adoptable ? basisShare(basis) : null;
    const capPct = isNum(rules && rules.techPct) ? rules.techPct : state.rules.techPct;
    if (!adoptable) {
      return { basis: clone(basis), adoptable: false, share: null, tech: null, capPct, status: 'draft', reason: 'Enter a percentage between 0 and 100 to preview this choice.' };
    }
    const tech = computeTechExposure(state, plan && plan.amount > 0 ? plan : null, { id: basis.id, share });
    return {
      basis: clone(basis), adoptable: true, share,
      tech: { total: tech.total, pct: tech.pct, linkApplied: tech.linkApplied, headroomPts: tech.headroomPts },
      capPct,
      status: tech.pct > capPct + EPS ? 'cap-breach' : 'ok',
      reason: null,
    };
  }

  // --- Risk: three INDEPENDENT illustrative estimates, never summed ---------
  function stressScenarios(before, after, inputs) {
    const bi = (before && before.stressInputs) || inputs || {};
    const ai = (after && after.stressInputs) || inputs || bi;
    const eqDrop = 0.10, rateRise = 0.01, techDrop = 0.20;
    return [
      {
        id: 'equity-market', title: 'Equity market falls 10%', trigger: 'Uses each holding’s equity beta.',
        factor: eqDrop, basis: 'beta',
        before: (bi.equityBetaValue || 0) * eqDrop,
        after: (ai.equityBetaValue || 0) * eqDrop,
        expl: 'Adding a high-beta stock raises the portfolio’s market sensitivity, so the same 10% fall costs more after the trade.',
      },
      {
        id: 'rates', title: 'Interest rates rise 1 point', trigger: 'Uses bond duration.',
        factor: rateRise, basis: 'duration',
        before: (bi.bondDurValue || 0) * rateRise,
        after: (ai.bondDurValue || 0) * rateRise,
        expl: 'The trade spends cash, not bonds, so rate sensitivity is unchanged before and after.',
      },
      {
        id: 'formal-tech', title: 'Tech-sector holdings fall 20%', trigger: 'Uses formal IT-sector holdings.',
        factor: techDrop, basis: 'formal-it',
        before: (bi.formalItValue || 0) * techDrop,
        after: (ai.formalItValue || 0) * techDrop,
        expl: 'The new shares add to formal tech holdings, so a tech downturn hits harder after the trade.',
      },
    ];
    // The link holding's revenue share is a business proxy, never a price-risk factor.
  }

  // --- Claims check (preset matching against pinned corpus, not research) ---
  const norm = s => String(s == null ? '' : s)
    .replace(/[\u2018\u2019\u201B]/g, "'").replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-').replace(/\u00a0/g, ' ')
    .toLowerCase().replace(/\s+/g, ' ').trim();
  // Matching key: punctuation-insensitive but keeps digits and % (so "about 90 %"
  // matches "about 90%" while "above 70%" never matches "above 80%"). CJK ideographs
  // are kept as well, so the pinned Simplified Chinese sample can be matched the same
  // way; ASCII behaviour is unchanged because the added range never matches Latin text.
  const key = s => norm(s).replace(/\s*%\s*/g, '%').replace(/[^a-z0-9%\u3400-\u4dbf\u4e00-\u9fff ]+/g, ' ').replace(/\s+/g, ' ').trim();
  const has = (hay, needle) => { const h = key(hay), n = key(needle); return !!n && h.indexOf(n) !== -1; };
  // Words are the unit of "covered by". A CJK run has no spaces, so it is compared
  // character by character; Latin tokens are compared whole, exactly as before.
  const words = s => key(s).split(' ').filter(w => w.length > 1)
    .reduce((out, w) => {
      if (/[\u3400-\u4dbf\u4e00-\u9fff]/.test(w)) for (const ch of w) out.push(ch);
      else out.push(w);
      return out;
    }, []);
  // True when every significant word of `part` appears in `whole` — used to
  // recognise the post's framing question, which is not itself an assessed claim.
  const isCoveredBy = (part, whole) => { const w = words(part); return w.length > 0 && w.every(x => words(whole).indexOf(x) !== -1); };

  // Sentences end on . ! ? in Latin text and on 。！？ in Chinese, which take no
  // following space. The Latin branch still requires the space, so English splitting
  // is exactly as it was.
  function splitSentences(text) {
    return norm(text).split(/(?:[.!?]+)\s+|[。！？]+/).map(s => s.replace(/^[,"\s]+|[,\s]+$/g, '')).filter(s => s.length > 1);
  }

  // Preset evidence matching: a statement is assessed ONLY when its own quoted
  // text appears in the input. Anything else is 'not-checked' and never inherits
  // the sample's findings, verdicts or evidence.
  function runClaimCheck(text, corpus) {
    const input = String(text == null ? '' : text);
    if (!norm(input)) return { ran: false, reason: 'empty-input', input: '', isSample: false, matched: [], unassessed: [], unmatched: [], notCheckedStatements: [], counts: { matched: 0, direct: 0, partial: 0, unassessed: 0, notChecked: 0, absent: 0 }, answer: null, question: null, sample: clone(corpus.sample), documents: clone(corpus.documents), retrieval: clone(corpus.retrieval) };
    const statements = (corpus.statements || []).map(s => {
      const matched = has(input, s.quote);
      return {
        id: s.id, quote: s.quote, nature: s.nature,
        status: matched ? 'assessed' : 'not-checked',
        verdict: matched ? s.verdict : null,
        found: matched ? s.found : null,
        gaps: matched ? clone(s.gaps || []) : [],
        explain: matched ? s.explain : null,
        evidence: matched ? clone(s.evidence || []).map(e => Object.assign({}, e, { document: clone((corpus.documents || {})[e.doc] || null) })) : [],
      };
    });
    const unassessed = (corpus.notChecked || []).filter(n => has(input, n.quote))
      .map(n => ({ quote: n.quote, why: n.why, status: 'unassessed' }));
    const matched = statements.filter(s => s.status === 'assessed');
    const questionText = corpus.answer && corpus.answer.question ? corpus.answer.question : null;
    const covered = matched.map(m => m.quote).concat(unassessed.map(u => u.quote));
    const unmatched = splitSentences(input).filter(s => !covered.some(q => has(q, s) || has(s, q)) && !(questionText && isCoveredBy(s, questionText)));
    // The scripted overall answer belongs to the sample post only.
    const isSample = corpus.sample ? key(input) === key(corpus.sample.text) : false;
    const counts = {
      matched: matched.length,
      direct: matched.filter(m => m.verdict === 'direct').length,
      partial: matched.filter(m => m.verdict === 'partial').length,
      unassessed: unassessed.length,
      // sentences of the input this corpus has nothing pinned for -> "Not checked"
      notChecked: unmatched.length,
      // corpus statements simply absent from this input (not a verdict about them)
      absent: statements.filter(s => s.status === 'not-checked').length,
    };
    return {
      ran: true, reason: null, input, isSample,
      matched, unassessed, unmatched,
      notCheckedStatements: statements.filter(s => s.status === 'not-checked'),
      counts,
      question: questionText ? { text: questionText, found: splitSentences(input).some(s => isCoveredBy(s, questionText)) } : null,
      answer: isSample && matched.length ? { text: corpus.answer.text, note: corpus.answer.note, applicable: true } : { text: null, note: null, applicable: false, reason: isSample ? 'No statement matched.' : 'The scripted overall answer applies to the sample post only.' },
      sample: clone(corpus.sample),
      documents: clone(corpus.documents),
      retrieval: clone(corpus.retrieval),
    };
  }

  // --- Decision summary ----------------------------------------------------
  // A frozen record. Everything needed to reproduce the saved view is deep-copied:
  // the plan and its price/shares, the before and after portfolio pictures, the
  // checks, the applied rules, the Iron Mountain basis and its confirmation status,
  // and the completed claims findings with their evidence and sources. Unapplied
  // drafts never enter a snapshot — the caller passes the applied values only.
  function snapshotClaim(claimResult) {
    if (!claimResult || !claimResult.ran) {
      return { ran: false, text: null, isSample: false, counts: null, answer: null, statements: [], unassessed: [], retrieval: null };
    }
    return {
      ran: true,
      text: claimResult.input,
      isSample: !!claimResult.isSample,
      counts: clone(claimResult.counts),
      answer: claimResult.answer
        ? { text: claimResult.answer.text, applicable: !!claimResult.answer.applicable, note: claimResult.answer.note || null }
        : null,
      statements: claimResult.matched.map(m => ({
        id: m.id, quote: m.quote, nature: m.nature, verdict: m.verdict,
        found: m.found, gaps: clone(m.gaps || []),
        evidence: clone(m.evidence || []).map(e => ({
          doc: e.doc, loc: e.loc, type: e.type,
          page: e.page === undefined ? null : e.page,
          paraphrase: e.paraphrase,
          document: e.document
            ? { name: e.document.name, date: e.document.date, period: e.document.period, scope: e.document.scope, url: e.document.url }
            : null,
        })),
      })),
      unassessed: claimResult.unassessed.map(u => ({ quote: u.quote, why: u.why })),
      retrieval: clone(claimResult.retrieval || null),
    };
  }

  function buildSummarySnapshot(state, plan, rules, basis, claimResult, savedAt) {
    const sim = simulateTrade(state, plan, basis);
    const checks = sim.valid ? checkLimits(sim.before, sim.after, rules, sim.funding) : null;
    return {
      savedAt: savedAt || null,
      valid: sim.valid,
      plan: {
        stockId: plan ? plan.stockId : null,
        name: state.target && plan && plan.stockId === state.target.id ? state.target.name : null,
        amount: sim.amount, shares: sim.shares, price: sim.price, spent: sim.spent,
      },
      rules: clone(rules),
      // `reviewed` separates an explicitly adopted 0% from "not counted yet"
      irmBasis: {
        id: basis ? basis.id : 'formal',
        label: (basis && basis.label) || null,
        share: basisShare(basis),
        reviewed: !!(basis && basis.reviewed),
      },
      claim: snapshotClaim(claimResult),
      checks: checks ? {
        companies: clone(checks.companies),
        tech: clone(checks.tech),
        allocation: clone(checks.allocation),
        outcomeList: clone(checks.outcomes),
        techPct: checks.tech.afterPct, techStatus: checks.tech.status,
        cashRemaining: sim.funding.remaining,
        equityPct: sim.after.allocation.equity.pct, bondsPct: sim.after.allocation.bonds.pct,
        outcomes: checks.outcomes.map(o => o.kind + ':' + (o.id || o.scope)),
      } : null,
      before: sim.before ? clone(sim.before) : null,
      after: sim.after ? clone(sim.after) : null,
      funding: clone(sim.funding),
      stress: sim.valid ? clone(stressScenarios(sim.before, sim.after)) : null,
    };
  }

  // Freshness compares material inputs and statuses. Claim *content* counts on its
  // own: two different texts can produce identical counts and still differ.
  function isSummaryOutdated(snapshot, state, plan, rules, basis, claimResult) {
    if (!snapshot) return { outdated: true, diffs: [{ field: 'record', saved: null, current: 'none' }] };
    const diffs = [];
    const sim = simulateTrade(state, plan, basis);
    const cur = {
      stockId: plan ? plan.stockId : null, amount: sim.amount, shares: sim.shares,
    };
    if (snapshot.plan.stockId !== cur.stockId) diffs.push({ field: 'stock', saved: snapshot.plan.stockId, current: cur.stockId });
    if (Math.abs((snapshot.plan.amount || 0) - (cur.amount || 0)) > EPS) diffs.push({ field: 'amount', saved: snapshot.plan.amount, current: cur.amount });
    if ((snapshot.plan.shares || 0) !== (cur.shares || 0)) diffs.push({ field: 'shares', saved: snapshot.plan.shares, current: cur.shares });
    for (const k of ['issuerPct', 'techPct', 'eqMin', 'eqMax', 'fiMin', 'fiMax']) {
      if (Math.abs((snapshot.rules[k] || 0) - (rules[k] || 0)) > EPS) diffs.push({ field: 'rules.' + k, saved: snapshot.rules[k], current: rules[k] });
    }
    const savedId = snapshot.irmBasis ? snapshot.irmBasis.id : 'formal';
    const curId = basis ? basis.id : 'formal';
    // two methods can carry the same share (formal 0% vs a custom 0%) and still be
    // a different recorded decision
    if (savedId !== curId) diffs.push({ field: 'irmBasis.id', saved: savedId, current: curId });
    const curShare = basisShare(basis);
    if (Math.abs((snapshot.irmBasis ? snapshot.irmBasis.share : 0) - curShare) > EPS) diffs.push({ field: 'irmBasis', saved: snapshot.irmBasis && snapshot.irmBasis.share, current: curShare });
    const curReviewed = !!(basis && basis.reviewed);
    const savedReviewed = !!(snapshot.irmBasis && snapshot.irmBasis.reviewed);
    if (savedReviewed !== curReviewed) diffs.push({ field: 'irmReviewed', saved: savedReviewed ? 'applied' : 'not counted yet', current: curReviewed ? 'applied' : 'not counted yet' });
    const curRan = !!(claimResult && claimResult.ran);
    const savedRan = !!(snapshot.claim && snapshot.claim.ran);
    if (curRan !== savedRan) diffs.push({ field: 'claim', saved: savedRan ? 'checked' : 'not checked', current: curRan ? 'checked' : 'not checked' });
    else if (curRan) {
      const savedText = snapshot.claim.text, curText = claimResult.input;
      if (String(savedText == null ? '' : savedText) !== String(curText == null ? '' : curText)) {
        diffs.push({ field: 'claim.text', saved: 'the checked text', current: 'different text' });
      }
      const sc = snapshot.claim.counts || {}, cc = claimResult.counts || {};
      for (const k of ['matched', 'direct', 'partial', 'unassessed', 'notChecked']) {
        if (cc[k] !== sc[k]) diffs.push({ field: 'claim.' + k, saved: sc[k], current: cc[k] });
      }
    }
    return { outdated: diffs.length > 0, diffs };
  }

  // --- Account import ------------------------------------------------------
  // The connect screen reads the holdings and reconciles them before anything is
  // presented as a portfolio. Each step computes its own figures from the data;
  // a step that does not reconcile stops the import and says what disagreed.
  // Nothing here is a placeholder or a fixed string: the detail sentences quote
  // the numbers that were actually checked.

  const MONEY_TOL = 0.005;   // half a cent: values are reported to the cent
  const group3 = n => String(Math.round(Math.abs(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const usd0 = v => (v < 0 ? '-$' : '$') + group3(v);
  const usd2 = v => (v < 0 ? '-$' : '$') + group3(Math.floor(Math.abs(v))) + '.' + String(Math.round(Math.abs(v) * 100) % 100).padStart(2, '0');
  const pct0 = v => String(round(v, 0));
  const weights = o => Object.keys(o || {}).map(k => [k, o[k]]);

  // Display facts for the connect screen. The account number is masked here, so
  // the unmasked value never reaches the DOM.
  function accountSummary(state) {
    const a = state.account || {};
    const num = String(a.number == null ? '' : a.number);
    const last4 = num.replace(/\D/g, '').slice(-4);
    const securities = state.positions.filter(p => p.kind !== 'cash');
    return {
      broker: a.broker || null,
      number: num || null,
      numberMasked: last4 ? '\u2022\u2022\u2022\u2022' + last4 : null,
      currency: a.currency || 'USD',
      asOf: a.asOf || null,
      total: state.total,
      securitiesCount: securities.length,
      securitiesValue: securities.reduce((s, p) => s + (p.value || 0), 0),
      cash: state.cash,
      positionCount: state.positions.length,
    };
  }

  const IMPORT_STEPS = [
    {
      id: 'account',
      label: 'Account identified',
      run(state) {
        const s = accountSummary(state);
        if (!s.broker || !s.numberMasked) {
          return { ok: false, detail: 'The file carries no broker name or account number, so there is no account to connect.' };
        }
        return { ok: true, detail: `${s.broker} ${s.numberMasked} \u00b7 ${s.currency} \u00b7 holdings as of ${s.asOf || 'an unstated date'}.` };
      },
    },
    {
      id: 'holdings',
      label: 'Holdings read',
      run(state) {
        const rows = state.positions;
        if (!Array.isArray(rows) || !rows.length) return { ok: false, detail: 'No holdings were found in the file.' };
        const kinds = { equity: 0, bond: 0, cash: 0 };
        for (const p of rows) {
          if (!p || !p.id || !p.name) return { ok: false, detail: `A holding is missing its identifier or name${p && p.id ? ` (${p.id})` : ''}.` };
          if (!own(kinds, p.kind)) return { ok: false, detail: `${p.id} has holding type "${p.kind}" \u2014 expected equity, bond or cash.` };
          if (!isNum(p.value) || p.value < 0) return { ok: false, detail: `${p.id} has no usable market value.` };
          kinds[p.kind] += 1;
        }
        if (kinds.cash !== 1) return { ok: false, detail: `Expected exactly one cash holding, found ${kinds.cash}.` };
        return { ok: true, detail: `${rows.length} holdings \u2014 ${kinds.equity} equity, ${kinds.bond} bond, ${kinds.cash} cash.` };
      },
    },
    {
      id: 'line-values',
      label: 'Quantity \u00d7 price',
      run(state) {
        const priced = state.positions.filter(p => p.kind !== 'cash');
        if (!priced.length) return { ok: false, detail: 'There are no priced holdings to check.' };
        for (const p of priced) {
          if (!isNum(p.qty) || !isNum(p.price)) return { ok: false, detail: `${p.id} has no quantity or no price, so its reported value cannot be checked.` };
          const calc = p.qty * p.price;
          if (Math.abs(calc - p.value) > MONEY_TOL) {
            return {
              ok: false, expected: round(calc, 2), actual: round(p.value, 2),
              detail: `${p.id}: ${p.qty} \u00d7 ${usd2(p.price)} = ${usd2(calc)}, but the file reports ${usd2(p.value)}.`,
            };
          }
        }
        return { ok: true, detail: `Matches the reported value on all ${priced.length} priced holdings.` };
      },
    },
    {
      id: 'total',
      label: 'Holdings add up',
      run(state) {
        if (!isNum(state.total)) return { ok: false, detail: 'The file reports no account total to check against.' };
        const sum = state.positions.reduce((a, p) => a + (p.value || 0), 0);
        if (Math.abs(sum - state.total) > MONEY_TOL) {
          return {
            ok: false, expected: round(state.total, 2), actual: round(sum, 2),
            detail: `The holdings add to ${usd2(sum)} but the account total is reported as ${usd2(state.total)} \u2014 a difference of ${usd2(Math.abs(sum - state.total))}.`,
          };
        }
        return { ok: true, detail: `${usd0(sum)} across ${state.positions.length} holdings, matching the reported account total.` };
      },
    },
    {
      id: 'cash',
      label: 'Cash reconciles',
      run(state) {
        const s = accountSummary(state);
        const implied = state.total - s.securitiesValue;
        if (Math.abs(implied - s.cash) > MONEY_TOL) {
          return {
            ok: false, expected: round(implied, 2), actual: round(s.cash, 2),
            detail: `Cash is reported as ${usd2(s.cash)}, but the account total less securities implies ${usd2(implied)}.`,
          };
        }
        return { ok: true, detail: `${usd0(s.cash)} = ${usd0(state.total)} total \u2212 ${usd0(s.securitiesValue)} in securities. Cash is the only funding source.` };
      },
    },
    {
      id: 'sectors',
      label: 'Sector weights',
      run(state) {
        for (const p of state.positions) {
          const w = weights(p.sectors);
          const sum = w.reduce((a, [, v]) => a + (isNum(v) ? v : 0), 0);
          if (sum > 1 + EPS) return { ok: false, detail: `${p.id}'s sector weights add to ${pct0(sum * 100)}%, above 100%.` };
          const unknown = w.find(([k]) => !own(state.sectorNames, k));
          if (unknown) return { ok: false, detail: `${p.id} is classified under "${unknown[0]}", which is not a declared sector.` };
        }
        const other = computeSectorBreakdown(state, null).other;
        return { ok: true, detail: `Within 100% on every holding. ${usd0(other.value)} of equity belongs to no declared sector and is reported as \u201cOther equity\u201d.` };
      },
    },
    {
      id: 'look-through',
      label: 'ETF look-through',
      run(state) {
        let funds = 0;
        for (const p of state.positions) {
          const w = weights(p.look);
          let sum = 0;
          for (const [id, v] of w) {
            if (!state.coveredIds.includes(id)) return { ok: false, detail: `${p.id} looks through to "${id}", which is not a covered company.` };
            if (!isNum(v) || v < 0) return { ok: false, detail: `${p.id} has an unusable look-through weight for ${id}.` };
            sum += v;
          }
          if (sum > 1 + EPS) return { ok: false, detail: `${p.id}'s look-through weights add to ${pct0(sum * 100)}%, above 100% \u2014 that would count part of the holding twice.` };
          if (sum > EPS && sum < 1 - EPS) funds += 1;
        }
        const ids = state.coveredIds;
        return { ok: true, detail: `${funds} funds look through to ${ids.length} covered companies (${ids.join(', ')}); weights stay within 100%, so nothing is counted twice.` };
      },
    },
    {
      id: 'risk-inputs',
      label: 'Risk inputs',
      run(state) {
        const eq = state.positions.filter(p => p.kind === 'equity');
        const noBeta = eq.filter(p => !isNum(p.beta)).map(p => p.id);
        if (noBeta.length) return { ok: false, detail: `No beta supplied for ${noBeta.join(', ')}, so market sensitivity cannot be computed.` };
        const bonds = state.positions.filter(p => p.kind === 'bond');
        const noDur = bonds.filter(p => !isNum(p.dur)).map(p => p.id);
        if (noDur.length) return { ok: false, detail: `No duration supplied for ${noDur.join(', ')}, so rate sensitivity cannot be computed.` };
        const t = state.target;
        if (!t || !isNum(t.price) || t.price <= 0) return { ok: false, detail: 'The proposed purchase has no usable reference price.' };
        if (!isNum(t.beta)) return { ok: false, detail: `${t.id} has no beta, so the purchase cannot be risk-checked.` };
        if (!state.coveredIds.includes(t.id)) return { ok: false, detail: `${t.id} is not on the covered-company list, so concentration cannot be checked.` };
        return { ok: true, detail: `Beta for all ${eq.length} equity holdings, duration for all ${bonds.length} bond holdings, and a ${usd2(t.price)} reference price with beta ${round(t.beta, 2)} for ${t.id}.` };
      },
    },
    {
      id: 'limits',
      label: 'Your limits',
      run(state) {
        const v = validateRules(state.rules);
        if (!v.ok) return { ok: false, detail: `The default limits are unusable: ${v.reason}` };
        const r = state.rules;
        return { ok: true, detail: `Company cap ${pct0(r.issuerPct)}%, technology-related cap ${pct0(r.techPct)}%, equity target ${pct0(r.eqMin)}\u2013${pct0(r.eqMax)}%, bond target ${pct0(r.fiMin)}\u2013${pct0(r.fiMax)}%.` };
      },
    },
  ];

  function own(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }

  // One step, computed on demand — the connect screen runs these in order and
  // shows each result as it is produced.
  function importStep(data, index) {
    const step = IMPORT_STEPS[index];
    if (!step) return null;
    const state = buildState(data);
    let r;
    try {
      r = step.run(state) || {};
    } catch (err) {
      r = { ok: false, detail: `${step.label} could not be checked: ${err && err.message ? err.message : err}` };
    }
    return {
      id: step.id, label: step.label, index,
      ok: !!r.ok, detail: String(r.detail || ''),
      expected: r.expected === undefined ? null : r.expected,
      actual: r.actual === undefined ? null : r.actual,
    };
  }

  function importStepCount() { return IMPORT_STEPS.length; }

  // Labels only, so the connect screen can show which checks are still to come.
  function importStepLabels() { return IMPORT_STEPS.map(s => ({ id: s.id, label: s.label })); }

  // Runs every step and stops at the first one that does not reconcile.
  function importAccount(data) {
    const steps = [];
    let failure = null;
    for (let i = 0; i < IMPORT_STEPS.length; i++) {
      const s = importStep(data, i);
      steps.push(s);
      if (!s.ok) { failure = s; break; }
    }
    return { ok: !failure, steps, failure, summary: accountSummary(buildState(data)) };
  }

  global.PTLCalc = {
    // shaping + helpers
    buildState, availableCash, computeShares, basisShare, isBasisAdoptable, round,
    // validation
    validateAmount, validateRules, validateIrmShare,
    // aggregation
    computeAllocation, computeCompanyExposure, computeTechExposure, computeSectorBreakdown, adjustSectors, computeBeta,
    // simulation + checks
    snapshotPortfolio, simulateTrade, checkLimits, checkFunding,
    // Iron Mountain
    irmCapThreshold, previewIrmBasis,
    // risk
    stressScenarios,
    // claims
    runClaimCheck,
    // summary
    buildSummarySnapshot, isSummaryOutdated,
    // account import
    accountSummary, importStepCount, importStepLabels, importStep, importAccount,
  };
})(typeof window !== 'undefined' ? window : globalThis);
