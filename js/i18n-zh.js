/* ============================================================================
   Pre-Trade Lens — Simplified Chinese dictionary

   One centralized dictionary for the whole page, keyed by the English the app
   actually produces. js/i18n.js does the lookup and the DOM pass; this file is
   data only. Three shapes of key:

     · a whole text run            "Find disclosure evidence"
     · a sentence broken up by an inline control, where ⟦…⟧ marks the control's
       position. The markers are positional — their content is never used — and
       the Chinese must keep exactly the same number of them, in the same order.
     · a sentence with interpolated figures, where {1} {2} … stand for the
       interpolations in the order the code produces them. The Chinese may
       reorder them, but must keep every one.

   Never translated: currency amounts, percentages, point counts, dates, page
   numbers, tickers, company and fund legal names, document titles, filing
   section names, source URLs, and verbatim quotations of the post being checked
   (those follow the language of the text the user submitted). Everything else
   is here.

   Regenerate nothing by hand from the app: if a key is missing the console
   reports it as "[PTL i18n] no zh entry for: …".
   ========================================================================== */

/* part 1 — keep list, header, navigation, import screen, portfolio, plan */
window.PTLI18N.keep([
  /* tickers, company and fund legal names, document titles, account and author
     identifiers stay exactly as the case data supplies them */
  'NVDA', 'AAPL', 'MSFT', 'JPM', 'IRM', 'VOO', 'QQQ', 'VXUS', 'BND', 'SGOV',
  'AMD', 'AVGO', 'TSM', 'AMZN', 'GOOGL', 'CASH',
  'Pre-Trade Lens', 'Iron Mountain', 'NVIDIA', 'Apple',
  'Microsoft', 'JPMorgan', '@ChipsAndCharts', 'Mirae Asset ••••4821',
  'NVDA · NVIDIA', 'NVDA · NVIDIA Corp.', 'AAPL · Apple', 'AAPL · Apple Inc.',
  'MSFT · Microsoft', 'MSFT · Microsoft Corp.', 'JPM · JPMorgan',
  'JPM · JPMorgan Chase & Co.', 'IRM · Iron Mountain', 'IRM · Iron Mountain Inc.',
  'VOO · Vanguard S&P 500 ETF', 'QQQ · Invesco QQQ Trust',
  'VXUS · Vanguard Total International Stock ETF',
  'BND · Vanguard Total Bond Market ETF', 'SGOV · iShares 0-3 Month Treasury Bond ETF',
  'CASH · Cash (USD)', 'AMD · Advanced Micro Devices', 'AVGO · Broadcom',
  'TSM · Taiwan Semiconductor (ADR)', 'AMZN · Amazon.com', 'GOOGL · Alphabet',
  'NVIDIA Q2 FY2027 earnings release', 'NVIDIA Q2 FY2027 10-Q',
  'NVIDIA Q2 FY2027 CFO Commentary', 'Iron Mountain FY2025 annual report (SEC)',
  'Blackwell Ultra', 'SB Energy', 'CEO comment', 'GAAP summary', 'Outlook',
  'Commitments', 'Additional Commitments', 'Additional Commitments, Guarantees',
  'Customer concentration', 'Revenue by Market Platform', 'Forward-Looking Statements',
  'Gross Profit and Gross Margin', 'Q2 Fiscal 2027 Summary · Data Center',
  'Global Data Center', 'Web page', 'PDF',
]);

window.PTLI18N.register({
  /* ---------- header, navigation, drawer chrome ---------- */
  'Pre-Trade Lens — Demo': 'Pre-Trade Lens — 演示',
  'Demo': '演示',
  'Reset': '重置',
  'Guide': '导览',
  'Help': '帮助',
  'Close guide': '关闭导览',
  'Agent activity': '智能体活动',
  'Help and methods': '帮助与方法',
  'Guide sections': '导览分区',
  'Help topics': '帮助主题',
  '⟦01⟧ Claims check': '⟦01⟧ 投资观点核查',
  '⟦02⟧ Portfolio impact': '⟦02⟧ 投资组合影响',
  '⟦03⟧ Decision summary': '⟦03⟧ 决策摘要',
  'Claims check': '投资观点核查',
  'Portfolio impact': '投资组合影响',
  'Decision summary': '决策摘要',
  'Business connections': '业务关联',
  'Demo data · Read-only — no credentials collected, nothing is sent anywhere · Evidence is preset matching, not a live search (checked ⟦2026-10-18⟧) · Not investment advice · ⟦Help and methods⟧':
    '演示数据 · 只读 —— 不收集任何账户凭证，不向任何地方发送数据 · 证据为预设匹配，并非实时检索（核查日期 ⟦2026-10-18⟧）· 非投资建议 · ⟦帮助与方法⟧',

  /* ---------- ⓪ import portfolio ---------- */
  'Import portfolio': '导入投资组合',
  'Connect →': '连接 →',
  'Try again': '重试',
  'Reading your portfolio…': '正在读取您的投资组合……',
  'Reading…': '读取中……',
  'Waiting…': '等待中……',
  '{1} of {2} checks': '{2} 项核对中的第 {1} 项',
  '{1} of {2} checks passed': '{2} 项核对全部通过',
  '0 of 9 checks': '9 项核对中的第 0 项',
  '9 of 9 checks passed': '9 项核对全部通过',
  'Account validation': '账户校验',
  'The import check': '导入核对',
  'Import stopped': '导入已停止',
  'Import stopped at {1} — {2}': '导入在 {1} 停止 —— {2}',
  // the failing step label arrives in typographic quotes, so it needs its own form
  // for the placeholder sub-lookup to see the bare label inside
  'Import stopped at “{1}” — {2}': '导入在“{1}”停止 —— {2}',
  'Stopped at check {1} of {2} — {3}': '在第 {2} 项核对中的第 {1} 项停止 —— {3}',
  'stopped at {1} of {2}': '在 {2} 项中的第 {1} 项停止',
  'Did not reconcile': '未对账一致',
  'Nothing was imported, so no portfolio, check or summary is shown. The disagreement is quoted exactly as it was found in the account file.':
    '未导入任何数据，因此不显示投资组合、核查或摘要。差异内容按账户文件中的原样引用。',
  'Reconciled': '已对账一致',
  'Reconciled the holdings — {1} checks': '持仓已对账一致 —— {1} 项核对',
  'Reconciling the holdings — {1} checks': '正在对账持仓 —— {1} 项核对',
  '{1} securities {2} + cash {3} = {4} · every check agreed': '{1} 只证券 {2} + 现金 {3} = {4} · 每项核对均一致',
  'Matches the reported value on all 9 priced holdings.': '全部 9 只有报价的持仓均与申报市值一致。',
  'Holdings add up': '持仓合计一致',
  'Cash reconciles': '现金对账一致',
  'Total still {1}': '总额仍为 {1}',
  'Account identified': '账户已识别',
  'Connected': '已连接',
  'Reading holdings': '正在读取持仓',
  'Holdings read': '持仓已读取',
  'Quantity × price': '数量 × 价格',
  'Risk inputs': '风险输入',
  'Sector weights': '板块权重',
  'Your limits': '您的限制',
  'ETF look-through': 'ETF 穿透',
  '{1} brokerage account · holdings as of {2}': '{1} 证券账户 · 持仓截至 {2}',
  'USD brokerage account · holdings as of 2026-09-30': '美元证券账户 · 持仓截至 2026-09-30',
  'Import portfolio from the {1} account {2}': '从 {1} 账户 {2} 导入投资组合',
  '{1} across 10 holdings, matching the reported account total.': '{1}，共 10 项持仓，与账户申报总额一致。',
  '{1} = {2} total − {3} in securities. Cash is the only funding source.':
    '{1} = 总额 {2} − 证券 {3}。现金是唯一资金来源。',
  '{1} holdings · {2} · as of {3}': '{1} 项持仓 · {2} · 截至 {3}',
  '{1} holdings — {2} equity, {3} bond, {4} cash.': '{1} 项持仓 —— 权益 {2}、债券 {3}、现金 {4}。',
  'Account file supplied with the demo — nothing was fetched': '账户文件随演示提供 —— 未联网获取任何数据',
  'Beta for all 7 equity holdings, duration for all 2 bond holdings, and a {1} reference price with beta {2} for NVDA.':
    '全部 7 项权益持仓的贝塔、全部 2 项债券持仓的久期，以及 NVDA 的参考价格 {1} 与贝塔 {2}。',
  'Portfolio imported': '投资组合已导入',
  'Not imported': '未导入',
  'Not fetched live': '非实时获取',

  /* ---------- portfolio overview ---------- */
  'Portfolio total': '组合总额',
  'View portfolio': '查看投资组合',
  'Hide portfolio': '收起投资组合',
  'Holdings': '持仓',
  'Sectors': '板块',
  'Breakdown': '明细',
  'Overview': '概览',
  'Companies': '公司',
  'Company': '公司',
  'Risk': '风险',
  'Holding': '持仓',
  'Type': '类型',
  'Value': '市值',
  'Price': '价格',
  'Qty': '数量',
  'Weight of equity': '权益权重',
  'Method': '方法',
  'Status': '状态',
  'Coverage': '覆盖范围',
  'Components': '构成',
  'Disclosures': '披露文件',
  'Sources': '来源',
  'Stock': '股票',
  'Stock ETF': '股票型 ETF',
  'Bond ETF': '债券型 ETF',
  'Stock · REIT': '股票 · 房地产信托',
  'Short-term Treasury ETF': '短期国债 ETF',
  'Cash': '现金',
  'Cash (USD)': '现金（美元）',
  'Equity': '权益',
  'Bonds': '债券',
  'Owned directly': '直接持有',
  'Owned through ETFs ⟦look-through⟧': '通过 ETF 持有 ⟦穿透⟧',
  'Owned through ETFs (look-through)': '通过 ETF 持有（穿透）',
  'Held directly': '直接持有',
  'Held through ETFs (look-through)': '通过 ETF 持有（穿透）',
  'look-through': '穿透',
  'Expand ETF ▾': '展开 ETF ▾',
  'Hide ETF ▴': '收起 ETF ▴',
  'Hide ▴': '收起 ▴',
  'Other equity': '其他权益',
  /* The four declared sectors. They are ordinary vocabulary rather than legal
     names, so they read as Chinese in the sector chart — and soft() picks them up
     wherever the code interpolates one into a longer sentence. */
  'Information technology': '信息技术',
  'Communication services': '通信服务',
  'Financials': '金融',
  'Real estate': '房地产',
  'residual': '剩余部分',
  'Equity sectors': '权益板块',
  'Equity sectors · business-adjusted': '权益板块 · 经业务调整',
  'The business-adjusted sector view': '经业务调整的板块视图',
  'Allocation · before and after the purchase': '配置 · 买入前后对比',
  'Before or after view': '买入前 / 买入后视图',
  'before purchase': '买入前',
  'after purchase': '买入后',
  'Before purchase': '买入前',
  'After purchase': '买入后',
  'Baseline': '基准',
  'Added by this trade': '本次交易新增',
  'Market sensitivity (beta)': '市场敏感度（贝塔）',
  'Market sensitivity (beta) · ⟦before purchase⟧⟦after purchase⟧': '市场敏感度（贝塔）· ⟦买入前⟧⟦买入后⟧',
  'Equity beta': '权益贝塔',
  'Equity beta · ⟦before⟧⟦after⟧': '权益贝塔 · ⟦前⟧⟦后⟧',
  'before': '前',
  'after': '后',
  'Market 1.0': '市场 1.0',
  'Above the market': '高于市场',
  'Below the market': '低于市场',
  'Close to the market': '接近市场',
  'Supplied beta': '给定贝塔',
  'Single-company exposure · ⟦before purchase⟧⟦after purchase⟧': '单一公司敞口 · ⟦买入前⟧⟦买入后⟧',
  'Sector weights · ⟦before purchase⟧⟦after purchase⟧': '板块权重 · ⟦买入前⟧⟦买入后⟧',
  'Holdings · ⟦before purchase⟧⟦after purchase⟧': '持仓 · ⟦买入前⟧⟦买入后⟧',
  'Allocation targets': '配置目标',
  'Equity allocation': '权益配置',
  'Bond allocation': '债券配置',
  'Equity target': '权益目标',
  'Bond target': '债券目标',
  'target 60–75%': '目标 60–75%',
  'target 20–30%': '目标 20–30%',
  'Above target': '高于目标',
  'Below target': '低于目标',
  'Within': '符合',
  'Not equity': '非权益',
  'Bonds unchanged': '债券不变',
  'Cash unchanged': '现金不变',
  'Equity unchanged': '权益不变',
  'Unchanged from before': '与买入前一致',
  'How the sector view is built': '板块视图如何构建',
  'What is and is not covered': '覆盖与不覆盖的范围',
  'How ETF look-through works': 'ETF 穿透如何计算',
  'What this estimate uses': '该估算使用的输入',
  'Beta inputs and the stress test': '贝塔输入与压力测试',
  'Ownership, shared activity and coverage': '持有关系、共同业务与覆盖范围',
  'Look-through · {1} {2} · {3} tracked {4}': '穿透 · {1} {2} · 追踪 {3} 家公司',
  'Tracked companies account for {1} of this fund; the remaining {2} is not attributed to a covered company here. Look-through re-attributes value already owned — it never adds to the account total.':
    '被追踪公司占该基金的 {1}；其余 {2} 在此未归属于任何受覆盖公司。穿透只是重新归属您已经持有的市值 —— 绝不会增加账户总额。',
  'Within 100% on every holding. {1} of equity belongs to no declared sector and is reported as “Other equity”.':
    '每项持仓的归属比例均不超过 100%。其中 {1} 的权益不属于任何已申报板块，列为“其他权益”。',
  '{1} · IT slice — {2}': '{1} · 科技部分 —— {2}',
  'Formal IT holdings': '正式归类的科技持仓',
  'Existing tech holdings': '现有科技持仓',
  'Existing tech holdings — {1}': '现有科技持仓 —— {1}',
  'New tech-connection': '新增科技关联',
  'This purchase': '本次买入',
  'This NVIDIA purchase': '本次 NVIDIA 买入',
  'This NVIDIA purchase — {1}': '本次 NVIDIA 买入 —— {1}',
  'New purchase': '新增买入',
  'New purchase · {1}': '新增买入 · {1}',
  'Planned purchase': '计划买入',
  'Counted in the total now': '现已计入总额',
  'Pending your choice — not counted': '待您选择 —— 未计入',
  'Already counted': '已计入',
  'Adopted': '已采用',
  'Not adopted': '未采用',
  'Inference': '推断',
  'Fact': '事实',
  'Mixed': '混合',
  'More sensitive than before': '比买入前更敏感',
  'Less sensitive than before': '比买入前更不敏感',
  'Equity +{1} pts': '权益 +{1} 个百分点',
  'Cash −{1} pts': '现金 −{1} 个百分点',
  '+{1} pts': '+{1} 个百分点',
  '−{1} pts': '−{1} 个百分点',
  '{1} weight': '权重 {1}',
  'Equity {1}': '权益 {1}',
  'Bonds {1}': '债券 {1}',
  'Cash {1}': '现金 {1}',

  /* ---------- your plan ---------- */
  'Your plan': '您的计划',
  'Your plan ⟦Hide ▴⟧': '您的计划 ⟦收起 ▴⟧',
  'Your plan · {1}': '您的计划 · {1}',
  'Your plan · {1} · {2} · {3} shares': '您的计划 · {1} · {2} · {3} 股',
  'Stock to buy': '买入标的',
  'Purchase amount': '买入金额',
  'Purchase amount slider': '买入金额滑块',
  'Shares to buy': '买入股数',
  'Choose a stock…': '请选择股票……',
  'Reference price {1}': '参考价格 {1}',
  '{1} shares': '{1} 股',
  '⟦{1}⟧ shares': '⟦{1}⟧ 股',
  '⟦{1}⟧ amount': '⟦{1}⟧ 金额',
  '{1} shares @ {2}': '{1} 股 @ {2}',
  '{1} shares · {2} spent · {3} cash left': '{1} 股 · 已用 {2} · 剩余现金 {3}',
  'Cash left ⟦{1}⟧': '剩余现金 ⟦{1}⟧',
  'available {1}': '可用 {1}',
  '{1} (all available cash)': '{1}（全部可用现金）',
  'Go to stock selector': '前往股票选择器',
  'Select a stock to enable the trade inputs and results. The selector stays enabled on every view.':
    '选择一只股票后即可启用交易输入与结果。选择器在每个页面都可用。',
  'Select a stock and enter a fundable amount to preview the impact.':
    '请选择股票并输入可支付的金额，以预览影响。',
  'No trade to analyse yet': '尚无可分析的交易',
  'No stock or amount selected.': '尚未选择股票或金额。',
  'Enter a number — digits, optional thousands separators, at most two decimals.':
    '请输入数字 —— 可使用千位分隔符，最多两位小数。',
  'Enter a number.': '请输入数字。',
  'Enter an amount greater than $0.': '请输入大于 0 美元的金额。',
  'Use at most two decimals.': '最多两位小数。',
  'More than available cash.': '超过可用现金。',
  '{1} Available cash is {2}, so this plan is short by {3}.': '{1} 可用现金为 {2}，因此该计划还差 {3}。',
  'More than available cash. Available cash is {1}, so this plan is short by {2}.':
    '超过可用现金。可用现金为 {1}，因此该计划还差 {2}。',
  'Short of cash by {1}': '现金不足 {1}',
  '{1} cannot be blank — an empty field is not zero.': '{1} 不能为空 —— 空字段不等于零。',
  '{1} must be a number.': '{1} 必须是数字。',
  'This amount cannot be turned into a purchase.': '该金额无法构成一笔买入。',
  'This plan is not a valid trade.': '该计划不是一笔有效交易。',
  'This plan cannot be turned into a purchase': '该计划无法构成一笔买入',
  'The amount field and the slider are both capped at available cash. An amount above it is an input error, not a warning.':
    '金额输入框与滑块都以可用现金为上限。超过上限属于输入错误，而不是警告。',
  'Edit rules': '修改限制',
  'Apply': '应用',
  'Cancel': '取消',
  'Applied rules': '已应用的限制',
  'Applied limits & allocation targets': '已应用的限制与配置目标',
  'Company cap': '单一公司上限',
  'Company cap %': '单一公司上限 %',
  'Sector cap': '板块上限',
  'Sector cap %': '板块上限 %',
  'Equity min %': '权益下限 %',
  'Equity max %': '权益上限 %',
  'Bond min %': '债券下限 %',
  'Bond max %': '债券上限 %',
  'Equity minimum': '权益下限',
  'Equity maximum': '权益上限',
  'Bond minimum': '债券下限',
  'Bond maximum': '债券上限',
  'Draft — not applied to the active plan yet.': '草稿 —— 尚未应用到当前计划。',
  'Drafts and applies': '草稿与应用',
  'Rules applied': '限制已应用',
  'Rules applied. Portfolio checks updated.': '限制已应用，组合核查已更新。',
  'Company cap must be between 0 and 100.': '单一公司上限必须在 0 到 100 之间。',
  'Company cap {1} → {2} · Sector cap {3} → {4}': '单一公司上限 {1} → {2} · 板块上限 {3} → {4}',
  'Company cap 8%, technology-related cap 35%, equity target 60–75%, bond target 20–30%.':
    '单一公司上限 8%，科技相关上限 35%，权益目标 60–75%，债券目标 20–30%。',
  'No value changed': '数值未发生变化',
  'Superseded by newer rules': '已被更新的限制取代',
  'The editor holds a draft. A draft never changes an active result, an open preview or a saved record; only ⟦Apply⟧ does, and applying confirms itself inline. An invalid draft — non-numeric, negative, above 100%, or a minimum above its maximum — is rejected with the reason and nothing is applied. Applying values already in force does not mark a saved record outdated.':
    '编辑器中保存的是草稿。草稿绝不会改变已有结果、当前预览或已保存记录；只有按下⟦应用⟧才会生效，并在原位给出确认。无效草稿 —— 非数字、负数、超过 100%，或下限高于上限 —— 会被拒绝并说明原因，且不会应用任何内容。应用与当前完全相同的数值不会把已保存记录标记为待更新。',
});

