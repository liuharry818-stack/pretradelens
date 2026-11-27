# Pre-Trade Lens — Demo

A pre-trade decision-support demo for self-directed investors. It reads the holdings you
already own and checks **one** proposed purchase against **your own** limits — a
single-company cap, a technology-related cap and your allocation targets — before you place
it. One NVIDIA buy case, about three minutes, desktop-only, in English and Simplified
Chinese.

It does not trade, it never sells anything, and nothing leaves the page: there is no
sign-in, no network request and no live research, and every figure is produced inside the
browser from one pinned data file.

---

## Open it

Double-click **`index.html`**. No server, no build step, no dependencies.

Double-click **`checks.html`** instead to run the 274 calculation assertions and see them
pass or fail one by one.

The case data travels in `js/case-data.js`, a classic-script mirror of `case.json`, because
browsers block `fetch()` on a `file://` page but load `<script>` tags freely. `case.json`
stays the source of truth — if you edit it, regenerate the mirror. Serving over HTTP behaves
identically (`python -m http.server 8000`); the mirror is read first and `fetch` is only the
fallback. If neither works, a red banner under the header says so.

---

## Present it

Double-click **`keynote.html`** for the demo-day deck: fourteen slides that follow the
timed talk track, in the product's own colours.

It is not a set of screenshots. It loads `js/case-data.js` and `js/calc.js` and computes
every figure on the fly, so a slide cannot disagree with the product, and it runs the 274
assertions in the browser and prints the real pass count. One slide opens the live
`index.html` full-screen, unscaled, and keeps its state while you move back and forth.

| Key | Action |
|---|---|
| `→` `Space` `PageDown` | reveal the next build-in, then the next slide |
| `←` `PageUp` | take a build-in back, then the previous slide |
| `Home` / `End` | first / last slide |
| `N` | presenter notes — the verbatim script line and its timestamp, never projected |
| `F` | full screen |
| `D` | jump straight to the live demo (`Esc` or the ✕ comes back) |

The clickable chapter rail at the top and the ‹ › controls at the bottom do the same by
mouse. A slide's address is its id, so `keynote.html#s-irm` opens directly on Business
connections. The clock in the corner starts on your first keypress.

Interactive slides: run the nine reconciliations; open any statement to see its finding,
its evidence and what it does not prove; drag the purchase amount and watch the cap check
recompute; pick an Iron Mountain basis; save the snapshot and then change the trade to see
it marked outdated with the real differences.

---

## Using the page

### The frame

| Where | What it holds |
|---|---|
| Header | the product name, a *Demo* badge, the **English / 简体中文** switch, *Guide* (narrow screens only) and *Reset* |
| Portfolio overview | total, equity / bonds / cash with percentages, a **Before / After** toggle, and *View portfolio*, which opens six tabs: Overview, Holdings, Companies, Sectors, Risk, Business connections |
| Navigation | the three numbered views; you can jump between them at any time |
| Left rail | *Your plan* — the stock selector, the amount field and slider, estimated shares, your applied limits and the inline rules editor |
| Main column | the results for the view you are on |
| Right edge | two vertical tabs into the drawer: **Agent activity** (with a count badge) and **Help** |
| Footer | one compliance line, identical on all four screens |

### 00 Import portfolio

The journey starts here, and nothing downstream is reachable until it completes. One card
names the account — *Mirae Asset ••••4821 · holdings as of 2026-09-30* — with a **Connect**
action. There is no username, no password and no broker logo; it is a read-only step.

Connecting runs nine real reconciliations against the supplied file, one at a time, each
quoted with the figures it actually computed: account identified → holdings read →
quantity × price → holdings add up → cash reconciles → sector weights → ETF look-through →
risk inputs → your limits. Checks not yet run are listed as queued.

- **All nine pass** → the page drops into ① Claims check.
- **One fails** → the import stops on that line and quotes the disagreement with both
  numbers. Nothing is loaded, the analysis stays unreachable, and *Try again* re-runs the
  same checks.

