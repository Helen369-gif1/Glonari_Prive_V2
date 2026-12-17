# Content Audit — Members (/member), v0.3

Дата: 2026-12-17 · Источник: `page-content.json` (страница member, 13 секций) · Страница: `06_WEBSITE/site/member.html`
Инструмент: `06_WEBSITE/tools/qa_member.mjs` (Node + Edge через CDP; Playwright не установлен).
Метод: склейка текста блоков `[data-src=body]` секции сравнивается с исходным абзацем (все предложения через пробел) после нормализации пробелов. Абзацы разбиты на блоки без изменения слов и порядка. MEMBER-11: первая фраза разбита на три пункта по «;» (слова и порядок прежние). MEMBER-12: исходные «→» заменены оформлением, сверка идёт по шагам. MEMBER-07: «Illustrative experience:» — часть исходной фразы (выделено шрифтом).
Цели ссылок: JSON `/finance?mode=member`, `/estate-management`, `/digital-banker`, `/finance?mode=financing`, `/consultation?interest=member` ↔ те же имена .html (digital-banker и consultation ещё не собраны). CTA: «Request a Private Member Consultation» только в MEMBER-13.
Доступ по JSON: **Public**.

**Итог: PASS (0 расхождений, 66 проверок)**

| Статус | Проверка |
|---|---|
| PASS | Порядок секций: MEMBER-01, MEMBER-02, MEMBER-03, MEMBER-04, MEMBER-05, MEMBER-06, MEMBER-07, MEMBER-08, MEMBER-09, MEMBER-10, MEMBER-11, MEMBER-12, MEMBER-13 |
| PASS | Ровно один H1 на странице (MEMBER-01) |
| PASS | MEMBER-01 headline: «Own Your Wealth. Experience Your Home.» |
| PASS | MEMBER-01 body: склейка блоков [data-src=body] (2 шт.) = исходный абзац (все предложения, исходный порядок) |
| PASS | MEMBER-01 links: нет |
| PASS | MEMBER-01: CTA нет |
| PASS | MEMBER-02 headline: «The Home You Want. A Different Capital Decision.» |
| PASS | MEMBER-02 body: склейка блоков [data-src=body] (4 шт.) = исходный абзац (все предложения, исходный порядок) |
| PASS | MEMBER-02 links: нет |
| PASS | MEMBER-02: CTA нет |
| PASS | MEMBER-03 headline: «Two Relationships. One Experience.» |
| PASS | MEMBER-03 body: склейка блоков [data-src=body] (4 шт.) = исходный абзац (все предложения, исходный порядок) |
| PASS | MEMBER-03 links: нет |
| PASS | MEMBER-03: CTA нет |
| PASS | MEMBER-04 headline: «Know What You Pay. Know What You Own.» |
| PASS | MEMBER-04 body: склейка блоков [data-src=body] (6 шт.) = исходный абзац (все предложения, исходный порядок) |
| PASS | MEMBER-04 links: «Explore Your Financial Experience» → finance.html?mode=member |
| PASS | MEMBER-04: CTA нет |
| PASS | MEMBER-05 headline: «A Home of This Caliber Deserves More Than a Concierge.» |
| PASS | MEMBER-05 body: склейка блоков [data-src=body] (3 шт.) = исходный абзац (все предложения, исходный порядок) |
| PASS | MEMBER-05 links: нет |
| PASS | MEMBER-05: CTA нет |
| PASS | MEMBER-06 headline: «One Intelligent Point of Coordination.» |
| PASS | MEMBER-06 body: склейка блоков [data-src=body] (4 шт.) = исходный абзац (все предложения, исходный порядок) |
| PASS | MEMBER-06 links: нет |
| PASS | MEMBER-06: CTA нет |
| PASS | MEMBER-07 headline: «Imagine a Week Without the Administrative Burden.» |
| PASS | MEMBER-07 body: склейка блоков [data-src=body] (3 шт.) = исходный абзац (все предложения, исходный порядок) |
| PASS | MEMBER-07 links: нет |
| PASS | MEMBER-07: CTA нет |
| PASS | MEMBER-08 headline: «A Management Experience Built Around Your Preferences.» |
| PASS | MEMBER-08 body: склейка блоков [data-src=body] (4 шт.) = исходный абзац (все предложения, исходный порядок) |
| PASS | MEMBER-08 links: нет |
| PASS | MEMBER-08: CTA нет |
| PASS | MEMBER-09 headline: «Your Home Fee Reflects a Higher Level of Care.» |
| PASS | MEMBER-09 body: склейка блоков [data-src=body] (4 шт.) = исходный абзац (все предложения, исходный порядок) |
| PASS | MEMBER-09 links: «Explore Estate Management» → estate-management.html |
| PASS | MEMBER-09: CTA нет |
| PASS | MEMBER-10 headline: «Your Global Reserve. Your Investment Position.» |
| PASS | MEMBER-10 body: склейка блоков [data-src=body] (4 шт.) = исходный абзац (все предложения, исходный порядок) |
| PASS | MEMBER-10 links: «Discover Digital Banker» → digital-banker.html |
| PASS | MEMBER-10: CTA нет |
| PASS | MEMBER-11 headline: «Choose How You Fund Your Lifestyle.» |
| PASS | MEMBER-11 body: склейка блоков [data-src=body] (6 шт.) = исходный абзац (все предложения, исходный порядок) |
| PASS | MEMBER-11 links: «Compare Funding Approaches» → finance.html?mode=financing |
| PASS | MEMBER-11: CTA нет |
| PASS | MEMBER-12 headline: «Your Privé Member Journey.» |
| PASS | MEMBER-12 body: 6 шагов (стрелки «→» заменены оформлением) + заключительная фраза; склейка через « → » = исходный абзац дословно |
| PASS | MEMBER-12 links: нет |
| PASS | MEMBER-12: CTA нет |
| PASS | MEMBER-13 headline: «Enjoy the Home. Keep the Bigger Picture in View.» |
| PASS | MEMBER-13 body: склейка блоков [data-src=body] (1 шт.) = исходный абзац (все предложения, исходный порядок) |
| PASS | MEMBER-13 links: нет |
| PASS | MEMBER-13 CTA = primary_cta «Request a Private Member Consultation» → consultation.html?interest=member |
| PASS | Служебное поле «Design:» не выведено |
| PASS | Служебное поле «Source:» не выведено |
| PASS | Служебное поле «Acceptance:» не выведено |
| PASS | Служебное поле «Access:» не выведено |
| PASS | Служебное поле «Copy approved direction» не выведено |
| PASS | Все headline и каждое предложение body из JSON присутствуют в тексте страницы (innerText, после прокрутки) |
| PASS | <title> = «Members» |
| PASS | Вопросы Gia (панель и две кнопки MEMBER-05) = gia_questions «What does Gia do for my estate? How much do I commit and pay?» |
| PASS | Alt: все фото декоративные (пустой alt), кроме портрета Gia (alt «Gia»); всего img: 19 |
| PASS | Строка «Members» над H1 = название страницы (aria-hidden) |
| PASS | meta robots: «noindex, nofollow» (локальная сборка, до публикации) |
| PASS | Цифры в схемах MEMBER-02/04/10 (из текста заказчика + предложенные $100.00 и 80,000 акций — на утверждение) |

## Служебные элементы вне JSON (не контент-копия)
Строка «Members» над H1 (aria-hidden), подписи «Illustrative imagery», подписи схем и инструмента (MEMBER-02: «Home value», «Illustrative GPA position (40%)», «Remaining of the original $20M», «Illustrative example, not an offer»; MEMBER-04: «Make it personal.», «Illustrative Home value ($)», «Illustrative GPA qualification (%)», «What you pay…», «What you own…», «Open complete comparison», примечание; MEMBER-07: «Your request / Gia coordinates / Estate Manager»; MEMBER-08: «Access / Spending approvals / Preferences»; MEMBER-10: карточка Digital Banker / Global Reserve, $8,000,000, 80,000 акций, $100.00, долг $0, $8.0M, «Dec 31, 2026 · illustrative date»), большие «$20M» и «8.5%» (оформление), тексты шапки, подвала, индекса и панели Gia.
**Требуют утверждения заказчиком (не утверждены):** перечисленные подписи и числа карточки MEMBER-10 (80,000 акций, $100.00, дата), тёмная секция MEMBER-10, стрелки MEMBER-12 (оформление), разбиение фразы MEMBER-11.
