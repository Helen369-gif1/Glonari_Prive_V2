# Content Audit — Property Owners (/owner), v0.1

Дата: 2026-12-17 · Источник: `page-content.json` (страница owner, 9 секций) · Страница: `06_WEBSITE/site/owner.html`
Инструмент: `06_WEBSITE/tools/qa_owner.mjs` (Node + Edge через CDP; Playwright не установлен).
Метод: склейка текста блоков `[data-src=body]` секции сравнивается с исходным абзацем (все предложения через пробел) после нормализации пробелов. Абзацы разбиты на предложения и группы без изменения слов и порядка (визуальное распределение). В OWNER-08 исходные «→» заменены оформлением (стрелки CSS между пунктами), сверка идёт по этапам.
Цели ссылок: JSON `/wealth`, `/finance?mode=owner`, `/consultation?interest=owner` ↔ `wealth.html`, `finance.html?mode=owner`, `consultation.html?interest=owner` (wealth и consultation ещё не собраны). CTA: «Request a Confidential Property Evaluation» только в OWNER-09.
Доступ по JSON: **Public**, OWNER-07 помечен «Controlled projection block»; статус «Copy approved direction; publication review required».

**Итог: PASS (0 расхождений, 55 проверок)**

| Статус | Проверка |
|---|---|
| PASS | Порядок секций: OWNER-01, OWNER-02, OWNER-03, OWNER-04, OWNER-05, OWNER-06, OWNER-07, OWNER-08, OWNER-09 |
| PASS | Ровно один H1 на странице (OWNER-01) |
| PASS | OWNER-01 headline: «Reposition Your Wealth.» |
| PASS | OWNER-01 body: склейка блоков [data-src=body] (1 шт.) = исходный абзац (все предложения, исходный порядок) |
| PASS | OWNER-01 links: нет |
| PASS | OWNER-01: CTA нет |
| PASS | OWNER-02 headline: «The Cost of Waiting.» |
| PASS | OWNER-02 body: склейка блоков [data-src=body] (3 шт.) = исходный абзац (все предложения, исходный порядок) |
| PASS | OWNER-02 links: нет |
| PASS | OWNER-02: CTA нет |
| PASS | OWNER-03 headline: «An Exceptional Property Deserves a Larger Audience.» |
| PASS | OWNER-03 body: склейка блоков [data-src=body] (3 шт.) = исходный абзац (все предложения, исходный порядок) |
| PASS | OWNER-03 links: нет |
| PASS | OWNER-03: CTA нет |
| PASS | OWNER-04 headline: «From One Title to Divisible Equity.» |
| PASS | OWNER-04 body: склейка блоков [data-src=body] (2 шт.) = исходный абзац (все предложения, исходный порядок) |
| PASS | OWNER-04 links: нет |
| PASS | OWNER-04: CTA нет |
| PASS | OWNER-05 headline: «How Your Wealth May Grow.» |
| PASS | OWNER-05 body: склейка блоков [data-src=body] (2 шт.) = исходный абзац (все предложения, исходный порядок) |
| PASS | OWNER-05 links: «Understand GPA and NAV+» → wealth.html |
| PASS | OWNER-05: CTA нет |
| PASS | OWNER-06 headline: «Access Portions Rather Than Sell Everything.» |
| PASS | OWNER-06 body: склейка блоков [data-src=body] (4 шт.) = исходный абзац (все предложения, исходный порядок) |
| PASS | OWNER-06 links: нет |
| PASS | OWNER-06: CTA нет |
| PASS | OWNER-07 headline: «See Your Complete Financial Picture.» |
| PASS | OWNER-07 body: склейка блоков [data-src=body] (4 шт.) = исходный абзац (все предложения, исходный порядок) |
| PASS | OWNER-07 links: «Compare Your Property» → finance.html?mode=owner |
| PASS | OWNER-07: CTA нет |
| PASS | OWNER-08 headline: «Your Owner Journey.» |
| PASS | OWNER-08 body: 5 этапов (стрелки «→» заменены оформлением между пунктами) + 2 предложения; склейка этапов через « → » и предложений = исходный абзац дословно |
| PASS | OWNER-08 links: нет |
| PASS | OWNER-08: CTA нет |
| PASS | OWNER-09 headline: «A Different Way to Move Forward.» |
| PASS | OWNER-09 body: склейка блоков [data-src=body] (1 шт.) = исходный абзац (все предложения, исходный порядок) |
| PASS | OWNER-09 links: нет |
| PASS | OWNER-09 CTA = primary_cta «Request a Confidential Property Evaluation» → consultation.html?interest=owner |
| PASS | Служебное поле «Design:» не выведено |
| PASS | Служебное поле «Source:» не выведено |
| PASS | Служебное поле «Acceptance:» не выведено |
| PASS | Служебное поле «Access:» не выведено |
| PASS | Служебное поле «Copy approved direction» не выведено |
| PASS | Служебное поле «Controlled projection» не выведено |
| PASS | Все headline и каждое предложение body из JSON присутствуют в тексте страницы (innerText, после прокрутки; OWNER-08 по этапам) |
| PASS | <title> = «Property Owners» |
| PASS | Цифры-номера (12 элементов data-n) только в CSS: textContent пусто, aria-hidden |
| PASS | Вопросы Gia = gia_questions «Why would someone enjoy my property if it has not sold? Can I transfer my property for GPA?» (две кнопки) |
| PASS | Подписи: «Illustrative imagery» ×2 + подпись схемы затрат |
| PASS | Фото декоративные: alt пустой, обёртки aria-hidden (5 слотов) |
| PASS | Строка «Property Owners» над H1 = название страницы (aria-hidden) |
| PASS | meta robots: «noindex, nofollow» (локальная сборка, до публикации) |
| PASS | OWNER-05: подписи цикла — только четыре элемента из текста заказчика (property assets, contracted Home revenue, operating performance, reinvestment), в тексте SVG и в списке для телефона; внутри узлов 1–4 |
| PASS | Схемы и цикл без добавленных обещаний роста/доходности |
| PASS | Цифры в схемах OWNER-02/04/07 только из текста заказчика ($20M, 3%, $600,000, $50,000, 200,000 акций, $20.4M, $30M) |

## Служебные элементы вне JSON (не контент-копия)
Строка «Property Owners» над H1 (aria-hidden), подписи фото «Illustrative imagery», подписи схем (ledger «Illustrative debt-free estate», «Each year», «Each month», «Illustrative cumulative carrying expense, month by month. Not a forecast.», «Potential Privé audience», «Traditional buyers», «Conceptual illustration — not market-size data», «One title», «200,000 GPA shares (each block is an illustrative 1,000 shares)», подписи полос OWNER-07 и «One scale starting at zero…»), цифры-номера (CSS), тексты шапки, подвала, индекса и панели Gia (две кнопки из `gia_questions`, ответ — статус «Live conversation, voice and video require integration.»).
Требуют утверждения заказчиком: подписи схем (авторские по смыслу текста), цифры в OWNER-02/04/07 (только из текста заказчика; «Investment illustrations require publication approval»; OWNER-07 в JSON — «Controlled projection block»), цикл OWNER-05 из четырёх названных в тексте элементов вместо «шести этапов с подписанными стрелками», стрелки OWNER-08 (оформление), два тёмных экрана (OWNER-01, OWNER-09).