The pacing between checks is presentation only; no result is delayed, reordered or invented.

### 01 Claims check

Paste an investment post (or press *Load sample post*) and press **Find disclosure
evidence**. The text is split into statements and each is matched locally against twelve
pinned passages from four disclosure documents. Every statement gets one grade:

- **Direct support** — the disclosed figure matches.
- **Partial support** — the facts hold, but the wording goes further than the filings show.
- **Not checked** — no match in the pinned corpus. This is *not* a verdict of false; it
  means no assessed evidence exists either way.

Each finding carries its evidence, the document and page it came from, an official-source
link, and a *What it does not prove* line. A scripted overall answer appears for the sample
post alone. Findings never carry over to other text: edit the post and the sample's
conclusions stop applying.

The *Your plan* rail starts collapsed here and stays out of the way — the claims card does
not move when it opens or closes. Read the findings, then use **Continue to portfolio
impact →** at the foot of the view.

### 02 Portfolio impact

Three cards, in order.

**1 · Overview** — a conclusion banner, the before → after rows (single-company exposure,
technology exposure, cash, equity and bond allocation) and the five company checks. Every
cap breach is named, not just the first; funding is reported separately from the caps, so
*fundable from cash* never implies *within your limits*. Choose the stock and type or drag
an amount in the left rail — any value up to available cash is accepted, and there are no
preset amounts. An amount above cash is rejected as an input error with the shortfall, never
silently clamped.

**2 · Business connections** — Iron Mountain is formally real estate, but it houses and
operates the data centres that AI demand fills, so it is a *potential* technology
connection. Its line stays dashed and its amount stays out of the total until you adopt a
basis. Three choices are offered: keep the formal classification (0%), count the disclosed
FY2025 revenue share (~11.64%), or type your own percentage. Picking one is browsing —
nothing changes until you press **Apply this choice**, which confirms itself inline and
recomputes the technology exposure. *Reset to 0%* returns to the formal classification.
This step is entirely optional.

**3 · Stress test** — three independent illustrative estimates (equity market falls 10%,
interest rates rise 1 point, tech-sector holdings fall 20%), each shown before → after this
trade. They are never added together, and none is a forecast, a probability or a prediction
of loss.

Then **Save decision summary**. Once a record exists the button is replaced by *Saved · view
in Decision summary →*, which only navigates — replacing the record stays an explicit action
in ③.

### 03 Decision summary

One press of Save freezes the current plan, the applied rules, the adopted Iron Mountain
basis, the claims findings and their evidence, every check result, the charts and the
timestamp into a record that stops following the live inputs. Later edits leave it
untouched.

The strip at the top compares the **saved** record against the **current** plan and says
whether the record is *current* or *outdated*. That status is about freshness only — it says
nothing about whether the trade passes your limits, and a record can be current and still
show a cap breach (the breach reasons are listed inside it). Below the strip, *before /
after* means something different: the portfolio around the **saved** trade.

If the record is outdated, **Update decision summary** replaces it explicitly. There is no
plan rail on this screen; use **Back to analysis** to edit the trade.

### Language: English / 简体中文

The switch is in the header and changes every screen in place — no reload, no restart, no
request. English is the default; your choice survives navigation and Reset.

Switching is a display change and nothing else. It never applies a rules draft, edits an
input, records an activity entry, marks a saved record outdated or replaces it, and your
reading position is restored. Historical activity and saved summaries show their
**originally recorded** results in the new language; they are never recalculated from the
live plan.

Both languages read the same data, run the same calculations and produce the same figures.
Currency is never converted. Tickers, company and fund legal names, document titles, filing
section names, dates, percentages and source URLs stay as supplied. Quotations of the post
being checked follow the language you submitted; where a Chinese line quotes an English
filing, the original stays and the translation is labelled as such.

