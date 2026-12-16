# Content Audit — Discover Privé (/discover), v0.1

Дата: 2026-12-16 · Источник: `page-content.json` (страница discover, 6 секций) · Страница: `06_WEBSITE/site/discover.html`
Инструмент: `06_WEBSITE/tools/qa_discover.mjs` (Node + Edge через CDP; Playwright не установлен).
Метод: склейка текста блоков `[data-src=body]` секции сравнивается с исходным абзацем (все предложения через пробел) после нормализации пробелов. В DISCOVER-02…05 абзац разбит по предложениям на отдельные блоки без изменения слов и порядка (визуальное распределение, решение п.3 задания).
Цели ссылок: JSON `/owner`, `/member`, `/guide`, `/consultation` ↔ `owner.html`, `member.html`, `guide.html`, `consultation.html` (страницы ещё не собраны). CTA: «Request a Private Consultation» только в DISCOVER-06.
Доступ по JSON: **Public**, статус «Copy approved direction; publication review required».

**Итог: PASS (0 расхождений, 42 проверок)**

| Статус | Проверка |
|---|---|
| PASS | Порядок секций: DISCOVER-01, DISCOVER-02, DISCOVER-03, DISCOVER-04, DISCOVER-05, DISCOVER-06 |
| PASS | Ровно один H1 на странице (DISCOVER-01) |
| PASS | DISCOVER-01 headline: «Where You Live. Where You Invest.» |
| PASS | DISCOVER-01 body: склейка блоков [data-src=body] (1 шт.) = исходный абзац (все предложения, исходный порядок) |
| PASS | DISCOVER-01 links: нет |
| PASS | DISCOVER-01: CTA нет |
| PASS | DISCOVER-02 headline: «Two Ways to Participate.» |
| PASS | DISCOVER-02 body: склейка блоков [data-src=body] (4 шт.) = исходный абзац (все предложения, исходный порядок) |
| PASS | DISCOVER-02 links: «Owner opportunity» → owner.html; «Member experience» → member.html |
| PASS | DISCOVER-02: CTA нет |
| PASS | DISCOVER-03 headline: «From Your Home to Your Experience.» |
| PASS | DISCOVER-03 body: склейка блоков [data-src=body] (3 шт.) = исходный абзац (все предложения, исходный порядок) |
| PASS | DISCOVER-03 links: нет |
| PASS | DISCOVER-03: CTA нет |
| PASS | DISCOVER-04 headline: «The Business Behind the Home.» |
| PASS | DISCOVER-04 body: склейка блоков [data-src=body] (4 шт.) = исходный абзац (все предложения, исходный порядок) |
| PASS | DISCOVER-04 links: нет |
| PASS | DISCOVER-04: CTA нет |
| PASS | DISCOVER-05 headline: «Better Operations. A Broader Economic Foundation.» |
| PASS | DISCOVER-05 body: склейка блоков [data-src=body] (3 шт.) = исходный абзац (все предложения, исходный порядок) |
| PASS | DISCOVER-05 links: нет |
| PASS | DISCOVER-05: CTA нет |
| PASS | DISCOVER-06 headline: «Discover the Relationship That Fits You.» |
| PASS | DISCOVER-06 body: склейка блоков [data-src=body] (1 шт.) = исходный абзац (все предложения, исходный порядок) |
| PASS | DISCOVER-06 links: «Read the Experience Guide» → guide.html |
| PASS | DISCOVER-06 CTA = primary_cta «Request a Private Consultation» → consultation.html |
| PASS | Служебное поле «Design:» не выведено |
| PASS | Служебное поле «Source:» не выведено |
| PASS | Служебное поле «Acceptance:» не выведено |
| PASS | Служебное поле «Access:» не выведено |
| PASS | Служебное поле «Copy approved direction» не выведено |
| PASS | Служебное поле «Publication review» не выведено |
| PASS | Все headline и каждое предложение body из JSON присутствуют в тексте страницы (innerText, после прокрутки) |
| PASS | <title> = «Discover Privé» |
| PASS | Цифры 1–4 (12 декоративных элементов data-n) только в CSS: textContent пусто, aria-hidden |
| PASS | Кольцо DISCOVER-05: только цифры 1,2,3 внутри узлов, подписей и новых слов нет (текст SVG: «1,2,3») |
| PASS | Вопрос в панели Gia = gia_questions «How do the investment and Home subscription fit together?» |
| PASS | Подписи фото: 4 × «Illustrative imagery» |
| PASS | Фото декоративные: alt пустой, обёртки aria-hidden (5 слотов) |
| PASS | Строка «Discover Privé» над H1 = название страницы (aria-hidden, не заголовок) |
| PASS | meta robots: «noindex, nofollow» (локальная сборка, до публикации) |
| PASS | DISCOVER-05: нет добавленных обещаний роста (текст дословный, цикл без подписей) |

## Служебные элементы вне JSON (не контент-копия)
Строка «Discover Privé» над H1 (название страницы, aria-hidden), подписи фото «Illustrative imagery», цифры 1–4 и 1–3 в кольце (CSS/SVG, не в textContent). Тексты шапки, подвала, индекса и панели Gia (вопрос из `gia_questions`, подпись «Live conversation, voice and video require integration.») общие для сайта.
Отклонения от Blueprint для согласования заказчиком: DISCOVER-01 и DISCOVER-06 тёмные (в Blueprint hero/closing тёмные), DISCOVER-02…05 светлые; DISCOVER-05 — цикл из трёх утверждений вместо «шести этапов с подписанными стрелками» (названий этапов в тексте нет, решение 1 задания, ждёт ответа заказчика).