/* part 2 — ① claims check: editor, findings, evidence, limitations */
window.PTLI18N.keep([
  /* verbatim quotations of the post being checked. These follow the language of the
     text the user actually submitted, so they are never rewritten by the dictionary:
     an English post keeps its English quotes, the pinned Chinese sample arrives
     already in Chinese through case.json. */
  '“Data centers already make up about 90% of its revenue”',
  '“Big customers are scrambling to buy GPUs for AI infrastructure”',
  '“This demand will last at least another three years”',
  '“Gross margins above 70% prove it has pricing power”',
  '“Any pullback is a buying opportunity”',
]);

window.PTLI18N.register({
  /* ---------- editor ---------- */
  'Investment post or claim to check': '待核查的投资观点或论断',
  'Paste an investment post or claim to check…': '粘贴需要核查的投资观点或论断……',
  'Load sample post': '载入示例帖子',
  'Find disclosure evidence': '查找披露证据',
  'Continue to portfolio impact →': '继续查看投资组合影响 →',
  '@ChipsAndCharts · 2026-10-15 · fictional': '@ChipsAndCharts · 2026-10-15 · 虚构内容',
  '· {1} · fictional post': '· {1} · 虚构帖子',
  '{1} words of post text': '帖子正文 {1} 词',
  '{1} words': '{1} 词',
  'Enter or load a post before running the claims check.': '请先输入或载入一段帖子，再运行投资观点核查。',
  'No claims check run yet.': '尚未运行投资观点核查。',
  'Claims check findings': '投资观点核查结果',
  'Claims check complete': '投资观点核查已完成',
  'Requested the claims check': '已发起投资观点核查',
  'Post loaded for checking': '已载入待核查的帖子',
  'Loaded the preset social post into the editor': '已将预设的社交帖子载入编辑器',
  'Matched the post against the pinned corpus locally': '已在本地将帖子与固定证据库进行匹配',
  'Preset post supplied with the demo': '演示随附的预设帖子',
  'Superseded by a newer check': '已被更新的核查取代',

  /* ---------- overall finding ---------- */
  'Overall finding': '总体结论',
  'Scripted demo text — shown in Overall finding': '预设演示文本 —— 显示于“总体结论”',
  '{1} · scripted demo text': '{1} · 预设演示文本',
  '{1} explanations · scripted demo text': '{1} 条说明 · 预设演示文本',
  'The post asks: is NVDA still a buy?': '帖子要问的是：NVDA 是否仍然值得买入？',
  'The overall answer is pre-scripted text, not generated live': '总体回答是预先写好的文本，并非实时生成',
  'No scripted overall finding applies to this text.': '没有适用于这段文字的预设总体结论。',
  'The numbers hold: data centers ~92.5% of revenue, GAAP gross margin 75.0%. “Three more years” rests on management expectations and commitments, not a guarantee. “Scrambling” and “pricing power” are interpretations, and the filings show counterpoints (customer guarantees; lower margin guidance). Still a buy? That depends on valuation, which isn’t checked here, and on your portfolio — see ② Portfolio impact.':
    '数字站得住脚：数据中心约占营收 92.5%，GAAP 毛利率 75.0%。“还能持续三年”依赖的是管理层的预期与承诺，并非保证。“抢购”和“定价权”属于主观解读，而披露文件中也有反向信息（对客户的担保；更低的毛利率指引）。是否仍值得买入？这取决于估值（本次不作核查）以及您自己的投资组合 —— 请见 ② 投资组合影响。',
  'This check verifies the rationale’s evidence — it does not, by itself, establish a reason to buy.':
    '本核查只验证论据的证据 —— 它本身并不构成买入理由。',

  /* ---------- matched statements ---------- */
  'Matched statements': '已匹配的陈述',
  'Direct support': '直接支持',
  'Partial support': '部分支持',
  'Unassessed': '未评估',
  'Not checked': '未核查',
  'statement': '条陈述',
  'statements': '条陈述',
  '{1} passage': '{1} 段文字',
  '{1} passages': '{1} 段文字',
  /* The counters below are interpolated whole into the longer lines that follow, so
     each needs its own entry: the placeholder sub-lookup in js/i18n.js translates a
     captured phrase only when it is a key in its own right. The qualified forms are
     spelled out because “{1} passage” would otherwise swallow the adjective. */
  '{1} matched statement': '{1} 条已匹配陈述',
  '{1} matched statements': '{1} 条已匹配陈述',
  '{1} unassessed passage': '{1} 段未评估文字',
  '{1} unassessed passages': '{1} 段未评估文字',
  '{1} reference doc': '{1} 份参考文件',
  '{1} reference docs': '{1} 份参考文件',
  '{1} passage not assessed': '未评估 {1} 段',
  '{1} passages not assessed': '未评估 {1} 段',
  '{1} matched · {2} not assessed': '{1} 条已匹配 · {2} 条未评估',
  '{1} · {2} direct, {3} partial': '{1} 条 · 直接支持 {2} 条，部分支持 {3} 条',
  '{1} matched statements · {2} direct · {3} partial · {4}': '{1} 条已匹配陈述 · 直接支持 {2} 条 · 部分支持 {3} 条 · {4}',
  '{1} · {2} direct · {3} partial · {4} · {5} · {6} passages checked':
    '{1} · 直接支持 {2} 条 · 部分支持 {3} 条 · {4} · {5} · 已核查 {6} 段',
  '{1} documents · {2} passages · checked {3}': '{1} 份文件 · {2} 段内容 · 核查日期 {3}',
  '{1} not assessed': '{1} 条未评估',
  'Reading a finding': '如何阅读一条核查结果',
  'Detailed evidence': '详细证据',
  'Evidence ({1})': '证据（{1}）',
  'Official source ↗': '官方来源 ↗',
  'What it does not prove': '它不能证明什么',
  'What it does not prove:': '它不能证明什么：',
  'Does not prove:': '不能证明：',
  'Each finding carries a ⟦What it does not prove⟧ line, because a matched number can still be narrow — one quarter only, or data-center revenue that is not all AI revenue. The overall answer is scripted demo text about the evidence, the gaps and the business connections. It does not value the stock and does not by itself establish a reason to buy.':
    '每条结果都附有一行⟦它不能证明什么⟧，因为匹配上的数字仍可能很窄 —— 只覆盖一个季度，或者数据中心营收并不全部来自 AI。总体回答是关于证据、缺口与业务关联的预设演示文本，它不给股票估值，本身也不构成买入理由。',
  'An unassessed statement is not declared false — it simply has no assessed evidence.':
    '“未评估”并不等于判定为假 —— 只是没有可评估的证据。',
  'An unmatched statement is not declared false; it simply has no assessed evidence.':
    '未匹配上的陈述并不等于判定为假；只是没有可评估的证据。',
  'Unassessed is not a verdict of false. It means no assessed evidence exists either way.':
    '“未评估”不是“为假”的结论，而是指两个方向都没有可评估的证据。',

  /* ---------- unassessed passages ---------- */
  'Unassessed passages': '未评估的段落',
  '— Valuation and timing aren’t checked.': '—— 估值与时点不在核查范围内。',
  'Valuation and timing aren’t checked. An unassessed statement is not declared false — it simply has no assessed evidence.':
    '估值与时点不在核查范围内。“未评估”并不等于判定为假 —— 只是没有可评估的证据。',

  /* ---------- findings from the pinned corpus ---------- */
  'Data centers were ~92.5% of revenue this quarter, supporting “about 90%”.':
    '本季度数据中心约占营收 92.5%，支持帖子里“约 90%”的说法。',
  'Concentration and “exceptionally strong” demand are disclosed. But some customers need NVIDIA guarantees to expand. “Scrambling” isn’t shown.':
    '披露文件中提到客户集中度以及“exceptionally strong”（原文，极强）的需求，但部分客户需要 NVIDIA 提供担保才能扩张。原文并未显示“抢购”。',
  'Management expects multi-year demand and has commitments to FY2029 — expectations, not proof. Formal guidance covers one quarter.':
    '管理层预期需求可持续多年，并已作出到 FY2029 的承诺 —— 这是预期，不是证明。正式业绩指引只覆盖一个季度。',
  '75.0% is sourced. Pricing power is an inference, and next-quarter guidance is lower (~74.0%).':
    '75.0% 有出处。“定价权”属于推断，且下一季度指引更低（约 74.0%）。',
  'It covers one quarter only, and data center revenue is not all AI revenue.':
    '它只覆盖一个季度，而且数据中心营收并不全部来自 AI。',
  'it covers one quarter only, and data center revenue is not all AI revenue.':
    '它只覆盖一个季度，而且数据中心营收并不全部来自 AI。',
  'Customer concentration does not prove demand exceeds supply. The passages checked do not quantify order backlogs or delivery times. Some build-outs rely on NVIDIA’s credit support; strong demand does not mean customers can pay on their own.':
    '客户集中度并不能证明需求超过供给。已核查的段落没有量化订单积压或交付周期。部分建设依赖 NVIDIA 的信用支持；需求强劲并不等于客户有能力自行付款。',
  'customer concentration does not prove demand exceeds supply. The passages checked do not quantify order backlogs or delivery times. Some build-outs rely on NVIDIA’s credit support; strong demand does not mean customers can pay on their own.':
    '客户集中度并不能证明需求超过供给。已核查的段落没有量化订单积压或交付周期。部分建设依赖 NVIDIA 的信用支持；需求强劲并不等于客户有能力自行付款。',
  'Management expectations and purchase commitments are not actual demand; if demand falls short, the commitments are themselves a risk. Only the documents and passages listed here were checked. The earnings-call transcript was not, and no claim is made to cover every official document.':
    '管理层预期与采购承诺并不等于真实需求；如果需求不及预期，这些承诺本身就是风险。此处只核查了列出的文件与段落，未核查业绩电话会记录，也不声称覆盖了全部官方文件。',
  'management expectations and purchase commitments are not actual demand; if demand falls short, the commitments are themselves a risk. Only the documents and passages listed here were checked. The earnings-call transcript was not, and no claim is made to cover every official document.':
    '管理层预期与采购承诺并不等于真实需求；如果需求不及预期，这些承诺本身就是风险。此处只核查了列出的文件与段落，未核查业绩电话会记录，也不声称覆盖了全部官方文件。',
  'Margins also depend on product mix and costs; their level alone does not show pricing power. Next-quarter margin guidance is below this quarter, so “high margins = lasting pricing power” lacks support.':
    '毛利率还取决于产品组合与成本，单看水平并不能说明定价权。下一季度的毛利率指引低于本季度，因此“高毛利率 = 长期定价权”缺乏支持。',
  'margins also depend on product mix and costs; their level alone does not show pricing power. Next-quarter margin guidance is below this quarter, so “high margins = lasting pricing power” lacks support.':
    '毛利率还取决于产品组合与成本，单看水平并不能说明定价权。下一季度的毛利率指引低于本季度，因此“高毛利率 = 长期定价权”缺乏支持。',
  'The figure has a source; the future share is unknown.': '该数字有出处；未来的占比则无从得知。',
  'Reported facts, management judgement and the poster’s wording are kept apart. The same documents contain statements that support demand and caveats about customer credit.':
    '已披露的事实、管理层的判断与发帖人的措辞被分开呈现。同一批文件中既有支持需求的表述，也有关于客户信用的提醒。',
  'The official documents include management expectations that point this way and warnings about uncertainty; none of them can prove demand will last three years.':
    '官方文件中既有指向这一方向的管理层预期，也有关于不确定性的警示；没有任何一份能证明需求会持续三年。',
  'The facts support the number; the explanation of cause would need separate checking.':
    '事实支持这个数字；对成因的解释则需要另行核查。',

  /* ---------- evidence paraphrases ---------- */
  'The release reports quarterly revenue of about $96.2B and data center revenue of about $89.0B.':
    '业绩公告披露季度营收约 $96.2B，数据中心营收约 $89.0B。',
  '$89,023M ÷ $96,221M ≈ 92.5%. The ratio is calculated by this tool; it is not a sentence from the filing.':
    '$89,023M ÷ $96,221M ≈ 92.5%。该比例由本工具计算得出，并非文件中的原句。',
  'One direct customer accounted for 16% of revenue this quarter; the company flags customer concentration. (Quarterly figure; not to be mixed with six-month data.)':
    '本季度一家直接客户贡献了 16% 的营收；公司提示了客户集中度风险。（此为季度数据，不应与半年度数据混用。）',
  'Management says demand is accelerating. This is management’s view.':
    '管理层表示需求正在加速（原文引述 “demand is accelerating”；中文译文：需求正在加速）。这是管理层的看法。',
  'Management describes demand for AI infrastructure from AI cloud providers and model developers as exceptionally strong. This is management’s judgement, not an independent measure of demand.':
    '管理层将 AI 云服务商与模型开发者对 AI 基础设施的需求描述为“exceptionally strong”（原文，极强）。这是管理层的判断，不是对需求的独立度量。',
  'The same section says many customers are expanding faster than their balance sheets and long-term credit can support, so NVIDIA provides land, power and facility arrangements and guarantees. Maximum guarantee exposure is about $108.5B, including the SB Energy $105B cap that takes effect in stages; this is not a loss already incurred. (Contrary information.)':
    '同一节还指出，许多客户的扩张速度超过其资产负债表与长期信用所能支撑的水平，因此 NVIDIA 提供土地、电力与设施安排以及担保。担保敞口上限约 $108.5B，其中包含分阶段生效的 SB Energy $105B 上限；这并非已经发生的损失。（反向信息。）',
  'The company guides next-quarter revenue to $108.0B ±2%. This is not a guarantee of three years of demand.':
    '公司给出下一季度营收指引 $108.0B ±2%。这不等于对三年需求的保证。',
  'Management says it has secured key components from suppliers to meet demand over the next several years; supply and capacity commitments rose from $119B to $279B and run by fiscal year to FY2029 and beyond. These are the company’s expectations and commitments.':
    '管理层表示已从供应商锁定关键部件，以满足未来数年的需求；供应与产能承诺从 $119B 增至 $279B，按财年计算延续到 FY2029 及以后。这些是公司的预期与承诺。',
  'The company warns that forward-looking statements are uncertain and actual results may differ.':
    '公司提示前瞻性陈述存在不确定性，实际结果可能不同。',
  'GAAP gross margin 75.0% versus 72.4% a year earlier; both are quarterly GAAP figures.':
    'GAAP 毛利率 75.0%，去年同期为 72.4%；两者均为季度 GAAP 数据。',
  'The company attributes the improvement to its Blackwell Ultra product mix; it does not quantify pricing power.':
    '公司将改善归因于 Blackwell Ultra 的产品组合；并未量化定价权。',
  'The company guides next-quarter gross margin to 74.0% ±0.5 percentage points, below this quarter’s 75.0%. This is a management expectation and cuts against the claim.':
    '公司给出下一季度毛利率指引 74.0% ±0.5 个百分点，低于本季度的 75.0%。这是管理层预期，且与该论断相反。',

  /* ---------- evidence locators ---------- */
  'earnings release': '业绩公告',
  'CFO Commentary': 'CFO 评述',
  'earnings release ↗': '业绩公告 ↗',
  'earnings release · {1} ↗': '业绩公告 · {1} ↗',
  'earnings release · {1}:': '业绩公告 · {1}：',
  'earnings release · {1} · {2}': '业绩公告 · {1} · {2}',
  'CFO Commentary · {1} ↗': 'CFO 评述 · {1} ↗',
  'CFO Commentary · {1}:': 'CFO 评述 · {1}：',
  'CFO Commentary · PDF p. {1}': 'CFO 评述 · PDF 第 {1} 页',
  'CFO Commentary · {1}': 'CFO 评述 · {1}',
  '10-Q · PDF p. {1} · {2}:': '10-Q · PDF 第 {1} 页 · {2}：',
  '10-Q · PDF p. {1}': '10-Q · PDF 第 {1} 页',
  'Iron Mountain FY2025 annual report (Note 10, PDF p. 121) ↗': 'Iron Mountain FY2025 年报（附注 10，PDF 第 121 页）↗',
  'earnings release · 10-Q · CFO Commentary· Iron Mountain FY2025': '业绩公告 · 10-Q · CFO 评述· Iron Mountain FY2025',
  '{1} · quarter ended {2} · {3}': '{1} · 季度截至 {2} · {3}',
  '{1} · quarter ended {2} · PDF · {3} pages · written management commentary': '{1} · 季度截至 {2} · PDF · {3} 页 · 管理层书面评述',
  '{1} · quarter ended {2} · Web page · GAAP / Outlook': '{1} · 季度截至 {2} · 网页 · GAAP / Outlook',
  '{1} · quarter ended {2} · PDF · {3} pages': '{1} · 季度截至 {2} · PDF · {3} 页',
  'quarter ended {1}': '季度截至 {1}',

  /* ---------- matching disclosure ---------- */
  'Evidence matching ran against ⟦{1}⟧ pinned passages on ⟦{2}⟧ · ⟦Preset evidence matching · not a live search⟧.':
    '证据匹配针对 ⟦{1}⟧ 段固定内容进行，核查日期 ⟦{2}⟧ · ⟦预设证据匹配 · 并非实时检索⟧。',
  'Preset evidence matching · not a live search': '预设证据匹配 · 并非实时检索',
  'Preset matching, not live research': '预设匹配，非实时研究',
  'Scripted sequence': '预设脚本流程',
  'Preset overall answer applied': '已应用预设的总体回答',
  'Preset findings and gaps attached to the matched statements': '已将预设的结论与缺口附到匹配的陈述上',
  'Pinned disclosures loaded from the demo data': '已从演示数据载入固定的披露文件',
  'Matching is preset and runs locally against twelve pinned passages from three NVIDIA documents. No search engine, no API call, no live model.':
    '匹配是预设的，在本地针对三份 NVIDIA 文件中固定的十二段内容进行。不使用搜索引擎，不调用 API，也不使用实时模型。',
  'The check splits a post into separate statements and matches each one against the pinned disclosures. Every statement receives one grade:':
    '核查会把帖子拆分为若干独立陈述，并将每一条与固定的披露内容进行匹配。每条陈述只得到一个评级：',
  'You can paste your own text. It is matched against those same passages, and anything that finds no match is reported as ⟦Not checked⟧ — the sample post’s findings are never applied to text they did not match.':
    '您也可以粘贴自己的文字。它会与同一批段落进行匹配，任何匹配不上的内容都会被标记为⟦未核查⟧ —— 示例帖子的结论绝不会套用到它没有匹配上的文字。',
  'The checked date is fixed in the data, so it does not move when you re-run.':
    '核查日期固定在数据中，因此重新运行也不会改变。',
  'How matching works': '匹配如何进行',
  'Not checked yet': '尚未核查',
  'Not checked when saved': '保存时未核查',
  'Not checked when saved.': '保存时未核查。',
  'No claims check was run before this decision was saved, so no statement findings or evidence are part of this record.':
    '保存这份决策摘要之前没有运行过投资观点核查，因此本记录不包含任何陈述结论或证据。',
  'Saving without a claims check records “Not checked when saved” rather than borrowing findings from another text.':
    '在未做投资观点核查的情况下保存，会记录为“保存时未核查”，而不会借用其他文字的结论。',
});