The sample post has its own pinned Chinese version with the same findings and evidence
coverage — an explicit mapping in the data file, not a live translation service. Terminology
is fixed: Claims check 投资观点核查 · Portfolio impact 投资组合影响 · Business connections
业务关联 · Decision summary 决策摘要 · Agent activity 智能体活动 · Outdated 待更新.

### Guide drawer

Two tabs, one shown at a time. On a desktop the drawer **docks** — it takes its own space
and the page stays readable and clickable beside it, so you can use the amount field, the
rules editor and the basis choices while the activity updates. Below 1000px it becomes an
overlay with a blocking scrim. ✕ and Esc close it. Opening or closing it never recomputes or
rebuilds a result.

**Agent activity** is an in-memory log of what actually happened, who handled each step and
what came out of it, newest first. Every step carries a role badge:

| Role | Covers |
|---|---|
| **Human** | your explicit choices — amounts, checks, applied rules, adopted basis, saved summary |
| **Data** | the supplied account data and pinned disclosures actually used; worded so nothing looks fetched live |
| **Code** | validation, local claim matching, evidence counts and every calculation |
| **LLM** | the preset overall answer and the scripted findings — labelled *Scripted*; there is no live model and no search |

Badges belong to a single step, never to a whole group, so one group can mix roles. A group
head shows a **processing** pill (Running / Completed / Failed / Cancelled) beside a separate
**result** pill, because a calculation can finish successfully and then find a breach. Only
steps that really happened are recorded: drafts and unapplied candidates record nothing,
consecutive amount edits merge into one group showing the latest result, superseded groups
keep the figures they produced and gain a short historical label, and Reset clears the whole
log. Nothing is persisted.

**Help and methods** holds the explanatory small print in nine anchored topics — Demo scope,
Claims and evidence, Holdings and coverage, Business connections, Rules and funding, Risk and
scenarios, Decision summaries, Sources, and Roles of Agent. Every place a long explanation
was removed from the results keeps a small link that opens this tab at that topic and flashes
it once, scrolling the drawer only, so the page keeps its reading position.

### The ring and the pauses

One soft ring marks the single control that continues the journey from wherever you actually
are. It is derived from live state on every render, so a step that is finished, skipped,
hidden, disabled or folded away is never pulsed, and nothing pulses while the import or a
claims check is genuinely running.

Around three results the ring is joined by a short **beat**: a reading pause, at most one
slow scroll, and a brief tint on a heading. A beat always starts *after* the result is
painted, so it can never delay a calculation or read as the machine working.

| Where you are | Cued |
|---|---|
| Import, idle | the account row |
| Import, running or done | nothing — a pulse there would read as processing |
| ① empty editor | *Load sample post* |
| ① post not yet checked | *Find disclosure evidence* |
| ① checked, still being read | nothing — a 1.6s pause, then one slow scroll through the findings |
| ① findings read | *Continue to portfolio impact →*, at the foot of ① |
| ② no stock | the stock selector |
| ② stock chosen, amount empty / invalid / unfundable | the amount field |
| ② first valid trade | nothing — a pause, then scroll to *2 · Business connections* and tint its heading and FY2025 disclosure line |
| ② no basis chosen yet | the *FY2025 revenue proxy* choice |
| ② a choice made, not applied | *Apply this choice* |
| ② just applied | nothing — tint the confirmation, then scroll to *3 · Stress test* |
| ② stress seen | *Save decision summary* |
| ② just saved | *Saved · view in Decision summary →* |
| ② record current, ③ already seen | the amount field, for a manual revision |
| ② record stale | *Continue to decision summary →* |
| ③ nothing saved | *← Back to portfolio impact* |
| ③ record stale | *Update decision summary*, scrolling to the Outdated notice once |
| ③ record current, not yet updated | *Back to analysis* |
| ③ record current after an update | *Reset* |

