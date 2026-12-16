# Content Audit — Estate Management (/estate-management)

Дата: 2026-12-16 · Источник: `page-content.json` (страница estate-management, 7 секций) · Страница: `06_WEBSITE/site/estate-management.html`
Инструмент: `06_WEBSITE/tools/qa_estate.mjs` (Node + Edge через CDP; Playwright не установлен).
Метод: склейка текста блоков внутри `[data-src=body]` секции сравнивается с исходным абзацем (все абзацы body через пробел) после нормализации пробелов.
Цель CTA: JSON `/consultation?interest=estate` ↔ `consultation.html?interest=estate` (страница ещё не собрана).

**Итог: PASS (0 расхождений)**

| Статус | Проверка |
|---|---|
| PASS | Порядок секций: ESTATE-MANAGEMENT-01, ESTATE-MANAGEMENT-02, ESTATE-MANAGEMENT-03, ESTATE-MANAGEMENT-04, ESTATE-MANAGEMENT-05, ESTATE-MANAGEMENT-06, ESTATE-MANAGEMENT-07 |
| PASS | Ровно один H1 на странице |
| PASS | ESTATE-MANAGEMENT-01 headline: «Enjoy Your Estate. Leave the Management to Us.» |
| PASS | ESTATE-MANAGEMENT-01 body: склейка блоков [data-src=body] (1 шт.) = исходный абзац после нормализации пробелов |
| PASS | ESTATE-MANAGEMENT-01 links: 0 |
| PASS | ESTATE-MANAGEMENT-01 CTA = primary_cta «Request a Private Estate Consultation» → consultation.html?interest=estate |
| PASS | ESTATE-MANAGEMENT-02 headline: «Meet Your AI-Powered Home and Estate Manager.» |
| PASS | ESTATE-MANAGEMENT-02 body: склейка блоков [data-src=body] (1 шт.) = исходный абзац после нормализации пробелов |
| PASS | ESTATE-MANAGEMENT-02 links: 0 |
| PASS | ESTATE-MANAGEMENT-02: CTA нет |
| PASS | ESTATE-MANAGEMENT-03 headline: «The Work Behind Exceptional Living.» |
| PASS | ESTATE-MANAGEMENT-03 body: склейка блоков [data-src=body] (1 шт.) = исходный абзац после нормализации пробелов |
| PASS | ESTATE-MANAGEMENT-03 links: 0 |
| PASS | ESTATE-MANAGEMENT-03: CTA нет |
| PASS | ESTATE-MANAGEMENT-04 headline: «One Request. A Coordinated Response.» |
| PASS | ESTATE-MANAGEMENT-04 body: склейка блоков [data-src=body] (1 шт.) = исходный абзац после нормализации пробелов |
| PASS | ESTATE-MANAGEMENT-04 links: 0 |
| PASS | ESTATE-MANAGEMENT-04: CTA нет |
| PASS | ESTATE-MANAGEMENT-05 headline: «A Human Team When It Matters.» |
| PASS | ESTATE-MANAGEMENT-05 body: склейка блоков [data-src=body] (1 шт.) = исходный абзац после нормализации пробелов |
| PASS | ESTATE-MANAGEMENT-05 links: 0 |
| PASS | ESTATE-MANAGEMENT-05: CTA нет |
| PASS | ESTATE-MANAGEMENT-06 headline: «A Fee That Reflects the Estate.» |
| PASS | ESTATE-MANAGEMENT-06 body: склейка блоков [data-src=body] (1 шт.) = исходный абзац после нормализации пробелов |
| PASS | ESTATE-MANAGEMENT-06 links: 0 |
| PASS | ESTATE-MANAGEMENT-06: CTA нет |
| PASS | ESTATE-MANAGEMENT-07 headline: «More Time to Enjoy What You Have Built.» |
| PASS | ESTATE-MANAGEMENT-07 body: склейка блоков [data-src=body] (1 шт.) = исходный абзац после нормализации пробелов |
| PASS | ESTATE-MANAGEMENT-07 links: 0 |
| PASS | ESTATE-MANAGEMENT-07 CTA = primary_cta «Request a Private Estate Consultation» → consultation.html?interest=estate |
| PASS | Служебное поле «Design:» не выведено |
| PASS | Служебное поле «Source:» не выведено |
| PASS | Служебное поле «Acceptance:» не выведено |
| PASS | Служебное поле «Access:» не выведено |
| PASS | Служебное поле «Copy approved direction» не выведено |
| PASS | Все headline/body из JSON присутствуют в тексте страницы (innerText) |
| PASS | <title> = «Estate Management» |
| PASS | Гигантская цифра 8.5% не входит в textContent (рисуется CSS из data-n), aria-hidden |
| PASS | Номера EM-03 (1–6) и EM-05 (01–05) только в CSS (data-n), в textContent пусто |
| PASS | EM-04: кавычки цитаты и пометка «Illustrative scenario:» сохранены |
| PASS | Вопрос в панели Gia = gia_questions «Can Gia coordinate my staff, maintenance and guest preparations?» |

## Служебные элементы вне JSON (не контент-копия)
Ссылки в main без `data-src`: нет.
Пометка «Illustrative scenario:» и кавычки цитаты — часть исходного абзаца EM-04 (в body). Номера 1–6, 01–05 и «8.5%» (гигантская цифра) оформительские, рисуются CSS из `data-n`; в исходном тексте 8.5% присутствует в абзаце EM-06. Три точки в шапке окон декоративные (`aria-hidden`). Панель Gia (вопрос из `gia_questions`, подпись «Live conversation, voice and video require integration.») — общий элемент сайта.