/* part 3 — ② portfolio impact: overview, business connections, stress test, save */
window.PTLI18N.register({
  /* ---------- card headings and the plan sentence ---------- */
  '1 · Overview': '1 · 概览',
  '2 · Business connections': '2 · 业务关联',
  '3 · Stress test': '3 · 压力测试',
  'to buy': '买入',
  'of {1} · {2} at {3} per share.': '标的 {1} · {2}，每股 {3}。',
  'of NVDA · NVIDIA Corp. at {1} per share.': '标的 NVDA · NVIDIA Corp.，每股 {1}。',
  'Continue to decision summary →': '继续查看决策摘要 →',

  /* ---------- conclusion banner and check rows ---------- */
  'Company cap breach': '超出单一公司上限',
  'Fundable from cash': '现金可支付',
  'Not fundable from cash': '现金不足',
  'Funding is cash only': '资金来源仅为现金',
  'Breach': '超限',
  'Over cap': '超出上限',
  'Short': '不足',
  'OK': '正常',
  'Before': '买入前',
  'After': '买入后',
  'Cap': '上限',
  'Cap status': '上限状态',
  'Choice': '选择',
  'Tech exposure': '科技敞口',
  'Technology exposure': '科技类敞口',
  'NVIDIA exposure': 'NVIDIA 敞口',
  'Tech-related exposure': '科技相关敞口',
  'cap {1}': '上限 {1}',
  '{1} cap': '{1} 上限',
  '{1} limit': '{1} 上限',
  '{1} single-issuer cap': '单一发行人上限 {1}',
  'Within the {1} cap.': '在 {1} 上限之内。',
  'Within the {1} cap': '在 {1} 上限之内',
  'Within the {1} limit': '在 {1} 上限之内',
  'Over the {1} limit': '超出 {1} 上限',
  '{1} pts of headroom to the {2} limit': '距 {2} 上限还有 {1} 个百分点余量',
  '{1} pts over the {2} limit': '超出 {2} 上限 {1} 个百分点',
  'Exceeds the {1} cap by {2} pts.': '超出 {1} 上限 {2} 个百分点。',
  '{1} would reach {2} of the portfolio, above the {3} single-company cap.':
    '{1} 将占组合的 {2}，高于 {3} 的单一公司上限。',
  '{1} exposure: {2}, above the {3} cap.': '{1} 敞口：{2}，高于 {3} 上限。',
  '{1} exposure: {2}, above the {3} company cap.': '{1} 敞口：{2}，高于 {3} 的公司上限。',
  'Technology-related exposure would reach {1}, above the {2} cap.':
    '科技相关敞口将达到 {1}，高于 {2} 上限。',
  '{1} would leave the target range after this trade.': '本次交易后 {1} 将脱离目标区间。',
  '{1} would leave the target range': '{1} 将脱离目标区间',
  '{1} caps exceeded': '{1} 项上限被突破',
  '{1} cap breach': '{1} 项上限突破',
  'allocation target deviation': '配置目标偏离',
  'within every limit': '全部限制均符合',
  /* checkPhrase() is capitalized by capFirst() before it reaches a pill, so both
     cases exist. The capitalized scope phrases are spelled out rather than left to
     “{1} cap breach”, whose counter word does not fit a single named scope. */
  'Allocation target deviation': '配置目标偏离',
  'Within every limit': '全部限制均符合',
  'Technology cap breach': '超出板块上限',
  'technology cap breach': '超出板块上限',
  'company cap breach': '超出单一公司上限',
  'This {1} purchase would exceed {2} limits:': '本次 {1} 买入将超出 {2} 项限制：',
  'Equity allocation and Bond allocation': '权益配置与债券配置',
  'Trade check: {1}': '交易核查：{1}',
  '{1} {2} over the {3} company cap': '{1} {2}，超出 {3} 的公司上限',
  'technology-related exposure {1} over the {2} cap': '科技相关敞口 {1}，超出 {2} 上限',
  '· {1} cash left': '· 剩余现金 {1}',
  'every cap and allocation target stays satisfied · {1} cash left': '全部上限与配置目标均符合 · 剩余现金 {1}',
  'Every limit and target stays satisfied after this {1} purchase.': '本次 {1} 买入后，全部限制与目标均符合。',
  'All {1} company checks': '全部 {1} 项公司核查',
  'Rules, funding and shares': '限制、资金与股数',
  '{1} = {2} of the portfolio, {3} the {4} cap': '{1} = 占组合 {2}，{3} {4} 上限',
  /* The verb is interpolated too, so it has to be part of the key rather than a
     placeholder — otherwise it survives as an English word inside the sentence. */
  '{1} = {2} of the portfolio, within the {3} cap': '{1} = 占组合 {2}，在 {3} 上限之内',
  '{1} = {2} of the portfolio, above the {3} cap': '{1} = 占组合 {2}，超出 {3} 上限',
  '{1} of the portfolio': '占组合 {1}',
  'The purchase is funded from available cash. No holding is sold, and no margin, borrowing or future income is assumed.':
    '这笔买入由可用现金支付。不卖出任何持仓，也不假设保证金、借款或未来收入。',
  'Funding is reported separately from the cap checks, so “fundable from cash” never implies “within your limits”.':
    '资金充足性与上限核查分开呈现，因此“现金可支付”绝不等于“符合您的限制”。',
  'Shares are estimated from the supplied reference price and the whole amount is assumed spent, so the result can be fractional. It is an estimate for the check, not an order.':
    '股数按给定的参考价格估算，并假设金额全部用完，因此结果可能带小数。这只是核查用的估算，不是委托单。',
  '{1} — Not supported in this demo': '{1} —— 本演示不支持',
  'Tickers other than NVDA. The selector also names AMD, AVGO, TSM, AMZN and GOOGL to show the intended coverage; they are disabled because no price, holding or check exists for them.':
    '除 NVDA 以外的代码。选择器中还列出 AMD、AVGO、TSM、AMZN 与 GOOGL 以说明预期的覆盖范围；它们不可选，因为演示中没有对应的价格、持仓或核查。',

  /* ---------- ② business connections / Iron Mountain ---------- */
  'Not counted yet': '尚未计入',
  'not counted yet': '尚未计入',
  'Currently counting': '当前计入',
  'of your IRM holding toward tech.': '的 Iron Mountain 持仓计入科技类。',
  '⟦Currently counting⟧ ⟦{1}⟧ of your IRM holding toward tech.': '⟦当前计入⟧ ⟦{1}⟧ 的 Iron Mountain 持仓计入科技类。',
  'No basis adopted yet — currently counting': '尚未采用任何口径 —— 当前计入',
  '⟦No basis adopted yet — currently counting⟧ ⟦{1}⟧ of your IRM holding toward tech.':
    '⟦尚未采用任何口径 —— 当前计入⟧ ⟦{1}⟧ 的 Iron Mountain 持仓计入科技类。',
  'Formal sector: {1}.': '正式板块分类：{1}。',
  'FY2025 disclosure — reference content supplied with the demo': 'FY2025 披露 —— 演示随附的参考内容',
  '{1} disclosure — reference content supplied with the demo': '{1} 披露 —— 演示随附的参考内容',
  '{1} disclosure: Global Data Center is a separate reportable segment — segment revenue ${2}K ÷ consolidated revenue ${3}K ≈ {4}.':
    '{1} 披露：Global Data Center 是单独的报告分部 —— 分部营收 ${2}K ÷ 合并营收 ${3}K ≈ {4}。',
  'Candidate choice — not applied until you press “Apply this choice”': '候选选择 —— 在按下“应用此选择”之前不会生效',
  'Count {1} as tech — {2}': '将 {1} 计为科技类 —— {2}',
  'Count ~{1} as tech — {2}': '将约 {1} 计为科技类 —— {2}',
  'Count 0% as tech — keep the formal classification': '将 0% 计为科技类 —— 保留正式分类',
  'Count {1} — {2}': '计入 {1} —— {2}',
  /* Interpolated into the two “Count … — {2}” forms above, so they are registered
     bare and picked up by the placeholder sub-lookup in js/i18n.js. */
  'keep the formal classification': '保留正式分类',
  'estimate with the FY2025 revenue share (~{1}%)': '以 FY2025 营收占比估算（约 {1}%）',
  'Formal classification': '正式分类',
  'Annual revenue proxy · sensitivity case': '年度营收占比替代口径 · 敏感性情形',
  'Custom assumption': '自定义假设',
  'Choose my own percentage': '自行设定百分比',
  'Custom Iron Mountain percentage': '自定义 Iron Mountain 百分比',
  'My own percentage (draft)': '自定义百分比（草稿）',
  'Custom assumption (draft)': '自定义假设（草稿）',
  'Enter a percentage between 0 and 100 to apply this choice.': '请输入 0 到 100 之间的百分比，再应用此选择。',
  'Enter 0–100%': '请输入 0–100%',
  'Formal classification · 0%': '正式分类 · 0%',
  'Formal classification · 0% · not counted yet': '正式分类 · 0% · 尚未计入',
  'Annual revenue proxy · sensitivity case · {1}': '年度营收占比替代口径 · 敏感性情形 · {1}',
  'Your assumption · sensitivity case': '您的假设 · 敏感性情形',
  'FY2025 revenue proxy': 'FY2025 营收占比替代口径',
  'None of the supplied bases': '未采用任何给定口径',
  'Inline sensitivity:': '同页敏感性：',
  '⟦Inline sensitivity:⟧ the technology cap (⟦{1}⟧) would be reached at an IRM inclusion share of about ⟦{2}⟧. ⟦{3}⟧':
    '⟦同页敏感性：⟧当 Iron Mountain 的计入比例约为 ⟦{2}⟧ 时，科技类上限（⟦{1}⟧）将被触及。⟦{3}⟧',
  'Supporting information only — not auto-adopted.': '仅供参考 —— 不会自动采用。',
  'Not reachable within 0–100% of the holding': '在该持仓 0–100% 范围内无法触及',
  'Not reachable within 0–100% of this holding. Supporting information only — never auto-adopted.':
    '在该持仓 0–100% 范围内无法触及。仅供参考 —— 绝不会自动采用。',
  'Unavailable without a valid trade — supporting information only, never auto-adopted.':
    '无有效交易时不可用 —— 仅供参考，绝不会自动采用。',
  'The cap is already reached without Iron Mountain, so no inclusion share applies. Supporting information only — never auto-adopted.':
    '即使不计入 Iron Mountain，上限也已被触及，因此不存在可用的计入比例。仅供参考 —— 绝不会自动采用。',
  'Apply this choice': '应用此选择',
  'Reset to 0%': '重置为 0%',
  'Choosing and applying a basis': '选择并应用计入口径',
  'Basis applied — counting {1} of your {2} holding toward the technology check.':
    '口径已应用 —— 将您 {2} 持仓的 {1} 计入科技类核查。',
  'Basis applied — counting 0% of your {1} holding toward the technology check.':
    '口径已应用 —— 将您 {1} 持仓的 0% 计入科技类核查。',
  'Counting {1} of the {2} holding toward the sector cap': '将该持仓的 {1} 计入板块上限',
  '{1} of the {2} holding': '该持仓的 {1}',
  'IRM basis: {1} · {2}': 'Iron Mountain 口径：{1} · {2}',
  'Applied basis: {1} ({2}). The real estate classification is unchanged — this only adds to the technology-related check.':
    '已采用口径：{1}（{2}）。房地产分类保持不变 —— 这只是增加了科技相关的核查计入。',
  'Adopted {1} · +{2} · {3} — counted': '已采用 {1} · +{2} · {3} —— 已计入',
  'Potential +{1} · {2} — not counted yet': '潜在 +{1} · {2} —— 尚未计入',
  '{1} · not counted': '{1} · 未计入',
  '{1} counted · {2} of holding · {3}': '{1} 已计入 · 占持仓 {2} · {3}',
  'Iron Mountain adopted {1} — {2}': 'Iron Mountain 已采用 {1} —— {2}',
  'Iron Mountain potential {1}': 'Iron Mountain 潜在 {1}',
  'formal + adopted {1}': '正式分类 + 已采用 {1}',
  'formal − adopted {1}': '正式分类 − 已采用 {1}',
  'incl. Iron Mountain': '含 Iron Mountain',
  'formal': '正式分类',
  'formal classification': '正式分类',
  '{1} revenue share': '{1} 营收占比',
  'your chosen share': '您选择的比例',
  'Global Data Center {1} ÷ consolidated {2} ≈ {3}': 'Global Data Center {1} ÷ 合并 {2} ≈ {3}',
  '({1} of {2})': '（{2} 中的 {1}）',
  '~{1} of {2} revenue': '约占 {2} 营收的 {1}',
  'real estate': '房地产',
  'real estate (REIT)': '房地产（REIT）',
  'revenue': '营收',
  'supplied': '给定',
  'Iron Mountain FY2025 annual report (SEC) ↗': 'Iron Mountain FY2025 年报（SEC）↗',
  'Fiscal year ended 2025-12-31 · FY2025 annual figures; they do not describe the 2026 revenue mix or share-price risk':
    '财年截至 2025-12-31 · FY2025 年度数据；这些数据并不描述 2026 年的营收结构或股价风险',
  'Your ⟦{1}⟧ holding is formally ⟦{2}⟧ and keeps that classification. Its disclosed data center business — ⟦{3}⟧ ⟦{4}⟧ — is a potential technology connection: it houses and operates the facilities that AI demand fills.':
    '您 ⟦{1}⟧ 的持仓在正式分类上属于 ⟦{2}⟧，并保留该分类。其已披露的数据中心业务 —— ⟦{3}⟧ ⟦{4}⟧ —— 是一处潜在的科技关联：它为 AI 需求提供机房与运营。',
  'Iron Mountain stays classified as ⟦{1}⟧. A tech-related portion you adopt is counted in Business connections and in the sector cap check — it never re-labels the sector.':
    'Iron Mountain 仍归类为 ⟦{1}⟧。您采用的科技相关部分会计入“业务关联”与板块上限核查 —— 但绝不会改变其板块标签。',
  'Iron Mountain’s data-center share is a ⟦{1}⟧ proportion taken from its FY2025 segment table. It is not an asset share and not a share-price sensitivity: it is never used as a risk factor in the stress test, and it does not imply that IRM’s share price moves with NVIDIA’s.':
    'Iron Mountain 的数据中心占比是取自其 FY2025 分部报表的一个⟦{1}⟧比例。它不是资产占比，也不是股价敏感度：它绝不会作为压力测试的风险因子，也不意味着 IRM 的股价会随 NVIDIA 波动。',
  'Excluded from the total until you adopt a basis in ② Portfolio impact → Business connections.':
    '在 ② 投资组合影响 → 业务关联 中采用某个口径之前，不计入总额。',
  'Only the Iron Mountain share was assessed. Data-center activity at other non-technology companies in your portfolio was not checked, so this is not your portfolio’s full AI exposure.':
    '此处只评估了 Iron Mountain 的占比。您组合中其他非科技公司是否也有数据中心业务并未核查，因此这不等于您组合的全部 AI 敞口。',
  'Choosing an option is browsing: nothing changes until you press ⟦Apply this choice⟧. The percentage actually in force is always shown beside the status pill, and applying confirms itself inline. Three bases are offered — keep the formal classification (0%), use the FY2025 revenue proxy, or enter your own percentage. The inline sensitivity figure, the share at which the sector cap would be reached, is supporting information only and is never auto-adopted.':
    '选择某一项只是浏览：在按下⟦应用此选择⟧之前不会有任何变化。实际生效的百分比始终显示在状态标签旁，应用后会在原位给出确认。共提供三种口径 —— 保留正式分类（0%）、使用 FY2025 营收占比替代口径，或自行输入百分比。同页敏感性数字（即触及板块上限所需的计入比例）仅供参考，绝不会自动采用。',
  'Inclusion basis applied': '已应用计入口径',
  'Inclusion basis reset': '计入口径已重置',
  'Applied the {1}': '已应用{1}',
  'Applied the FY2025 revenue proxy': '已应用 FY2025 营收占比替代口径',
  'Applied the custom percentage': '已应用自定义百分比',
  'the Iron Mountain basis': 'Iron Mountain 计入口径',
  'the Iron Mountain confirmation': 'Iron Mountain 确认状态',
  'the Iron Mountain method': 'Iron Mountain 计算方法',
  'Reset the inclusion to the formal classification': '已将计入方式重置为正式分类',
  'Recomputed technology-related exposure on the adopted basis': '已按采用的口径重新计算科技相关敞口',
  'Recomputed the inclusion share that would reach the cap': '已重新计算触及上限所需的计入比例',
  'Superseded by a newer inclusion basis': '已被更新的计入口径取代',
  '{1} of NVIDIA': 'NVIDIA {1}',
  'Held via ETFs · {1}': '通过 ETF 持有 · {1}',
  'Includes ⟦{1}⟧ already held through VOO and QQQ — counted once here, never again in the purchase below.':
    '其中⟦{1}⟧已通过 VOO 与 QQQ 持有 —— 此处只计一次，下方的买入不再重复计算。',
  'Only the new {1} is added here; the {2} of NVIDIA inside your ETFs stays in Existing tech holdings, so nothing is counted twice.':
    '此处只加入新增的 {1}；您 ETF 中已有的 {2} NVIDIA 仍留在“现有科技持仓”，因此不会重复计算。',
  'After = {1} already held via ETFs + {2} new purchase.': '买入后 = 已通过 ETF 持有的 {1} + 新增买入 {2}。',

  /* ---------- ② stress test ---------- */
  'Equity market falls 10%': '权益市场下跌 10%',
  'Tech-sector holdings fall 20%': '科技板块持仓下跌 20%',
  'Interest rates rise 1 point': '利率上升 1 个百分点',
  'Uses each holding’s equity beta.': '使用每项持仓的权益贝塔。',
  'Uses formal IT-sector holdings.': '使用正式归类为科技板块的持仓。',
  'Uses bond duration.': '使用债券久期。',
  'before −{1}': '买入前 −{1}',
  'Adding {1} (beta {2}) raises the portfolio’s market sensitivity, so the same 10% fall costs more after the trade.':
    '加入 {1}（贝塔 {2}）会提高组合的市场敏感度，因此同样下跌 10%，本次交易之后的损失更大。',
  'The new {1} shares add to formal tech holdings, so a tech downturn hits harder after the trade.':
    '新增的 {1} 股会计入正式科技持仓，因此科技板块下行时，本次交易之后的冲击更大。',
  'The trade spends cash, not bonds, so rate sensitivity is unchanged before and after.':
    '这笔交易花的是现金而非债券，因此利率敏感度在交易前后不变。',
  'How each scenario is built': '各情景如何构建',
  'The three stress estimates': '三项压力估算',
  'Each estimate is independent and illustrative, shown before → after this trade, and they are ⟦never added together⟧ because they describe different events. Iron Mountain’s revenue share is not used as a price-risk factor in any of them. None of these figures is a prediction of loss.':
    '每项估算都相互独立且仅为示意，按本次交易前 → 交易后展示，并且⟦绝不会相加⟧，因为它们描述的是不同事件。其中任何一项都没有把 Iron Mountain 的营收占比用作价格风险因子。这些数字都不是对损失的预测。',
  'never added together': '绝不会相加',
  '⟦Equity market falls 10%⟧ — uses each holding’s equity beta.': '⟦权益市场下跌 10%⟧ —— 使用每项持仓的权益贝塔。',
  '⟦Tech-sector holdings fall 20%⟧ — uses formal information-technology holdings.': '⟦科技板块持仓下跌 20%⟧ —— 使用正式归类为信息科技的持仓。',
  '⟦Interest rates rise 1 point⟧ — uses bond duration. The trade spends cash rather than bonds, so this estimate barely moves.':
    '⟦利率上升 1 个百分点⟧ —— 使用债券久期。这笔交易花的是现金而非债券，因此该估算几乎不变。',

  /* ---------- ② save card ---------- */
  'Save': '保存',
  'Save decision summary': '保存决策摘要',
  'Saved · view in Decision summary →': '已保存 · 前往决策摘要查看 →',
  'What Save freezes, and what Current versus Outdated means': '保存会固定哪些内容，以及“最新”与“待更新”的含义',
  'What Save freezes': '保存会固定哪些内容',
  'Current versus Outdated': '“最新”与“待更新”',
  'One press copies the current plan, the applied rules, the adopted business-connection basis, the claims findings and their evidence, every check result, the charts and the timestamp into a record that stops following the live inputs. Later edits to the plan, the rules or the basis leave it untouched until you press ⟦Update⟧.':
    '按一次即可把当前计划、已应用的限制、已采用的业务关联口径、投资观点核查结论及其证据、每一项核查结果、图表与时间戳复制进一份记录，此后它不再跟随实时输入变化。之后再修改计划、限制或口径都不会影响它，直到您按下⟦更新⟧。',
  'Saved the decision summary': '已保存决策摘要',
  'Decision summary saved': '决策摘要已保存',
  'Saved the current plan, checks and existing Claims check findings.': '已保存当前计划、核查结果与已有的投资观点核查结论。',
  'Saved the current plan and checks — no claims check in this record.': '已保存当前计划与核查结果 —— 本记录不含投资观点核查。',
  'Updated the saved decision summary': '已更新保存的决策摘要',
  'Decision summary updated': '决策摘要已更新',
});