① never pulses the plan rail or the top navigation, so nothing pulls you off the findings
before you have read them. ② walks its three cards in order and never jumps from an entered
amount straight to Save. The basis stays optional: the revenue-share choice is suggested only
until you touch the choices yourself, and reaching the stress card by hand offers Save even
if no basis was ever adopted.

**Any input takes the page back.** Wheel, touch, pointer and key input stop an automatic
scroll where it is, and a manual scroll suppresses further auto-scrolling for that beat. A
target already fully readable is never scrolled to at all. Under
`prefers-reduced-motion: reduce` the ripple becomes a static ring, the tint holds still and
nothing scrolls automatically — the sequence is unchanged, only the movement goes.

A beat never clicks, never selects a basis, never applies, saves or updates. Those remain
your explicit actions.

### Reset

Clears the session and returns to 00 Import portfolio: the editor and amount are emptied,
the stock is deselected, the rules go back to their defaults, the Iron Mountain basis returns
to the formal classification, the saved record and the activity log are dropped, and any work
in flight is cancelled. Your language choice is kept.

---

## What is real, what is supplied, what is scripted

| | |
|---|---|
| **Simulated** | the brokerage account, its holdings and prices, the proposed purchase, the sample social post |
| **Supplied and pinned** | four disclosure documents, each holding's beta and bond duration, Iron Mountain's FY2025 segment figures. Fixed reference content — clicking anything here fetches nothing |
| **Predefined** | the scripted findings and the overall answer for the sample post. No live model, no search |
| **Calculated in this page** | allocation, single-company and sector exposure, ETF look-through, funding, every cap and target check, the three stress estimates, and the saved record |

Excluded, and still excluded: order placement, selling, margin or borrowing (funding is cash
only), live prices, live research or any external request, report download, printing,
persistence, and valuation, timing or predictions.

Two coverage limits worth stating plainly. Single-company exposure covers **five** tracked
companies — NVDA, AAPL, MSFT, JPM and IRM — counting direct holdings plus fund look-through;
names inside your ETFs outside that list are not counted. And only the Iron Mountain share was
assessed for a technology connection: data-centre activity at other non-technology holdings
was not checked, so this is not your portfolio's full AI exposure.

The trading decision remains with the user. Nothing here is investment advice.

---

## The fixed demo case

| | |
|---|---|
| Account | Mirae Asset ••••4821, USD, holdings as of 2026-09-30 |
| Total | **$250,000** — equity $169,000 (67.6%), bonds $58,000 (23.2%), cash **$23,000** (9.2%) |
| Equity | VOO $70,000 · QQQ $30,000 · VXUS $21,000 · AAPL $12,000 · MSFT $10,000 · JPM $8,000 · IRM $18,000 |
| Bonds | BND $43,000 · SGOV $15,000 |
| Proposed purchase | NVDA, reference price **$200**, beta 1.8 |
| Default limits | company cap **8%** · sector (technology-related) cap **35%** · equity target **60–75%** · bond target **20–30%** |
| Iron Mountain | formally real estate; FY2025 data-centre revenue $803,429K ÷ consolidated $6,901,737K ≈ **11.64%** |
| Corpus | 4 documents (NVIDIA Q2 FY2027 earnings release, 10-Q, CFO Commentary; Iron Mountain FY2025 annual report), **12** pinned passages, checked **2026-10-18** |
| Sample post | @ChipsAndCharts, 2026-10-15, fictional; 4 matched statements (1 direct, 3 partial) plus 1 unassessed |

A $15,000 purchase therefore estimates to 75 shares, leaves $8,000 of cash, moves equity to
73.6%, takes NVDA to 9.04% (over the 8% cap by 1.04 pts) and technology-related exposure from
25.69% to 31.69% on the adopted FY2025 basis. Equity beta moves 1.02 → 1.09. The inclusion
share that would reach the 35% cap is 57.6% of the Iron Mountain holding.

