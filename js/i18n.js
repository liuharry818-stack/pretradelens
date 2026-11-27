/* ============================================================================
   Pre-Trade Lens — language layer

   One centralized dictionary drives the whole page. Nothing in the app is
   rewritten to speak two languages: every value builder, activity recorder and
   help topic keeps producing English, and this layer translates the finished
   text on its way into the DOM. That keeps the calculations, the case data and
   the recorded history as the single source of truth — a saved summary or an
   activity entry is never recalculated or re-worded when the language changes,
   it is only displayed in the other language.

   Three kinds of entry live in the dictionary:

     exact      a whole text run, e.g. "Find disclosure evidence"
     composite  a sentence broken up by an inline control. The inline children
                are shown in ⟦…⟧ markers so the translator can see the whole
                sentence and still put the control where Chinese wants it:
                  "nothing changes until you press ⟦Apply this choice⟧."
                The markers are positional: their content is never used.
     pattern    a sentence with interpolated figures. `{1}`, `{2}` … stand for
                the interpolations in the order the code produces them, so the
                Chinese may reorder them. Figures, tickers, percentages, dates
                and currency always pass through untouched.

   Switching language only re-renders and re-translates. It never applies a
   rules draft, edits an input, records an activity entry, marks a summary
   outdated or replaces a saved record.
   ========================================================================== */