/* part 4 — ③ decision summary, compact strip, Agent activity drawer */
window.PTLI18N.register({
  /* ---------- ③ decision summary ---------- */
  'No saved summary yet': '尚无已保存的摘要',
  '← Back to portfolio impact': '← 返回投资组合影响',
  'A selected stock and a valid, fundable trade are required before a decision summary can be saved.':
    '必须先选定股票并有一笔有效且可支付的交易，才能保存决策摘要。',
  'Current plan': '当前计划',
  'Saved record current': '已保存记录为最新',
  'Saved record outdated': '已保存记录待更新',
  'Back to analysis': '返回分析',
  'Update decision summary': '更新决策摘要',
  'Update': '更新',
  'Saved decision': '已保存的决策',
  'Supporting record': '支持性记录',
  'Not saved yet': '尚未保存',
  'Saved {1}': '保存于 {1}',
  'Outdated:': '待更新：',
  'the current plan matches this saved record.': '当前计划与这份已保存记录一致。',
  '{1}. The saved content, timestamp and charts below are unchanged.':
    '{1}。下方已保存的内容、时间戳与图表均未改变。',
  '{1}, so this saved record cannot be matched against a live plan. The saved content, timestamp and charts below are unchanged.':
    '{1}，因此这份已保存记录无法与实时计划比对。下方已保存的内容、时间戳与图表均未改变。',
  '{1} ({2} now, {3} saved)': '{1}（当前 {2}，保存时 {3}）',
  '{1} (different text now)': '{1}（当前文字已不同）',
  'the amount': '金额',
  'the share count': '股数',
  'the stock': '股票',
  'the checked text': '被核查的文字',
  'the claims-check status': '投资观点核查状态',
  'the direct-support count': '直接支持条数',
  'the partial-support count': '部分支持条数',
  'the matched-statement count': '已匹配陈述条数',
  'the unassessed count': '未评估条数',
  'the not-checked count': '未核查条数',
  /* staleNotice() lowercases the first sentence of the live plan error and drops its
     full stop, so each reason also needs a lowercase, unpunctuated form. */
  'no stock is selected': '尚未选择股票',
  'enter a number': '请输入数字',
  'enter an amount greater than $0': '请输入大于 0 美元的金额',
  'use at most two decimals': '最多两位小数',
  'more than available cash': '超过可用现金',
  'no reference price for this stock': '没有这只股票的参考价格',
  'no stock or amount selected': '尚未选择股票或金额',
  'this amount cannot be turned into a purchase': '该金额无法构成一笔买入',
  'this plan is not a valid trade': '该计划不是一笔有效交易',
  'Frozen at save time. The charts below reflect this saved {1} trade, before and after it.':
    '已在保存时固定。下方图表反映这份已保存的 {1} 交易及其前后对比。',
  '“Before / after” = the portfolio before and after the saved trade. This is separate from “saved vs current plan” above.':
    '“前 / 后”指已保存交易前后的投资组合，与上方“保存时 vs 当前计划”是两回事。',
  '“Current” describes how fresh this saved record is — not whether the trade passes every check.':
    '“最新”描述的是这份已保存记录的新鲜度 —— 而不是这笔交易是否通过了全部核查。',
  'Inside the record, “before / after” is the portfolio around the ⟦saved⟧ trade. In the strip above it, “saved versus current plan” is a freshness comparison. They are not the same thing.':
    '在记录内部，“前 / 后”指的是围绕⟦已保存⟧交易的投资组合；而在上方的条状区中，“保存时 vs 当前计划”是新鲜度比较。两者不是同一件事。',
  'That status is about ⟦freshness only⟧ — whether the saved inputs still match the live plan. It says nothing about whether the trade passes your limits: a record can be Current and still show a cap breach, and the breach reasons are listed inside the record.':
    '该状态只关乎⟦新鲜度⟧ —— 即保存时的输入是否仍与实时计划一致。它并不说明这笔交易是否符合您的限制：一份记录可以是“最新”却仍显示上限突破，突破原因会列在记录内部。',
  'freshness only': '仅限新鲜度',
  'processing': '处理状态',
  'saved': '已保存',
  'one': '一笔',
  'whole': '整个',
  'new': '新增',
  'no valid trade': '无有效交易',
  'Buy NVDA · {1}': '买入 NVDA · {1}',
  'Buy NVDA · ⟦{1}⟧ · ⟦{2}⟧': '买入 NVDA · ⟦{1}⟧ · ⟦{2}⟧',
  'Buy NVDA · ⟦—⟧ · ⟦no valid trade⟧': '买入 NVDA · ⟦—⟧ · ⟦无有效交易⟧',
  'Buy NVDA · NVIDIA': '买入 NVDA · NVIDIA',
  'The saved record is viewed on this page; report download and printing are excluded. ⟦Consolidated sources⟧':
    '已保存的记录只在本页面查看；不包含报告下载与打印。⟦来源汇总⟧',
  'Consolidated sources': '来源汇总',
  'Two different before-and-after comparisons': '两种不同的前后对比',
  'Decision summaries': '决策摘要',
  'What can be saved': '可以保存什么',
  '{1}: equity {2} ({3}), bonds {4} ({5}), cash {6} ({7})': '{1}：权益 {2}（{3}），债券 {4}（{5}），现金 {6}（{7}）',
  'Your {1} equity holdings ({2})': '您的 {1} 项权益持仓（{2}）',
  ', including the new {1} {2} position,': '（含新增的 {1} {2} 持仓）',
  'weighted by value. Bonds ({1}) and cash ({2}) are excluded': '按市值加权。债券（{1}）与现金（{2}）不计入',
  '— no beta is supplied for them.': '—— 因为未提供它们的贝塔。',
  'Your {1} equity holdings ({2}), weighted by value. Bonds ({3}) and cash ({4}) are excluded — no beta is supplied for them.':
    '您的 {1} 项权益持仓（{2}），按市值加权。债券（{3}）与现金（{4}）不计入 —— 因为未提供它们的贝塔。',
  'Your {1} equity holdings ({2}), weighted by value. Bonds ({3}) and cash ({4}) are excluded.':
    '您的 {1} 项权益持仓（{2}），按市值加权。债券（{3}）与现金（{4}）不计入。',
  'Your {1} equity holdings ({2}), including the new {3} {4} position, weighted by value. Bonds ({5}) and cash ({6}) are excluded.':
    '您的 {1} 项权益持仓（{2}），含新增的 {3} {4} 持仓，按市值加权。债券（{5}）与现金（{6}）不计入。',
  'Sector weights are a share of the ⟦whole⟧ portfolio, not of equity alone.':
    '板块权重占的是⟦整个⟧组合的比例，而不只是权益部分。',
  'Here it is a value-weighted average of the ⟦supplied⟧ per-holding betas across your equity holdings only. Bonds and cash are excluded because no beta is supplied for them; counting them at zero instead gives a lower whole-portfolio figure — the same holdings, a wider denominator.':
    '此处只对您权益持仓的⟦给定⟧逐项贝塔做市值加权平均。债券与现金不计入，因为没有提供它们的贝塔；若把它们按零计入，整个组合的数值会更低 —— 持仓相同，只是分母更大。',
  'Bonds and cash sit below the divider because they are not equity sectors, and every row shares one numeric axis.':
    '债券与现金列在分隔线下方，因为它们不是权益板块；所有行共用同一条数值轴。',
  'Only the technology-related row carries a cap marker, because the sector cap applies to that exposure alone. Both the marker and its label are generated from the applied cap; an unapplied draft moves neither.':
    '只有科技相关这一行带有上限标记，因为板块上限只适用于该项敞口。标记及其标签都由已应用的上限生成；未应用的草稿不会移动其中任何一个。',
  'Technology-related exposure is one total fed by three independent contributions. The sources are not chained and no sector or theme node sits between them, so each explanation stays inside its own source.':
    '科技相关敞口是一个总额，由三项彼此独立的来源构成。这些来源之间没有串联，中间也不设板块或主题节点，因此每条说明都只留在它自己的来源之内。',
  'Single-company exposure covers five tracked companies — NVDA, AAPL, MSFT, JPM and IRM — counting direct holdings plus fund look-through.':
    '单一公司敞口覆盖五家被追踪的公司 —— NVDA、AAPL、MSFT、JPM 与 IRM —— 计入直接持仓加上基金穿透。',
  'Untracked names inside your ETFs are not counted, so concentration in companies outside that list is not shown.':
    'ETF 中未被追踪的公司不计入，因此名单之外公司的集中度不会显示。',
  'Funds are opened into the slices belonging to tracked companies, using the supplied weights. Look-through only re-attributes value you already own; it never adds to the account total. Whatever is not attributed stays in “Other equity (residual)”, shown in neutral grey.':
    '基金按给定权重拆分为属于被追踪公司的部分。穿透只是重新归属您已经持有的市值，绝不会增加账户总额。未归属的部分留在“其他权益（剩余部分）”，以中性灰色显示。',
  'Formal information technology you already own: the tech stocks in your account plus the tech slices inside your ETFs.':
    '您已拥有的、正式归类为信息科技的部分：账户中的科技股，加上 ETF 中的科技部分。',

  /* ---------- Agent activity drawer ---------- */
  'What happened, who handled each step and what came out of it — newest first. Recorded in memory for this session only.':
    '发生了什么、每一步由谁处理、得到了什么结果 —— 最新的排在最前。仅在本次会话的内存中记录。',
  'No activity yet. As you work through the demo, each step is recorded here with the role that handled it and the result it produced.':
    '暂无活动。随着您逐步操作演示，每一步都会连同处理它的角色和产生的结果记录在这里。',
  'Human': '人工',
  'Data': '数据',
  'Code': '代码',
  'LLM': '大模型',
  'Queued': '排队中',
  'Running': '运行中',
  'Running…': '运行中……',
  'Done': '已完成',
  'Failed': '失败',
  'Cancelled': '已取消',
  'Completed': '已完成',
  'Pending': '待定',
  'Applied': '已应用',
  'Scripted': '预设脚本',
  'No result': '无结果',
  'Cancelled before it finished': '在完成前已被取消',
  'Never started': '从未开始',
  '{1} · {2} consecutive edits merged, latest shown': '{1} · 已合并 {2} 次连续修改，显示最新结果',
  'Amount cleared': '金额已清空',
  'Amount cleared · {1} consecutive edits merged, latest shown': '金额已清空 · 已合并 {1} 次连续修改，显示最新结果',
  'Entered an amount': '输入了金额',
  'Moved the amount slider': '移动了金额滑块',
  'Changed the purchase amount': '修改了买入金额',
  'Chose the purchase target': '选择了买入标的',
  'Cleared the purchase target': '清除了买入标的',
  'No stock selected': '未选择股票',
  'No stock selected yet — nothing to simulate': '尚未选择股票 —— 无可模拟内容',
  'No usable amount yet — nothing to simulate': '尚无可用金额 —— 无可模拟内容',
  'No valid trade': '无有效交易',
  'No valid trade yet — {1} {2}': '尚无有效交易 —— {1} {2}',
  'No valid trade yet — the baseline and the charts were recomputed': '尚无有效交易 —— 已重新计算基准与图表',
  'No valid trade yet — the baseline holdings are shown and the after-purchase view is unavailable. Select NVDA and enter an amount in Your plan.':
    '尚无有效交易 —— 显示的是基准持仓，买入后视图不可用。请在“您的计划”中选择 NVDA 并输入金额。',
  'No valid trade yet — the baseline is shown and the after-purchase view is unavailable. Select NVDA and enter an amount in Your plan.':
    '尚无有效交易 —— 显示的是基准数据，买入后视图不可用。请在“您的计划”中选择 NVDA 并输入金额。',
  'No valid trade yet — the after-purchase bar is unavailable. Select ⟦NVDA⟧ and enter an amount in ⟦Your plan⟧; the baseline above stays as it is.':
    '尚无有效交易 —— 买入后的条形不可用。请选择 ⟦NVDA⟧ 并在⟦您的计划⟧中输入金额；上方的基准保持不变。',
  'No valid trade yet — $0 NVDA': '尚无有效交易 —— NVDA $0',
  'After is unavailable until there is a valid trade — choose a stock and enter a fundable amount.':
    '在有有效交易之前，“买入后”不可用 —— 请选择股票并输入可支付的金额。',
  'Reading the activity list': '如何阅读活动列表',
  'Roles of Agent': '智能体的角色',
  'Who does what': '谁负责什么',
  'Four role badges appear on the steps: ⟦Human⟧, ⟦Data⟧, ⟦Code⟧ and ⟦LLM⟧. The compact legend sits at the top of the Agent activity panel, and the full description of each role is behind its ⟦Who does what⟧ expander — the definitions live there rather than being repeated here.':
    '步骤上会出现四种角色标记：⟦人工⟧、⟦数据⟧、⟦代码⟧与⟦大模型⟧。简明图例位于智能体活动面板顶部，每个角色的完整说明收在各自的⟦谁负责什么⟧展开项中 —— 定义放在那里，而不是在此重复。',
  'Each row carries its own small status label — Queued, Running, Done, Failed, Cancelled, or ⟦Scripted⟧ for the preset demo responses — so a sequence can be followed while it unfolds.':
    '每一行都有自己的小状态标签 —— 排队中、运行中、已完成、失败、已取消，或对预设演示回答标注⟦预设脚本⟧ —— 因此可以在过程展开时跟随它。',
  'The group’s status pill — Running, Completed, Failed, Cancelled — describes ⟦processing⟧; the result pill beside it describes what the work found. A check that completed and then found a breach says both.':
    '分组的状态标签 —— 运行中、已完成、失败、已取消 —— 描述的是⟦处理状态⟧；旁边的结果标签描述的是这项工作发现了什么。一次既已完成又发现突破的核查会同时显示两者。',
  'Disclosure links sit beside the step that used them, not at the end of the group.':
    '披露文件链接放在使用它的那一步旁边，而不是分组末尾。',
  'Consecutive amount edits merge into one group showing the latest result, and earlier groups keep the results they produced, with a short historical label once they are superseded.':
    '连续的金额修改会合并为一个分组并显示最新结果；较早的分组保留它们当时产生的结果，被取代后附上一个简短的历史标签。',
  'History beyond this session: the Agent activity list lives in memory and is cleared by Reset or by closing the page.':
    '本次会话之外的历史：智能体活动列表只存在于内存中，重置或关闭页面即被清除。',
  'Nothing is written to storage or sent anywhere — the list lives in memory for this page session only.':
    '不会写入任何存储，也不会发送到任何地方 —— 该列表仅存在于本页面会话的内存中。',
  'Only steps that actually happened are recorded. Where no preset explanation was used, there is no LLM step.':
    '只记录实际发生过的步骤。没有用到预设解释的地方，就不会出现大模型步骤。',
  'LLM steps are scripted in this demo': '本演示中的大模型步骤都是预设脚本',
  'A role badge belongs to a single step, never to a whole group, so one group can mix Human, Data, Code and LLM steps.':
    '角色标记属于单个步骤，绝不属于整个分组，因此一个分组中可以同时包含人工、数据、代码与大模型步骤。',
  'Cancelled work never completes later. Reset cancels anything in flight and clears the session; a check run afterwards is a new event.':
    '已取消的工作不会在之后再完成。重置会取消所有进行中的内容并清空会话；之后运行的核查是一个新事件。',
  'Chose the account to connect': '选择了要连接的账户',
  'Simulated the cash-only purchase': '已模拟仅用现金的买入',
  'Simulated for the demo': '为演示而模拟',
  'Validated the plan': '已校验计划',
  'Captured the plan and the existing evidence': '已捕获计划与现有证据',
  'Baseline recomputed': '已重新计算基准',
  'Recomputed exposures and ran every check': '已重新计算敞口并运行全部核查',
  'Recomputed exposures, checks and the inclusion sensitivity from the applied rules':
    '已按应用的限制重新计算敞口、核查与计入敏感性',
  'Applied the edited rules': '已应用修改后的限制',
  'Applied the rules unchanged': '已应用限制（数值未变）',
  'Portfolio loaded — {1} holdings, {2}. Continuing to 01 Claims check…':
    '投资组合已载入 —— {1} 项持仓，{2}。正在前往 01 投资观点核查……',
  '{1} · {2} · fictional': '{1} · {2} · 虚构内容',

  /* ---------- help drawer: scope, sources, roles ---------- */
  'Demo scope': '演示范围',
  'Claims and evidence': '投资观点与证据',
  'Holdings and coverage': '持仓与覆盖范围',
  'Risk and scenarios': '风险与情景',
  'Rules and funding': '限制与资金',
  'Sources & limitations': '来源与局限',
  'What is invented, supplied, predefined and calculated': '哪些是虚构、给定、预设与计算得出的',
  'Predefined text': '预设文本',
  'Supplied and pinned': '给定且固定',
  'Calculated in this page': '在本页面内计算',
  'Not part of this demo': '不属于本演示',
  'Live prices, live research or any external request.': '实时价格、实时研究或任何外部请求。',
  'Order placement, selling, margin or borrowing — funding is cash only.': '下单、卖出、保证金或借款 —— 资金来源仅为现金。',
  'Report download and printing — a saved decision summary is viewed on this page.':
    '报告下载与打印 —— 已保存的决策摘要只在本页面查看。',
  'The trading decision remains with the user. Nothing here is investment advice.':
    '交易决定始终由用户作出。此处内容均非投资建议。',
  'your explicit choices — amounts, checks, applied rules, adopted basis, saved summary':
    '您的明确选择 —— 金额、核查、已应用的限制、已采用的口径、已保存的摘要',
  'the supplied account data and pinned disclosures actually used — nothing is fetched live':
    '实际使用的给定账户数据与固定披露内容 —— 不联网获取任何数据',
  'scripted demo responses (the preset overall answer and the written findings) — no live model and no search':
    '预设演示回答（预设的总体回答与书面结论）—— 无实时模型，无检索',
  'validation, local claim matching, evidence counts and every calculation':
    '校验、本地论断匹配、证据计数与全部计算',
  '— allocation, single-company and sector exposure, ETF look-through, funding, every cap and target check, the three stress estimates and the saved record.':
    '—— 配置、单一公司与板块敞口、ETF 穿透、资金、每一项上限与目标核查、三项压力估算以及已保存记录。',
  '— the brokerage account, its holdings and prices, the proposed purchase and the sample social post.':
    '—— 证券账户、其持仓与价格、拟议的买入以及示例社交帖子。',
  '— four official disclosure documents, each holding’s beta and bond duration, and Iron Mountain’s FY2025 segment figures. Fixed reference content: clicking anything here fetches nothing.':
    '—— 四份官方披露文件、每项持仓的贝塔与债券久期，以及 Iron Mountain 的 FY2025 分部数据。固定的参考内容：点击此处任何内容都不会联网获取。',
  '— the statement findings and the overall answer for the sample post are scripted demo responses. No live model, no search.':
    '—— 示例帖子的陈述结论与总体回答都是预设演示回答。无实时模型，无检索。',
  '⟦Predefined text⟧ — the statement findings and the overall answer for the sample post are scripted demo responses. No live model, no search.':
    '⟦预设文本⟧ —— 示例帖子的陈述结论与总体回答都是预设演示回答。无实时模型，无检索。',
  '⟦Simulated for the demo⟧ — the brokerage account, its holdings and prices, the proposed purchase and the sample social post.':
    '⟦为演示而模拟⟧ —— 证券账户、其持仓与价格、拟议的买入以及示例社交帖子。',
  '⟦Supplied and pinned⟧ — four official disclosure documents, each holding’s beta and bond duration, and Iron Mountain’s FY2025 segment figures. Fixed reference content: clicking anything here fetches nothing.':
    '⟦给定且固定⟧ —— 四份官方披露文件、每项持仓的贝塔与债券久期，以及 Iron Mountain 的 FY2025 分部数据。固定的参考内容：点击此处任何内容都不会联网获取。',
  '⟦Calculated in this page⟧ — allocation, single-company and sector exposure, ETF look-through, funding, every cap and target check, the three stress estimates and the saved record.':
    '⟦在本页面内计算⟧ —— 配置、单一公司与板块敞口、ETF 穿透、资金、每一项上限与目标核查、三项压力估算以及已保存记录。',
  '⟦Allocation targets⟧ — equity and bond ranges. Cash has no target.':
    '⟦配置目标⟧ —— 权益与债券的区间。现金没有目标。',
  '⟦Company cap⟧ — the most one tracked company may be worth as a share of the whole portfolio, counting direct holdings and ETF look-through.':
    '⟦单一公司上限⟧ —— 一家被追踪公司在整个组合中最多可占的比例，计入直接持仓与 ETF 穿透。',
  '⟦Sector cap⟧ — the most technology-related exposure may reach, on the business-adjusted basis you adopted.':
    '⟦板块上限⟧ —— 按您采用的、经业务调整的口径，科技相关敞口最多可达到的水平。',
  '⟦Existing tech holdings⟧ — ownership. Formal information technology you already hold, directly and through ETF look-through.':
    '⟦现有科技持仓⟧ —— 持有关系。您已经持有的、正式归类为信息科技的部分，包括直接持有与 ETF 穿透。',
  '⟦This purchase⟧ — ownership. Only the new amount: the NVIDIA already inside your ETFs stays in the first source, so nothing is counted twice.':
    '⟦本次买入⟧ —— 持有关系。只计新增金额：您 ETF 中已有的 NVIDIA 留在第一项来源中，因此不会重复计算。',
  '⟦Iron Mountain⟧ — a shared business activity rather than ownership of technology. Its line stays dashed and its amount stays out of the total until you adopt a basis.':
    '⟦Iron Mountain⟧ —— 属于共同的业务活动，而非对科技行业的持有。在您采用某个口径之前，它的线条保持虚线，金额也不计入总额。',
  '⟦Direct support⟧ — the disclosed figure matches a filing.': '⟦直接支持⟧ —— 披露的数字与文件相符。',
  '⟦Partial support⟧ — the facts hold, but the wording goes beyond what the filings show.':
    '⟦部分支持⟧ —— 事实成立，但措辞超出了文件所能说明的范围。',
  '⟦Unassessed⟧ — not checked. Valuation, timing and predictions are out of scope.':
    '⟦未评估⟧ —— 未核查。估值、时点与预测不在范围内。',
  'Four pinned documents, supplied with the demo. Statement-level links stay beside each finding; this is the same set in one place. A link opens the publisher’s own page — the demo itself fetches nothing.':
    '四份固定文件，随演示提供。陈述级别的链接保留在每条结果旁；此处是同一批文件的集中列表。链接会打开发布方自己的页面 —— 演示本身不获取任何内容。',
  'Connecting the account runs nine real reconciliations against the supplied file: identity, holdings read, quantity × price, holdings total, cash, sector weights, ETF look-through, risk inputs and your limits. Each result is shown as it is produced. If any step disagrees with the file, the import stops, quotes the disagreement exactly and loads nothing — no portfolio, no check, no summary.':
    '连接账户时会对给定文件运行九项真实对账：身份、持仓读取、数量 × 价格、持仓合计、现金、板块权重、ETF 穿透、风险输入以及您的限制。每产生一个结果就显示一个。如果任何一步与文件不符，导入即停止，原样引用不符之处，并且不载入任何内容 —— 没有投资组合，没有核查，也没有摘要。',
  'The preset claims check is staged as a clearly labelled scripted sequence. The matching itself runs synchronously and its results appear immediately; only the narration is paced, and nothing is retrieved or generated live.':
    '预设的投资观点核查以明确标注的脚本流程分步呈现。匹配本身是同步运行的，结果立即出现；只有叙述是分段展示的，且不会实时检索或生成任何内容。',
  'Allocation targets are secondary: a target-range deviation is always reported separately from a cap breach.':
    '配置目标是次要项：目标区间偏离始终与上限突破分开报告。',
  'A plan with a cap breach, a target deviation or an unchecked claim can be saved, with that real status recorded.':
    '存在上限突破、目标偏离或未核查论断的计划同样可以保存，并如实记录该状态。',
  'An invalid or unfundable plan cannot be saved at all.': '无效或无法支付的计划完全不能保存。',
  'Beta estimates how much a portfolio tends to move with the overall equity market: below 1.0 usually less than the market, 1.0 in line with it, above 1.0 usually more.':
    '贝塔估算组合相对整体权益市场的波动倾向：低于 1.0 通常小于市场，等于 1.0 与市场一致，高于 1.0 通常大于市场。',
  'Beta is not a forecast, not a probability and not a stress scenario. Weights are rounded to one decimal.':
    '贝塔不是预测，不是概率，也不是压力情景。权重四舍五入到一位小数。',
  'What this estimate covers': '该估算覆盖的范围',
  '⟦case.json could not be loaded⟧ — ⟦⟧ Check that js/case-data.js and case.json sit next to index.html, then reload.':
    '⟦无法加载 case.json⟧ —— ⟦⟧请确认 js/case-data.js 与 case.json 与 index.html 位于同一目录，然后重新加载。',
  'case.json could not be loaded': '无法加载 case.json',
  'Check that js/case-data.js and case.json sit next to index.html, then reload.':
    '请确认 js/case-data.js 与 case.json 与 index.html 位于同一目录，然后重新加载。',
});