Only NVDA is tradable. The selector also names AMD, AVGO, TSM, AMZN and GOOGL as disabled
entries marked *— Not supported in this demo*: they make the intended coverage visible and
carry no price, holding, check or calculation.

---

## How it is built

### Files

| File | Role |
|---|---|
| `index.html` | the page shell: the import screen and all three views, empty and populated markup, with `data-*` bindings |
| `styles.css` | layout, components, and the state-visibility rules |
| `js/calc.js` | **pure calculation layer** — no DOM, no I/O → `PTLCalc` |
| `js/ui.js` | **state + UI layer** — loads the data, holds state, renders → `PTLValues`, `PTLDebug` |
| `js/i18n.js` | **language layer** — the dictionary lookup and the DOM pass → `PTLI18N` |
| `js/i18n-zh.js` | the Simplified Chinese dictionary; data only, 845 entries |
| `js/case-data.js` | generated classic-script mirror of `case.json` |
| `js/calc-checks.js` | 274 assertions with hand-derived expected values → `PTLChecks.run(data)` |
| `checks.html` | browser runner for those checks |
| `keynote.html` + `keynote.css` + `keynote.js` | the demo-day deck; presentation only, it computes every figure through `PTLCalc` and holds no financial logic of its own |
| `case.json` | fixed facts and reference content — the source of truth |
| `docs/specs/` | the three original specification documents, archived. They disagree with each other; where they do, the Unified Table (`docs/specs/03_UNIFIED_FLOW_EN.md`) is authoritative |

### Layering

`calc.js` holds all portfolio and claim mathematics and never touches the DOM. `ui.js` parses
input, holds state and renders it, and never computes a financial result of its own.
`i18n.js` translates finished English text on its way into the DOM. Data comes from
`case.json`.

`ui.js` keeps eight independent states, so clearing one never clears the others: account
import · the activity log · trade (stock plus the **raw** amount text) · claims (text plus the
completed check for that exact text) · rules (applied values vs. an open draft) · Iron
Mountain (candidate vs. adopted) · the frozen record · presentation. Invalid input clears the
affected live results and blocks saving, while the baseline, unrelated findings and the saved
record are retained. Drafts never touch active results, and applying values already in force
cannot create a false *Outdated* state.

### How data reaches the page

On every render `ui.js` runs the calculation layer over the current state and flattens the
results into one display map (`window.PTLValues`, keys like `impact.rows`). A binder writes
that map into the markup through `data-*` attributes:

| Attribute | Effect |
|---|---|
| `data-v` | `textContent` |
| `data-w` / `data-left` | `style.width` / `style.left` — bar fills, cap markers |
| `data-cls` | `className` — value styles such as `before val breach` |
| `data-pill` (+`data-pill-base`) | pill `className` + `textContent` from `{cls,text}` |
| `data-aria` / `data-href` / `data-max` / `data-value` | `aria-label`, `href`, `max`, `input.value` |
| `data-ref` | `"attrName\|key"` — sets any attribute from a key |
| `data-list` | repeats the `<template>` children once per array item |

Only the regions that could have changed are rebound (`connect`, `plan`, `portfolio`,
`claims`, `impact`, `strip`, `record`, `compact`, `footer`), which is why the saved record is
never rebuilt by a live trade change and unrelated `<details>` keep their open state. The
binder skips `data-value` writes on the focused element, which preserves the caret and the raw
text during a live update. All events are delegated on `document`, so they keep working after
lists and views are rendered again. An unresolved key warns once in the console as `[PTL] …`
and leaves the fallback text — the console should stay empty. `window.PTLDebug` exposes the
data, the shaped state, the model, the application state and the activity log.

The two drawer panels sit outside the region list: `renderActivity()` runs only when the log
changes, and `renderHelp()` at startup and whenever the Help tab opens. Neither is a trade
region, so opening the drawer never recomputes a result.

### Language layer

