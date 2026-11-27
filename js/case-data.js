/* Pre-Trade Lens - generated mirror of case.json for file:// loading.
   Browsers block fetch() from a double-clicked file, but classic <script> tags
   work, so index.html and checks.html load this first and only fall back to
   fetch(case.json) when it is missing. case.json stays the source of truth for
   the Node calculation checks; regenerate this file if case.json ever changes:
     PTLCaseData = JSON.parse(case.json) written out as JS. */
(function (g) {
  g.PTLCaseData = {
  "meta": {
    "product": "Pre-Trade Lens Demo4",
    "sourceArchive": "Demo4_clean.zip",
    "snapshot": "2026-09-30",
    "sourceCheckDate": "2026-10-18",
    "note": "Reference archive data and paraphrases only. No implementation functions. Fictional account, prices, ETF weights and social post. Source disclosures retained as pinned reference content, not independently reverified for this handoff."
  },
  "account": {
    "broker": "Mirae Asset",
    "number": "8830-4821",
    "currency": "USD",
    "asOf": "2026-09-30"
  },
  "total": 250000,
  "positions": [
    {
      "id": "VOO",
      "name": "Vanguard S&P 500 ETF",
      "kind": "equity",
      "qty": 125,
      "price": 560,
      "beta": 1,
      "look": {
        "NVDA": 0.07,
        "AAPL": 0.065,
        "MSFT": 0.065,
        "JPM": 0.015
      },
      "sectors": {
        "IT": 0.32,
        "COMM": 0.09
      },
      "value": 70000
    },
    {
      "id": "QQQ",
      "name": "Invesco QQQ Trust",
      "kind": "equity",
      "qty": 50,
      "price": 600,
      "beta": 1.15,
      "look": {
        "NVDA": 0.09,
        "AAPL": 0.08,
        "MSFT": 0.08
      },
      "sectors": {
        "IT": 0.5,
        "COMM": 0.15
      },
      "value": 30000
    },
    {
      "id": "VXUS",
      "name": "Vanguard Total International Stock ETF",
      "kind": "equity",
      "qty": 336,
      "price": 62.5,
      "beta": 0.85,
      "look": {},
      "sectors": {
        "IT": 0.13
      },
      "value": 21000
    },
    {
      "id": "AAPL",
      "name": "Apple Inc.",
      "kind": "equity",
      "qty": 50,
      "price": 240,
      "beta": 1.2,
      "look": {
        "AAPL": 1
      },
      "sectors": {
        "IT": 1
      },
      "value": 12000
    },
    {
      "id": "MSFT",
      "name": "Microsoft Corp.",
      "kind": "equity",
      "qty": 20,
      "price": 500,
      "beta": 1.1,
      "look": {
        "MSFT": 1
      },
      "sectors": {
        "IT": 1
      },
      "value": 10000
    },
    {
      "id": "JPM",
      "name": "JPMorgan Chase & Co.",
      "kind": "equity",
      "qty": 25,
      "price": 320,
      "beta": 1.1,
      "look": {
        "JPM": 1
      },
      "sectors": {
        "FIN": 1
      },
      "value": 8000
    },
    {
      "id": "IRM",
      "name": "Iron Mountain Inc.",
      "kind": "equity",
      "qty": 180,
      "price": 100,
      "beta": 0.9,
      "look": {
        "IRM": 1
      },
      "sectors": {
        "RE": 1
      },
      "value": 18000
    },
    {
      "id": "BND",
      "name": "Vanguard Total Bond Market ETF",
      "kind": "bond",
      "qty": 500,
      "price": 86,
      "dur": 6,
      "look": {},
      "sectors": {},
      "value": 43000
    },
    {
      "id": "SGOV",
      "name": "iShares 0-3 Month Treasury Bond ETF",
      "kind": "bond",
      "qty": 150,
      "price": 100,
      "dur": 0.1,
      "look": {},
      "sectors": {},
      "value": 15000
    },
    {
      "id": "CASH",
      "name": "Cash (USD)",
      "kind": "cash",
      "qty": null,
      "price": null,
      "value": 23000,
      "look": {},
      "sectors": {}
    }
  ],
  "target": {
    "id": "NVDA",
    "name": "NVIDIA Corp.",
    "kind": "equity",
    "price": 200,
    "beta": 1.8,
    "look": {
      "NVDA": 1
    },
    "sectors": {
      "IT": 1
    }
  },
  "companies": {
    "NVDA": "NVIDIA",
    "AAPL": "Apple",
    "MSFT": "Microsoft",
    "JPM": "JPMorgan",
    "IRM": "Iron Mountain"
  },
  "defaults": {
    "issuerPct": 8,
    "techPct": 35,
    "eqMin": 60,
    "eqMax": 75,
    "fiMin": 20,
    "fiMax": 30
  },
  "irm": {
    "facts": {
      "period": "FY2025",
      "dataCenterK": 803429,
      "revenueK": 6901737,
      "checkedAt": "2026-10-18"
    },
    "share": 0.11640968063546901,
    "document": {
      "name": "Iron Mountain FY2025 annual report (SEC)",
      "period": "Fiscal year ended 2025-12-31",
      "url": "https://www.sec.gov/Archives/edgar/data/1020569/000102056926000024/irm_2025annualreport.pdf",
      "pdf": "https://www.sec.gov/Archives/edgar/data/1020569/000102056926000024/irm_2025annualreport.pdf",
      "checked": "FY2025 annual figures; they do not describe the 2026 revenue mix or share-price risk"
    },
    "excerpts": [
      {
        "loc": "Note 10 · PDF pp. 120–121 (printed pp. 114–115)",
        "page": 121,
        "type": "fact",
        "text": "",
        "paraphrase": "Global Data Center is a separate reportable segment; FY2025 segment revenue $803,429 thousand, consolidated revenue $6,901,737 thousand."
      },
      {
        "loc": "Note 10 · PDF p. 121 (printed p. 115)",
        "page": 121,
        "type": "fact",
        "text": "",
        "paraphrase": "Same-year division gives ~11.64%. Calculated by this tool; a revenue share, not an asset or share-price-risk share."
      },
      {
        "loc": "Item 1A · PDF p. 19 (printed p. 13)",
        "page": 19,
        "type": "risk",
        "text": "",
        "paraphrase": "Expansion needs up-front capital; construction, power, financing and changes in demand could affect returns."
      }
    ],
    "known": [
      "Formally still classified as a real estate REIT",
      "Data centers were about 11.64% of FY2025 revenue, from the same segment table",
      "It has a data center business; that does not mean its share price moves with NVIDIA’s"
    ],
    "unknown": [
      "An annual revenue share can’t be converted into share-price sensitivity",
      "The revenue mix may keep changing in 2026 and later",
      "How much of the data center business is AI-related has no verifiable split"
    ],
    "bases": [
      {
        "id": "formal",
        "label": "Keep the formal classification",
        "share": 0,
        "kind": "Formal classification",
        "basis": "Formally real estate; Iron Mountain is not counted in the IT check"
      },
      {
        "id": "revenue",
        "label": "Estimate with the FY2025 revenue share (~11.6%)",
        "share": 0.11640968063546901,
        "kind": "Annual revenue proxy · sensitivity case",
        "basis": "FY2025: $803.429M ÷ $6,901.737M. A sensitivity proxy you choose to use, not a measured risk exposure"
      },
      {
        "id": "custom",
        "label": "Custom assumption",
        "share": null,
        "kind": "Your assumption · sensitivity case",
        "basis": "Not based on any disclosure; only tests how a different assumption affects the same trade"
      }
    ]
  },
  "content": {
    "sample": {
      "author": "@ChipsAndCharts",
      "note": "fictional account and post",
      "date": "2026-10-15",
      "text": "NVDA is still a buy. Data centers already make up about 90% of its revenue. Big customers are scrambling to buy GPUs for AI infrastructure. This demand will last at least another three years. Gross margins above 70% prove it has pricing power. Any pullback is a buying opportunity.",
      "textZh": "NVDA 仍然值得买入。数据中心已经占到其营收的约 90%。大客户正在抢购 GPU 用于 AI 基础设施。这一需求至少还会持续三年。高于 70% 的毛利率证明其具备定价权。任何回调都是买入机会。"
    },
    "statements": [
      {
        "id": "s1",
        "quote": "Data centers already make up about 90% of its revenue",
        "quoteZh": "数据中心已经占到其营收的约 90%",
        "nature": "fact",
        "verdict": "direct",
        "found": "Data centers were ~92.5% of revenue this quarter, supporting “about 90%”.",
        "evidence": [
          {
            "doc": "PR",
            "loc": "Q2 Fiscal 2027 Summary / Data Center",
            "type": "fact",
            "paraphrase": "The release reports quarterly revenue of about $96.2B and data center revenue of about $89.0B."
          },
          {
            "doc": "Q",
            "loc": "PDF p. 24 · Revenue by Market Platform",
            "page": 24,
            "type": "fact",
            "paraphrase": "$89,023M ÷ $96,221M ≈ 92.5%. The ratio is calculated by this tool; it is not a sentence from the filing."
          }
        ],
        "gaps": [
          "It covers one quarter only, and data center revenue is not all AI revenue."
        ],
        "explain": "The figure has a source; the future share is unknown."
      },
      {
        "id": "s2",
        "quote": "Big customers are scrambling to buy GPUs for AI infrastructure",
        "quoteZh": "大客户正在抢购 GPU 用于 AI 基础设施",
        "nature": "mixed",
        "verdict": "partial",
        "found": "Concentration and “exceptionally strong” demand are disclosed. But some customers need NVIDIA guarantees to expand. “Scrambling” isn’t shown.",
        "evidence": [
          {
            "doc": "Q",
            "loc": "PDF p. 23 · Customer concentration",
            "page": 23,
            "type": "fact",
            "paraphrase": "One direct customer accounted for 16% of revenue this quarter; the company flags customer concentration. (Quarterly figure; not to be mixed with six-month data.)"
          },
          {
            "doc": "PR",
            "loc": "CEO comment",
            "type": "mgmt",
            "text": "demand is accelerating",
            "paraphrase": "Management says demand is accelerating. This is management’s view."
          },
          {
            "doc": "CFO",
            "loc": "Additional Commitments / PDF p. 3",
            "page": 3,
            "type": "mgmt",
            "paraphrase": "Management describes demand for AI infrastructure from AI cloud providers and model developers as exceptionally strong. This is management’s judgement, not an independent measure of demand."
          },
          {
            "doc": "CFO",
            "loc": "Additional Commitments, Guarantees / PDF pp. 3–4",
            "page": 3,
            "type": "risk",
            "paraphrase": "The same section says many customers are expanding faster than their balance sheets and long-term credit can support, so NVIDIA provides land, power and facility arrangements and guarantees. Maximum guarantee exposure is about $108.5B, including the SB Energy $105B cap that takes effect in stages; this is not a loss already incurred. (Contrary information.)"
          }
        ],
        "gaps": [
          "Customer concentration does not prove demand exceeds supply.",
          "The passages checked do not quantify order backlogs or delivery times.",
          "Some build-outs rely on NVIDIA’s credit support; strong demand does not mean customers can pay on their own."
        ],
        "explain": "Reported facts, management judgement and the poster’s wording are kept apart. The same documents contain statements that support demand and caveats about customer credit."
      },
      {
        "id": "s3",
        "quote": "This demand will last at least another three years",
        "quoteZh": "这一需求至少还会持续三年",
        "nature": "inference",
        "verdict": "partial",
        "found": "Management expects multi-year demand and has commitments to FY2029 — expectations, not proof. Formal guidance covers one quarter.",
        "evidence": [
          {
            "doc": "PR",
            "loc": "Outlook",
            "type": "mgmt",
            "paraphrase": "The company guides next-quarter revenue to $108.0B ±2%. This is not a guarantee of three years of demand."
          },
          {
            "doc": "CFO",
            "loc": "Commitments / PDF p. 3",
            "page": 3,
            "type": "mgmt",
            "paraphrase": "Management says it has secured key components from suppliers to meet demand over the next several years; supply and capacity commitments rose from $119B to $279B and run by fiscal year to FY2029 and beyond. These are the company’s expectations and commitments."
          },
          {
            "doc": "Q",
            "loc": "PDF p. 25 · Forward-Looking Statements",
            "page": 25,
            "type": "risk",
            "paraphrase": "The company warns that forward-looking statements are uncertain and actual results may differ."
          }
        ],
        "gaps": [
          "Management expectations and purchase commitments are not actual demand; if demand falls short, the commitments are themselves a risk.",
          "Only the documents and passages listed here were checked. The earnings-call transcript was not, and no claim is made to cover every official document."
        ],
        "explain": "The official documents include management expectations that point this way and warnings about uncertainty; none of them can prove demand will last three years."
      },
      {
        "id": "s4",
        "quote": "Gross margins above 70% prove it has pricing power",
        "quoteZh": "高于 70% 的毛利率证明其具备定价权",
        "nature": "mixed",
        "verdict": "partial",
        "found": "75.0% is sourced. Pricing power is an inference, and next-quarter guidance is lower (~74.0%).",
        "evidence": [
          {
            "doc": "PR",
            "loc": "GAAP summary",
            "type": "fact",
            "paraphrase": "GAAP gross margin 75.0% versus 72.4% a year earlier; both are quarterly GAAP figures."
          },
          {
            "doc": "Q",
            "loc": "PDF p. 30 · Gross Profit and Gross Margin",
            "page": 30,
            "type": "mgmt",
            "paraphrase": "The company attributes the improvement to its Blackwell Ultra product mix; it does not quantify pricing power."
          },
          {
            "doc": "CFO",
            "loc": "Outlook / PDF p. 5",
            "page": 5,
            "type": "mgmt",
            "paraphrase": "The company guides next-quarter gross margin to 74.0% ±0.5 percentage points, below this quarter’s 75.0%. This is a management expectation and cuts against the claim."
          }
        ],
        "gaps": [
          "Margins also depend on product mix and costs; their level alone does not show pricing power.",
          "Next-quarter margin guidance is below this quarter, so “high margins = lasting pricing power” lacks support."
        ],
        "explain": "The facts support the number; the explanation of cause would need separate checking."
      }
    ],
    "documents": {
      "PR": {
        "name": "NVIDIA Q2 FY2027 earnings release",
        "date": "2026-08-26",
        "period": "quarter ended 2026-07-26",
        "scope": "Web page · GAAP / Outlook",
        "url": "https://investor.nvidia.com/news/press-release-details/2026/NVIDIA-Announces-Financial-Results-for-Second-Quarter-Fiscal-2027/"
      },
      "Q": {
        "name": "NVIDIA Q2 FY2027 10-Q",
        "date": "2026-08-27",
        "period": "quarter ended 2026-07-26",
        "scope": "PDF · 61 pages",
        "url": "https://investor.nvidia.com/files/doc_financials/2027/NVDA-2027-Q2-10Q-Final-including-exhibits.pdf"
      },
      "CFO": {
        "name": "NVIDIA Q2 FY2027 CFO Commentary",
        "date": "2026-08-26",
        "period": "quarter ended 2026-07-26",
        "scope": "PDF · 9 pages · written management commentary",
        "url": "https://investor.nvidia.com/files/doc_financials/2027/Q227/Q2FY27-CFO-Commentary.pdf"
      }
    },
    "notChecked": [
      {
        "quote": "Any pullback is a buying opportunity",
        "why": "Valuation and timing aren’t checked.",
        "quoteZh": "任何回调都是买入机会"
      }
    ],
    "answer": {
      "question": "The post asks: is NVDA still a buy?",
      "text": "The numbers hold: data centers ~92.5% of revenue, GAAP gross margin 75.0%. “Three more years” rests on management expectations and commitments, not a guarantee. “Scrambling” and “pricing power” are interpretations, and the filings show counterpoints (customer guarantees; lower margin guidance). Still a buy? That depends on valuation, which isn’t checked here, and on your portfolio — see ② Portfolio impact.",
      "note": "The overall answer is pre-scripted text, not generated live",
      "questionZh": "帖子要问的是：NVDA 是否仍然值得买入？"
    },
    "retrieval": {
      "docs": [
        "PR",
        "Q",
        "CFO"
      ],
      "passages": 12,
      "checkedAt": "2026-10-18",
      "mode": "Preset evidence matching · not a live search"
    },
    "sectorNames": {
      "IT": "Information technology",
      "COMM": "Communication services",
      "FIN": "Financials",
      "RE": "Real estate"
    },
    "positionText": {
      "VOO": {
        "name": "Vanguard S&P 500 ETF",
        "type": "Stock ETF",
        "why": "Core holding; a US large-cap index fund bought monthly"
      },
      "QQQ": {
        "name": "Invesco QQQ Trust",
        "type": "Stock ETF",
        "why": "A Nasdaq-100 index fund added to a few years ago"
      },
      "VXUS": {
        "name": "Vanguard Total International Stock ETF",
        "type": "Stock ETF",
        "why": "Diversification outside the US"
      },
      "AAPL": {
        "name": "Apple Inc.",
        "type": "Stock",
        "why": "A company you know; bought a few years ago"
      },
      "MSFT": {
        "name": "Microsoft Corp.",
        "type": "Stock",
        "why": "A company you know; bought a few years ago"
      },
      "JPM": {
        "name": "JPMorgan Chase & Co.",
        "type": "Stock",
        "why": "Bought for dividends"
      },
      "IRM": {
        "name": "Iron Mountain Inc.",
        "type": "Stock · REIT",
        "why": "A real estate trust (records storage) bought for steady dividends"
      },
      "BND": {
        "name": "Vanguard Total Bond Market ETF",
        "type": "Bond ETF",
        "why": "To reduce portfolio volatility"
      },
      "SGOV": {
        "name": "iShares 0-3 Month Treasury Bond ETF",
        "type": "Short-term Treasury ETF",
        "why": "Short-term reserve"
      },
      "CASH": {
        "name": "Cash (USD)",
        "type": "Cash",
        "why": "Recently deposited savings"
      }
    },
    "targetText": {
      "name": "NVIDIA Corp.",
      "type": "Stock",
      "why": "The stock you are considering"
    },
    "relationship": [
      {
        "id": "data-center",
        "label": "AI / data centers",
        "limitKey": "techPct",
        "reviewAction": "go-link",
        "members": [
          {
            "company": "NVDA",
            "sector": "Information technology",
            "method": "issuer"
          },
          {
            "company": "IRM",
            "sector": "Real estate",
            "method": "position-share",
            "reviewKey": "link"
          }
        ],
        "coverage": "Only the chosen Iron Mountain share was assessed; data center activity at other non-tech companies was not checked. This is not your portfolio’s full AI risk.",
        "basis": "NVIDIA is information technology and counts in full; Iron Mountain is added to the IT check at the adopted share (historical revenue proxy or your assumption). Its formal sector does not change."
      }
    ]
  }
};
})(typeof window !== 'undefined' ? window : globalThis);