/* part 5 — remaining patterns, legend composites and the pinned Chinese quotations */
window.PTLI18N.keep([
  /* The pinned Chinese sample post is quoted verbatim in the findings, exactly as the
     English sample is. Quotations follow the language of the text being checked, so
     they are never rewritten by the dictionary. */
  '“NVDA 仍然值得买入”',
  '“数据中心已经占到其营收的约 90%”',
  '“大客户正在抢购 GPU 用于 AI 基础设施”',
  '“这一需求至少还会持续三年”',
  '“高于 70% 的毛利率证明其具备定价权”',
  '“任何回调都是买入机会”',
  '帖子要问的是：NVDA 是否仍然值得买入？',
]);

window.PTLI18N.register({
  /* ---------- intro sentences ---------- */
  'Pre-Trade Lens reads the holdings you already own and checks one proposed purchase against your own limits — the {1} single-company cap, the {2} technology-related cap and your allocation targets — before you place it. It does not trade, and nothing leaves this page.':
    'Pre-Trade Lens 读取您已经持有的持仓，并在您下单之前，用您自己设定的限制 —— {1} 的单一公司上限、{2} 的科技相关上限以及您的配置目标 —— 核查一笔拟议买入。它不执行交易，也没有任何数据离开本页面。',
  'Pre-Trade Lens reads holdings you already own and checks ⟦one⟧ proposed purchase against your own limits before you place it. It does not trade, it never sells anything, and nothing leaves this page: every figure is produced inside it.':
    'Pre-Trade Lens 读取您已经持有的持仓，并在您下单之前用您自己的限制核查⟦一笔⟧拟议买入。它不执行交易，绝不卖出任何持仓，也没有任何数据离开本页面：每一个数字都在页面内部计算得出。',

  /* ---------- short labels ---------- */
  'Shares': '股数',
  'Purchase plan': '买入计划',
  'Coverage boundary': '覆盖边界',
  'Candidate versus adopted': '候选与已采用对比',
  'What the revenue share is not': '营收占比不是什么',
  'Iron Mountain basis': 'Iron Mountain 计入口径',
  'Unavailable': '不可用',
  'Tech': '科技',

  /* ---------- legend rows: a colour swatch precedes the label ---------- */
  '⟦⟧Equity': '⟦⟧权益',
  '⟦⟧Bonds': '⟦⟧债券',
  '⟦⟧Cash': '⟦⟧现金',
  '⟦⟧Held directly': '⟦⟧直接持有',
  '⟦⟧Held through ETFs (look-through)': '⟦⟧通过 ETF 持有（穿透）',
  '⟦⟧New purchase': '⟦⟧新增买入',
  '⟦⟧Counted in the total now': '⟦⟧现已计入总额',
  '⟦⟧Pending your choice — not counted': '⟦⟧待您选择 —— 未计入',
  '⟦⟧Owned directly': '⟦⟧直接持有',
  '⟦⟧Owned through ETFs (look-through)': '⟦⟧通过 ETF 持有（穿透）',
  '⟦⟧Formal IT holdings': '⟦⟧正式归类的科技持仓',
  '⟦⟧Added by this trade': '⟦⟧本次交易新增',
  'Before purchase⟦{1}⟧': '买入前⟦⟧',
  'After purchase⟦{1}⟧': '买入后⟦⟧',

  /* ---------- bar and row composites ---------- */
  'NVDA ⟦{1}⟧ ⟦{2}⟧': 'NVDA ⟦⟧ ⟦⟧',
  'Tech ⟦{1}⟧ ⟦{2}⟧': '科技 ⟦⟧ ⟦⟧',

  /* ---------- interpolated result lines ---------- */
  '{1} · {2} pts of the total': '{1} · 占总额 {2} 个百分点',
  '+{1} · +{2} pts of the total': '+{1} · 占总额 +{2} 个百分点',
  '{1} · {2} shares. {3} supplies the hardware behind the same {4} build-out your ETF tech slices already track, and it is formally {5} — so it counts in full, with no assumption needed.':
    '{1} · {2} 股。{3} 提供的正是您 ETF 科技部分已经追踪的同一轮 {4} 建设背后的硬件，且其正式分类为{5} —— 因此全额计入，无需任何假设。',
  '{1} · {2} shares · {3}': '{1} · {2} 股 · {3}',
  '{1} {2} over the {3} company cap · {4} cash left': '{1} {2}，超出 {3} 的公司上限 · 剩余现金 {4}',
  'Within the {1} cap. {2} is not counted — the basis saved with this record is {3}.':
    '在 {1} 上限之内。{2} 未计入 —— 本记录保存时采用的口径为 {3}。',
  'Within the {1} cap. Includes {2} of {3} ({4}).': '在 {1} 上限之内。已计入 {3} 的 {2}（{4}）。',
  'Includes {1} of {2} ({3}).': '已计入 {2} 的 {1}（{3}）。',
  '{1} · {2} — {3}': '{1} · {2} —— {3}',

  /* ---------- document links keep the publisher's own title ---------- */
  '{1} ↗': '{1} ↗',
  '· Iron Mountain FY2025': '· Iron Mountain FY2025',
});