Nothing in the app was rewritten to speak two languages: every value builder, activity
recorder and help topic keeps producing English, and `translateTree` translates the finished
text. That keeps the calculations, the case data and the recorded history as the single source
of truth — a saved summary is *displayed* in the other language, never re-worded or
recalculated.

The pass runs in two sweeps: everything is restored to its English source first, then
translated. Without the restore, a second pass would read an already-translated child inside a
composite sentence and look up Chinese as if it were the source, which silently matches
nothing. Each translated element remembers both the English it came from and the Chinese that
replaced it, so a value the binder rewrites between passes is adopted as the new source
instead of being pinned to the first text the element ever carried.

The dictionary has three shapes of key:

| Shape | Example |
|---|---|
| exact | `Find disclosure evidence` |
| composite | `nothing changes until you press ⟦Apply this choice⟧.` — `⟦…⟧` (U+27E6/U+27E7) marks where an inline control sits. The markers are positional and their content is never used, so the Chinese keeps the same number in the same order and the control can move to wherever Chinese wants it |
| pattern | `{1} = {2} of the portfolio, within the {3} cap` — the placeholders stand for the interpolations in the order the code produces them and may be reordered. Rules are tried longest literal first, so a specific sentence always beats a generic one |

Two hazards follow from interpolating rather than templating, and both are handled in
`js/i18n.js`:

- **A placeholder can hold prose, not just a figure.** `Formal sector: {1}.` is handed
  `Real estate`. Each capture gets one *silent* lookup of its own (`soft()`): translated when
  it is a key in its own right, passed through when it is not. Silent, because reporting here
  would flag every percentage and dollar amount in the app as missing.
- **Some sentences are lists joined with `"; "`.** The saved-record diff is built from any
  number of `<label> (<current> now, <saved> saved)` fragments, and the joined phrase is not a
  key. `softList()` splits it and translates the fragments individually — but only when
  *every* fragment translates, so a semicolon inside an ordinary sentence is never touched.

Strings that must stay English live in `PTLI18N.keep([...])` at the head of the dictionary. A
textarea's own value is never rewritten, but its `placeholder` and `aria-label` are translated
like any other attribute. `body.lang-zh` swaps in a CJK font stack, opens the line height and
releases the negative tracking used for the Latin display type.

**Coverage is audited, not eyeballed.** A key that comes back untranslated is logged as
`[PTL i18n] no zh entry for: …` and listed in `PTLI18N.misses`. Because `soft()` is silent by
design, the interpolated-prose class needs a second check: a scan of the rendered page for
leftover multi-word English runs, plus a fixed list of the sentences the code can build.

The Chinese sample post comes from `content.sample.textZh`, with a `quoteZh` on each statement
and unassessed passage and an `answer.questionZh`. `corpusFor()` in `ui.js` swaps that mapping
in when the language is Chinese, so `runClaimCheck` is called with an unchanged signature
against Chinese text. `calc.js` gained CJK handling in three places — `key()` keeps Han
characters, `words()` splits them one by one since Chinese is not space-delimited, and
`splitSentences()` also breaks on `。！？` — which is what makes matching work at all.

### Body state classes

Display state lives on `<body>`, each with `.only-*` visibility helpers:
`v00–v03` · `cn-idle|cn-running|cn-done|cn-failed` · `guide-open` · `gd-activity|gd-help` ·
`sel-none|sel-stock` · `st-empty|st-pop` · `plan-open|plan-closed` · `pf-collapsed|pf-expanded`
· `pv-before|pv-after` · `irm-pending|irm-applied` · `ck-none|ck-done` · `rec-none|rec-saved` ·
`sum-current|sum-outdated` · `claim-checked|claim-unchecked` · `strip-on` · `lang-zh`. They are
named so they never match a component selector — an earlier `ba-*` / `irm-*` clash leaked
alignment and font styles page-wide.

### Calculation checks

