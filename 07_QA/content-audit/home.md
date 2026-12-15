# Content Audit — Home (/)

Дата: 2026-12-15 · Источник: `page-content.json` (страница home, 12 секций) · Страница: `06_WEBSITE/site/index.html`
Инструмент: `06_WEBSITE/tools/qa_home.mjs` (Node + Edge через CDP; Playwright не установлен).
Цели ссылок: JSON `/owner` ↔ `owner.html` (страницы пока не собраны).

**Итог: PASS (0 расхождений)**

| Статус | Проверка |
|---|---|
| PASS | Порядок секций: HOME-01, HOME-02, HOME-03, HOME-04, HOME-05, HOME-06, HOME-07, HOME-08, HOME-09, HOME-10, HOME-11, HOME-12 |
| PASS | Ровно один H1 на странице |
| PASS | HOME-01 headline: «Exceptional Living. Intelligent Wealth.» |
| PASS | HOME-01 body (2 абз.) дословно и в порядке |
| PASS | HOME-01 links: Explore the Owner Opportunity → owner.html; Explore the Member Experience → member.html |
| PASS | HOME-02 headline: «One Program. Two Distinct Opportunities.» |
| PASS | HOME-02 body (2 абз.) дословно и в порядке |
| PASS | HOME-02 links: Property Owners → owner.html; Members → member.html |
| PASS | HOME-03 headline: «Why Commit Everything to One Address?» |
| PASS | HOME-03 body (1 абз.) дословно и в порядке |
| PASS | HOME-03 links: Explore Your Financial Experience → finance.html |
| PASS | HOME-04 headline: «The Property May Not Be the Problem. The Financial Commitment May Be.» |
| PASS | HOME-04 body (1 абз.) дословно и в порядке |
| PASS | HOME-04 links: Explore the Owner Opportunity → owner.html |
| PASS | HOME-05 headline: «A More Intelligent Financial Experience.» |
| PASS | HOME-05 body (1 абз.) дословно и в порядке |
| PASS | HOME-05 links: Explore the Financial Experience → finance.html |
| PASS | HOME-06 headline: «Assets Generate Income. Income Acquires Assets.» |
| PASS | HOME-06 body (1 абз.) дословно и в порядке |
| PASS | HOME-06 links: Understand Your Wealth → wealth.html |
| PASS | HOME-07 headline: «Your Home. Your Subscription.» |
| PASS | HOME-07 body (1 абз.) дословно и в порядке |
| PASS | HOME-07 links: Discover the Member Experience → member.html |
| PASS | HOME-08 headline: «Your Wealth, In View.» |
| PASS | HOME-08 body (1 абз.) дословно и в порядке |
| PASS | HOME-08 links: Discover Global Reserve → digital-banker.html |
| PASS | HOME-09 headline: «Enjoy Your Estate. Leave the Management to Us.» |
| PASS | HOME-09 body (1 абз.) дословно и в порядке |
| PASS | HOME-09 links: Meet Your Estate Manager → estate-management.html |
| PASS | HOME-10 headline: «The Private Estates Collection» |
| PASS | HOME-10 body (1 абз.) дословно и в порядке |
| PASS | HOME-10 links: Discover the Collection → collection.html |
| PASS | HOME-11 headline: «The Intelligence Behind Your Home.» |
| PASS | HOME-11 body (1 абз.) дословно и в порядке |
| PASS | HOME-11 links: How Privé Works → discover.html |
| PASS | HOME-12 headline: «Your Next Chapter Begins With a Conversation.» |
| PASS | HOME-12 body (1 абз.) дословно и в порядке |
| PASS | HOME-12 links: — |
| PASS | HOME-12 CTA = primary_cta «Request a Private Consultation» → consultation.html |
| PASS | Служебное поле «Design:» не выведено |
| PASS | Служебное поле «Source:» не выведено |
| PASS | Служебное поле «Acceptance:» не выведено |
| PASS | Служебное поле «Access:» не выведено |
| PASS | Служебное поле «Copy approved direction» не выведено |
| PASS | Все headline/body из JSON присутствуют в тексте страницы |
| PASS | <title> = «Discover Privé» |

## Служебные элементы вне JSON (не контент-копия)
Ссылки в main без `data-src`: `Open complete comparison → finance.html?mode=member&value=20000000&personal=8000000&qualification=40`.
Подписи демонстрационных блоков (быстрый расчёт HOME-05, карточка Global Reserve HOME-08, кольца HOME-04, шаги HOME-06/07, подписи карусели HOME-10) взяты из утверждённого прототипа; в JSON их нет (см. DECISIONS P-08, P-10).