/* part 6 — wording produced by js/calc.js: import reconciliation details (including
   the failure paths, which the pinned demo file never triggers), validation reasons
   and the stress-scenario fallbacks. */
window.PTLI18N.register({
  /* ---------- import: the nine reconciliations ----------
     Step labels and the first three details already sit in part 1; only the
     ones missing from it are here. */
  'Holdings total': '持仓合计',
  '{1} {2} · {3} · holdings as of {4}.': '{1} {2} · {3} · 持仓截至 {4}。',
  'an unstated date': '未注明的日期',
  'No holdings were found in the file.': '文件中没有找到任何持仓。',
  'A holding is missing its identifier or name.': '有一项持仓缺少代码或名称。',
  'A holding is missing its identifier or name ({1}).': '有一项持仓缺少代码或名称（{1}）。',
  'A holding is missing its identifier or name{1}.': '有一项持仓缺少代码或名称{1}。',
  '{1} has holding type “{2}” — expected equity, bond or cash.': '{1} 的持仓类型为“{2}”—— 应为权益、债券或现金。',
  '{1} has holding type "{2}" — expected equity, bond or cash.': '{1} 的持仓类型为“{2}”—— 应为权益、债券或现金。',
  '{1} has no usable market value.': '{1} 没有可用的市值。',
  'Expected exactly one cash holding, found {1}.': '应当只有一项现金持仓，实际找到 {1} 项。',
  '{1}: {2} × {3} = {4}, but the file reports {5}.': '{1}：{2} × {3} = {4}，但文件申报为 {5}。',
  '{1} has no quantity or no price, so its reported value cannot be checked.':
    '{1} 缺少数量或价格，因此无法核对其申报市值。',
  'There are no priced holdings to check.': '没有带价格的持仓可供核对。',
  'Matches the reported value on all {1} priced holdings.': '全部 {1} 只有报价的持仓均与申报市值一致。',
  '{1} across {2} holdings, matching the reported account total.': '{1}，共 {2} 项持仓，与账户申报总额一致。',
  'The holdings add to {1} but the account total is reported as {2} — a difference of {3}.':
    '持仓合计为 {1}，但账户总额申报为 {2} —— 相差 {3}。',
  'The file reports no account total to check against.': '文件没有提供可供核对的账户总额。',
  'Cash is reported as {1}, but the account total less securities implies {2}.':
    '现金申报为 {1}，但账户总额减去证券后应为 {2}。',
  '{1} funds look through to {2} covered companies ({3}); weights stay within 100%, so nothing is counted twice.':
    '{1} 只基金穿透至 {2} 家受覆盖公司（{3}）；权重合计不超过 100%，因此不会重复计算。',
  '{1} has an unusable look-through weight for {2}.': '{1} 对 {2} 的穿透权重不可用。',
  '{1} looks through to “{2}”, which is not a covered company.': '{1} 穿透至“{2}”，而它不是受覆盖公司。',
  '{1} is classified under “{2}”, which is not a declared sector.': '{1} 被归类为“{2}”，而它不是已申报的板块。',
  'Beta for all {1} equity holdings, duration for all {2} bond holdings, and a {3} reference price with beta {4} for {5}.':
    '全部 {1} 项权益持仓的贝塔、全部 {2} 项债券持仓的久期，以及 {5} 的参考价格 {3} 与贝塔 {4}。',
  'No beta supplied for {1}': '未提供 {1} 的贝塔',
  'No duration supplied for {1}': '未提供 {1} 的久期',
  '{1} has no beta, so the purchase cannot be risk-checked.': '{1} 没有贝塔，因此无法对这笔买入做风险核查。',
  '{1} is not on the covered-company list, so concentration cannot be checked.': '{1} 不在受覆盖公司名单中，因此无法核查集中度。',
  'The proposed purchase has no usable reference price.': '拟议买入没有可用的参考价格。',
  'No reference price for this stock.': '没有这只股票的参考价格。',
  'Company cap {1}%, technology-related cap {2}%, equity target {3}–{4}%, bond target {5}–{6}%.':
    '单一公司上限 {1}%，科技相关上限 {2}%，权益目标 {3}–{4}%，债券目标 {5}–{6}%。',
  'The default limits are unusable: {1}': '默认限制不可用：{1}',
  'Rules are missing.': '缺少限制设置。',
  'The file carries no broker name or account number, so there is no account to connect.':
    '文件中没有券商名称或账户号码，因此没有可连接的账户。',
  '{1} could not be checked: {2}': '{1} 无法核对：{2}',

  /* ---------- validation reasons ---------- */
  '{1} must be between 0 and 100.': '{1} 必须在 0 到 100 之间。',
  'Equity minimum is above its maximum.': '权益下限高于其上限。',
  'Bond minimum is above its maximum.': '债券下限高于其上限。',
  'Equity and bond minimums add to more than 100%.': '权益下限与债券下限之和超过 100%。',
  'Enter a percentage between 0 and 100.': '请输入 0 到 100 之间的百分比。',
  'Enter a percentage between 0 and 100 to preview this choice.': '请输入 0 到 100 之间的百分比，以预览该选择。',

  /* ---------- inclusion sensitivity label ---------- */
  'Cap already reached without Iron Mountain': '不计入 Iron Mountain 也已触及上限',

  /* ---------- stress-scenario fallbacks ---------- */
  'Adding a high-beta stock raises the portfolio’s market sensitivity, so the same 10% fall costs more after this trade.':
    '加入高贝塔股票会提高组合的市场敏感度，因此同样下跌 10%，本次交易之后的损失更大。',
  'The new shares add to formal tech holdings, so a tech downturn hits harder after the trade.':
    '新增的股份会计入正式科技持仓，因此科技板块下行时，本次交易之后的冲击更大。',
});