window.PTLI18N = (function () {
  'use strict';

  const DICT = Object.create(null);       // display key -> Simplified Chinese
  const RULES = [];                       // [RegExp, zhTemplate], longest literal first
  const KEEP = new Set();                 // strings that must stay English

  const ORIG = new WeakMap();             // element -> { raw: English text nodes, zh: what was written }
  const AORIG = new WeakMap();            // element -> { attr: { raw, zh } }
  const TOUCHED = new WeakSet();          // elements currently carrying a translation

  const ATTRS = ['placeholder', 'aria-label', 'title', 'alt'];
  const SKIP_TAG = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TITLE: 1 };
  // A textarea's own value is the user's text and is never rewritten, but its
  // placeholder and aria-label are chrome and are translated like any other attribute.
  const NO_TEXT = { TEXTAREA: 1 };
  const INLINE = {
    BUTTON: 1, B: 1, STRONG: 1, EM: 1, I: 1, CODE: 1, A: 1, SPAN: 1,
    SMALL: 1, LABEL: 1, SUP: 1, SUB: 1, ABBR: 1,
  };
  const M_OPEN = '\u27e6', M_CLOSE = '\u27e7';
  const SPLIT = /\u27e6[^\u27e7]*\u27e7/;

  let lang = 'en';
  let reportOn = true;
  const misses = new Set();

  /* ---------- dictionary registration ---------- */

  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

  // One flat map: exact keys, composite keys (with ⟦…⟧) and pattern keys
  // (with {1} {2} …) all live together, because a key never contains both.
  function register(map) {
    const pats = [];
    Object.keys(map || {}).forEach(k => {
      if (/\{\d+\}/.test(k)) pats.push({ en: k, zh: map[k] });
      else DICT[k] = map[k];
    });
    registerPatterns(pats);
  }

  function registerPatterns(list) {
    (list || []).forEach(p => {
      if (!p || !p.en || !p.zh) return;
      const parts = p.en.split(/\{(\d+)\}/);
      let src = '';
      for (let i = 0; i < parts.length; i++) src += (i % 2 === 0) ? esc(parts[i]) : '(.+?)';
      // the trailing capture must be greedy or a final figure loses its tail
      src = src.replace(/\(\.\+\?\)(?!.*\(\.\+\?\))/, '(.+)');
      RULES.push([new RegExp('^' + src + '$'), p.zh, literalLen(p.en)]);
    });
    RULES.sort((a, b) => b[2] - a[2]);
  }

  const literalLen = s => s.replace(/\{\d+\}/g, '').length;

  // Proper nouns, fund and company legal names, document titles, tickers and
  // source links stay exactly as the case data supplies them.
  function keep(list) { (list || []).forEach(s => KEEP.add(s)); }

  /* ---------- lookup ---------- */

  function t(key) {
    if (lang !== 'zh' || !key) return key;
    if (KEEP.has(key)) return key;
    const hit = DICT[key];
    if (hit !== undefined) return hit;
    if (/\{\d+\}/.test(key)) return report(key);      // a stray marker never matches
    for (let i = 0; i < RULES.length; i++) {
      const m = RULES[i][0].exec(key);
      if (!m) continue;
      return fill(RULES[i][1], m, 0);
    }
    return report(key);
  }

  // Every key that reaches the dictionary and comes back untranslated is recorded,
  // so coverage can be audited from the console instead of by eyeballing the page.
  function report(key) {
    if (!misses.has(key)) {
      misses.add(key);
      if (reportOn) console.warn('[PTL i18n] no zh entry for:', key);
    }
    return key;
  }

  // A pattern placeholder usually holds a figure, but some hold prose the code
  // interpolated from the case data — a sector name, a basis label, a filing
  // period. Those get one silent lookup of their own: translated when they are a
  // dictionary key in their own right, passed through untouched when they are not.
  // Silent, because reporting here would flag every percentage and dollar amount
  // in the app as missing.
  function soft(key, depth) {
    if (!key || (depth || 0) > 3 || !isProse(key)) return key;
    if (KEEP.has(key)) return key;
    const hit = DICT[key];
    if (hit !== undefined) return hit;
    if (/\{\d+\}/.test(key)) return key;
    for (let i = 0; i < RULES.length; i++) {
      const m = RULES[i][0].exec(key);
      if (!m) continue;
      return fill(RULES[i][1], m, (depth || 0) + 1);
    }
    return key;
  }

  function fill(tpl, m, depth) {
    let out = tpl;
    for (let g = 1; g < m.length; g++) out = out.split('{' + g + '}').join(softList(m[g], depth));
    return out;
  }

  // Some sentences are assembled by joining independent fragments with "; " — the
  // saved-record diff list is one, and it can carry any number of fragments. The
  // joined phrase is not a key of its own, so the split is tried first, and taken
  // only when every fragment translates: a semicolon inside an ordinary sentence
  // must not be rewritten, and a greedy whole-string rule must not swallow the list.
  function softList(key, depth) {
    if (key.indexOf('; ') !== -1) {
      const parts = key.split('; ');
      const zh = parts.map(p => soft(p, depth));
      if (zh.every((v, i) => v !== parts[i])) return zh.join('\uff1b');
    }
    return soft(key, depth);
  }

  /* ---------- keys ---------- */

  const norm = s => s.replace(/\s+/g, ' ').trim();

  function isProse(s) { return /[A-Za-z]{2,}/.test(s); }

  function qualifies(el) {
    if (SKIP_TAG[el.tagName] || el.hasAttribute('data-no-i18n')) return false;
    if (el.closest('template') || el.closest('[data-no-i18n]')) return false;
    return true;
  }

  // The display key of an element: its own text with one ⟦child⟧ marker per
  // direct element child, so a sentence split by a button or a <b> is still one
  // translatable unit.
  function displayKey(el) {
    let s = '';
    const kids = el.childNodes;
    for (let i = 0; i < kids.length; i++) {
      const c = kids[i];
      if (c.nodeType === 3) s += c.nodeValue;
      else if (c.nodeType === 1) s += M_OPEN + (c.textContent || '') + M_CLOSE;
    }
    return norm(s);
  }

  function isComposite(el) {
    let text = false, inline = 0;
    const kids = el.childNodes;
    for (let i = 0; i < kids.length; i++) {
      const c = kids[i];
      if (c.nodeType === 3) { if (isProse(c.nodeValue)) text = true; }
      else if (c.nodeType === 1) { if (!INLINE[c.tagName]) return false; inline++; }
    }
    return text && inline > 0 && (el.textContent || '').length <= 600;
  }

  function textChildren(el) {
    const out = [];
    const kids = el.childNodes;
    for (let i = 0; i < kids.length; i++) if (kids[i].nodeType === 3) out.push(kids[i]);
    return out;
  }

  /* ---------- apply / restore ----------
     Each translated element remembers the English it was translated from and the
     Chinese that was written in its place. On the next pass the two are compared
     with what is actually in the DOM: still our Chinese, so put the English back
     and translate again; something else, so the value binder wrote a new English
     source since the last pass and that becomes the new original. Without the
     second branch an element bound to a changing value — a pill, a share count, a
     notice — would be pinned forever to the first English text it ever carried. */

  function restoreEl(el) {
    const rec = ORIG.get(el);
    if (!rec) return;
    const nodes = textChildren(el);
    const ours = rec.zh && rec.zh.length === nodes.length &&
      rec.zh.every((v, i) => nodes[i].nodeValue === v);
    if (ours) {
      for (let i = 0; i < nodes.length && i < rec.raw.length; i++) {
        if (nodes[i].nodeValue !== rec.raw[i]) nodes[i].nodeValue = rec.raw[i];
      }
    } else {
      rec.raw = nodes.map(n => n.nodeValue);
    }
    TOUCHED.delete(el);
  }

  function applyKey(el, key) {
    const zh = t(key);
    if (zh === key) return false;
    const nodes = textChildren(el);
    let rec = ORIG.get(el);
    if (!rec) { rec = { raw: nodes.map(n => n.nodeValue), zh: null }; ORIG.set(el, rec); }
    const pieces = zh.split(SPLIT);
    const kids = el.childNodes;
    const wrote = [];
    let slot = 0;
    for (let i = 0; i < kids.length; i++) {
      const c = kids[i];
      if (c.nodeType === 1) { slot++; continue; }
      if (c.nodeType !== 3) continue;
      const want = pieces[slot] !== undefined ? pieces[slot] : '';
      if (c.nodeValue !== want) c.nodeValue = want;
      wrote.push(want);
    }
    rec.zh = wrote;
    TOUCHED.add(el);
    return true;
  }

  function applyAttrs(el) {
    let changed = false;
    for (let a = 0; a < ATTRS.length; a++) {
      const name = ATTRS[a];
      const v = el.getAttribute(name);
      if (!v || !isProse(v)) continue;
      const k = norm(v);
      const zh = t(k);
      if (zh === k) continue;
      if (!AORIG.has(el)) AORIG.set(el, {});
      const store = AORIG.get(el);
      if (!store[name]) store[name] = { raw: v, zh: v };
      store[name].zh = zh;
      if (v !== zh) { el.setAttribute(name, zh); changed = true; }
    }
    return changed;
  }

  function restoreAttrs(el) {
    const store = AORIG.get(el);
    if (!store) return;
    Object.keys(store).forEach(name => {
      const rec = store[name];
      const cur = el.getAttribute(name);
      if (cur === rec.zh) { if (cur !== rec.raw) el.setAttribute(name, rec.raw); }
      else rec.raw = cur === null ? rec.raw : cur;
    });
  }

  /* ---------- the pass ---------- */

  function collect(root) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT);
    const els = [root.nodeType === 1 ? root : null];
    let n;
    while ((n = walker.nextNode())) els.push(n);
    return els;
  }

  // Everything goes back to the English source before anything is translated. Without
  // this a second pass would read an already-translated child inside a composite
  // sentence, or an already-translated attribute, and look up Chinese as if it were
  // the source — which silently produces no match at all.
  function restoreAll(els) {
    for (let i = 0; i < els.length; i++) {
      const el = els[i];
      if (!el) continue;
      if (TOUCHED.has(el)) restoreEl(el);
      if (AORIG.has(el)) restoreAttrs(el);
    }
  }

  // Runs after every render and after every language switch.
  function translateTree(root) {
    root = root || document.body;
    if (!root) return;
    const els = collect(root);
    restoreAll(els);
    if (lang === 'en') {
      if (document.title !== ORIG_TITLE) document.title = ORIG_TITLE;
      return;
    }
    for (let i = 0; i < els.length; i++) {
      const el = els[i];
      if (!el || !qualifies(el)) continue;
      applyAttrs(el);
      if (NO_TEXT[el.tagName]) continue;
      const nodes = textChildren(el);
      if (!nodes.length) continue;
      let prose = false;
      for (let j = 0; j < nodes.length; j++) if (isProse(nodes[j].nodeValue)) { prose = true; break; }
      if (prose) applyKey(el, displayKey(el));
    }
    const zhTitle = t(norm(ORIG_TITLE));
    if (zhTitle !== document.title) document.title = zhTitle;
  }

  let ORIG_TITLE = (typeof document !== 'undefined' && document.title) || '';

  /* ---------- language ---------- */

  function setLang(l) {
    lang = l === 'zh' ? 'zh' : 'en';
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
      document.body.classList.toggle('lang-zh', lang === 'zh');
    }
    return lang;
  }

  const getLang = () => lang;

  return {
    register, registerPatterns, keep, t, translateTree,
    setLang, getLang,
    displayKey, isComposite, norm,
    get misses() { return Array.from(misses); },
    clearMisses() { misses.clear(); },
    reportMisses(on) { reportOn = !!on; },
    MARKERS: { open: M_OPEN, close: M_CLOSE },
  };
})();