`checks.html` runs 274 assertions whose expected values were derived from `case.json` by hand,
not read back from the implementation: the portfolio figures, ETF look-through, beta, the Iron
Mountain threshold share, the three stress losses, every amount-validation failure, fractional
share counts, and the snapshot and freshness behaviour. Its `import` group covers the connect
screen — a clean file passing all nine checks, and ten broken copies each stopping at the right
check with the right figures. It reports `274 passed of 274`, and the same file runs unchanged
in Node.

---

## Invariants — do not break these

- **Cash-only funding.** Available cash is $23,000. There is no funding-source selection, no
  sale route and no maximum-purchase action. An amount above cash is *unavailable*, reported
  with the shortfall, and never clamped.
- **No preset amounts.** A text field plus a slider over 0–$23,000. Every check, cap and share
  count is derived from what the user entered, and no guidance may depend on a specific amount.
- **Applying, saving and updating are always explicit.** Nothing is auto-selected,
  auto-applied, auto-saved or auto-updated — not by guidance, not by a language switch, not by
  navigation. Viewing the Iron Mountain card or picking a candidate is not applying it, and the
  basis stays optional: the formal 0% classification is always available.
- **Every cap breach is reported, not just the first.** The banner and the saved header
  generate their wording from all breach outcomes. Funding stays a separate pill.
- **The saved record is frozen.** It renders only from its snapshot, including the breaches and
  the basis it froze, so a later live change cannot rewrite it before an explicit Update.
  *Current / Outdated* is freshness only, never a pass-or-fail verdict.
- **The three stress scenarios are independent.** They are never summed, and the Iron Mountain
  revenue share is an annual revenue proxy — it never enters beta, duration or the formal-IT
  scenario, and it is never used as a share-price sensitivity.
- **Claims findings are preset matching against the pinned corpus.** No online search, no AI
  call, no invented evidence and no artificial delay. Unmatched text is reported as *Not
  checked*, and the sample's findings are never applied to text they did not match.
- **The activity log is memory only.** Nothing is persisted, and only steps that really
  happened are recorded.
- **Nothing leaves the page.** No credentials are collected and no request is made. The
  footer's compliance line is the single home of those sentences — do not re-add them elsewhere.
- **Do not remove text simply because it is grey.** What must survive any clean-up: chart
  titles, legends, axis and bar labels, status chips, the active limits, the reference price,
  the applied Iron Mountain percentage, every breach reason, input errors, *Not checked* and
  Current/Outdated status, the application confirmations, and every help link (a hint
  paragraph may be reduced to its link alone). Before deleting an explanation, check it already
  exists under *Help and methods*; if not, move it there rather than dropping it. Delete the
  orphaned `V['…']` keys and any CSS left with no element — the console must stay clean.
- **The label is *Sector cap*; the identifier stays `techPct`.** Renaming the display string
  must not rename the key, the calculation or the data field.
- **All numbers come from `case.json`.** Nothing is hardcoded in the markup except the fallback
  rows shown if the data fails to load. Shared bar scales sit at their defaults (0–10%, 0–35%,
  0–40%) and grow only when a value or a limit marker would not fit.

---

## Known limitations

`ui.js` renders whatever `calc.js` returns and never substitutes its own formula, so these show
through as-is:

- Shares are estimated from the reference price with the whole amount assumed spent, so the
  result can be fractional ($15,100 → 75.5 shares). It is an estimate for the check, not an
  order, and a plan is never rejected for being below one whole share.
- `runClaimCheck` matches the pinned corpus only. Text sharing none of the stored quotes is
  reported as *Not checked*, and the scripted overall answer applies to the sample post alone.
- Beta is a value-weighted average of the supplied per-holding betas across equity holdings
  only, with bonds and cash excluded. It is not a forecast, not a probability and not a stress
  scenario.

Left for a separate financial-model pass: valuation, timing, tax, transaction costs and any
live data source.
