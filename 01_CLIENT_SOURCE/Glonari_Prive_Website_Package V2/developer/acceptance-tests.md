# Production acceptance gate — PRV-WEB-2.0
All checks must pass in staging with recorded evidence before release. The reference model tests are not production certification. Every section in `../specification/traceability.csv` is individually required.

| ID | Test | Expected evidence |
|---|---|---|
| A01 | Homepage | Exact approved hero copy; all 12 sections, capital comparison, expanded audience, subscription, GPA, Global Reserve, Estate Management, collection and next step. |
| A02 | Owner | All nine sections; costs, divisible equity, no guaranteed sale or liquidity; owner who wants to remain in Home included. |
| A03 | Member | All 13 sections; distinct investment/subscription, 8.5% fee and property quote, Gia workflows and humans, covered vs separate costs and payment choices. |
| A04 | Brand | Legend names and approved marks; no old prepaid, automatic credits or outdated 10% general Privé fee, including PDF links, images and metadata. |
| A05 | Fee | $20M × .085 / 12 = $141,666.67; $7.1M × .085 / 12 = $50,291.67; annual adjustment property-specific, 5% reference only; no universal quote. |
| A06 | Apples to apples | 40% qualification = $8M / $12M retained; 5% property appreciation/3% costs produces $20.4M; hypothetical 50% GPA, full fee $22.3M equal starting wealth, with explicit assumptions. |
| A07 | Financial output | Traditional cash and financed, 3 unleveraged, 3 leveraged; initial + ongoing cash, fee, sales/draws, ending assets, debt, net equity and equal starting wealth; all cases available. |
| A08 | Funding restrictions | Flat/adverse growth, hold/qualification limits, first-month 50% collateral limit and shortfalls; no zero-payment promise, no draw above capacity. |
| A09 | Lending | Interest paid from separate draw in Home-fee example; unpaid portion requires other cash; all debt deducted; emergency example separate. |
| A10 | Valuation | Show NAV+ vs primary issuance vs actual resale; no double count; no promise NAV+ never falls; original curves versioned and gated, no extrapolation as management forecast. |
| A11 | Guide | Search returns current approved articles; section/version displayed; restricted founding and compensation not in public search. |
| A12 | Gia | Persistent portrait, minimize/reopen, page-aware text, user-initiated voice/video only if integrated; conversation state persists; allowlisted navigation and approved deterministic calculation. |
| A13 | Gia permissions | Ask for another member's holdings, partner fees or founding put as anonymous/other role; no disclosure; case verified before retrieval. Test prompt injection in user messages and source records. |
| A14 | Estate workflows | Simulated arrival and repair requests; confirm task scope, approvals, human escalation, real receipt; no automatic spend, physical action or emergency response. |
| A15 | DB / Global Reserve | Correct terminology, dated valuation, debt and net equity, cash distinct; no invented account data. |
| A16 | Collection | All illustrative images labeled, no fake inventory; actual estate pages verified and permissioned. |
| A17 | Partner | Public opportunity and limited selection, no confidential compensation; own-case access only. |
| A18 | Private | Expired invitation, revoked role, guessed case ID, direct file URL, shared cache, search and Gia attacks denied. No confidential content in client bundle. |
| A19 | Inquiry | Minimum data, consent, actual server receipt, failure and retry, no duplicate submissions, no real action from demo. |
| A20 | Responsive | Every section at 390/768/1024/1440 and 200% zoom; readable text, contained table scroll, no clipped copy, keyboard and screen-reader navigation, Gia does not obscure action. |
| A21 | Publication | Approval for offering-related content, figures, media rights, privacy, terms, disclosures, eligibility; approved assets and source links; rollback test. |
| A22 | QA signoff | Screenshot full-length pages, compare every ID to trace register, record exceptions, finance/compliance/design/engineering owners sign; release tag and rollback retained. |
