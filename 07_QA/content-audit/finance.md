# Content Audit — Financial Experience (/finance), v0.3

Дата: 2026-12-16 · Источник: `page-content.json` (страница finance, 4 секции) · Страница: `06_WEBSITE/site/finance.html`
Инструмент: `06_WEBSITE/tools/qa_finance.mjs` (Node + Edge через CDP; Playwright не установлен).
Метод: склейка текста блоков внутри `[data-src=body]` секции сравнивается с исходным абзацем (все абзацы body через пробел) после нормализации пробелов. В FINANCE-03 `[data-src=body]` = список из пяти примечаний (по предложению исходного абзаца).
Цель CTA: JSON `/consultation?interest=finance` ↔ `consultation.html?interest=finance` (страница ещё не собрана). CTA присутствует в FINANCE-01 и FINANCE-04.
Доступ по JSON: **Controlled**, статус «Copy approved direction; publication review required». Страница собрана как локальный контролируемый прототип (meta robots noindex); публичный релиз без серверной проверки доступа не допускается (CLAUDE.md, правило 7).

**Итог: PASS (0 расхождений, 35 проверок)**

| Статус | Проверка |
|---|---|
| PASS | Порядок секций: FINANCE-01, FINANCE-02, FINANCE-03, FINANCE-04 |
| PASS | Ровно один H1 на странице (FINANCE-01) |
| PASS | FINANCE-01 headline: «Explore Your Financial Experience.» |
| PASS | FINANCE-01 body: склейка блоков [data-src=body] (1 шт.) = исходный абзац после нормализации пробелов |
| PASS | FINANCE-01 links: 0 |
| PASS | FINANCE-01 CTA = primary_cta «Request a Private Financial Review» → consultation.html?interest=finance |
| PASS | FINANCE-02 headline: «Your Home. Your Numbers.» |
| PASS | FINANCE-02 body: склейка блоков [data-src=body] (1 шт.) = исходный абзац после нормализации пробелов |
| PASS | FINANCE-02 links: 0 |
| PASS | FINANCE-02: CTA нет |
| PASS | FINANCE-03 headline: «Read the Results Correctly.» |
| PASS | FINANCE-03 body: склейка блоков [data-src=body] (1 шт.) = исходный абзац после нормализации пробелов |
| PASS | FINANCE-03 links: 0 |
| PASS | FINANCE-03: CTA нет |
| PASS | FINANCE-04 headline: «Explore an Individual Illustration.» |
| PASS | FINANCE-04 body: склейка блоков [data-src=body] (1 шт.) = исходный абзац после нормализации пробелов |
| PASS | FINANCE-04 links: 0 |
| PASS | FINANCE-04 CTA = primary_cta «Request a Private Financial Review» → consultation.html?interest=finance |
| PASS | Служебное поле «Design:» не выведено |
| PASS | Служебное поле «Source:» не выведено |
| PASS | Служебное поле «Acceptance:» не выведено |
| PASS | Служебное поле «Access:» не выведено |
| PASS | Служебное поле «Copy approved direction» не выведено |
| PASS | Служебное поле «Publication review» не выведено |
| PASS | Все headline/body из JSON присутствуют в тексте страницы (innerText) |
| PASS | <title> = «Financial Experience» |
| PASS | FINANCE-03: пять примечаний = пять предложений исходного абзаца, порядок сохранён (справа от разбора) |
| PASS | Номера примечаний 1–5 только в CSS (data-n), в textContent пусто, aria-hidden |
| PASS | Вопрос в панели Gia = gia_questions «Show my own Home value and payment options; how is net equity calculated?» |
| PASS | meta robots: «noindex, nofollow» (страница Controlled) |
| PASS | Параметры: 17 полей с подписью (основных 6 + раскрываемых 11), имена уникальны |
| PASS | Режимы: Member / Owner / Financing; сценарии: Hypothetical growth / Flat / Adverse |
| PASS | Оговорки заказчика над и под полями сохранены дословно |
| PASS | Фото: подпись «Illustrative imagery», alt пустой (декоративное), обёртка aria-hidden |
| PASS | FINANCE-01 без режимов (они принадлежат инструменту) |

## Служебные элементы вне JSON (не контент-копия)
Ссылки в main без `data-src`: нет.
Тексты интерфейса инструмента (группы «Main inputs», «Additional financial assumptions», подписи полей и сценариев, подписи графика и таблиц, блок «Hypothetical illustration, not a quote…», определения показателей, пояснения сценариев с пометкой «Proposed wording, for approval», подписи разбора результата, подпись фото «Illustrative imagery», примечание «Internal calculator design demonstration…» и оговорка под полями) не входят в JSON; они из утверждённого прототипа v0.3 и перечислены в `08_HANDOFF/finance/FINANCE_UI_TEXTS_FOR_APPROVAL.md` (ждут утверждения заказчиком, P-12). Номера примечаний 1–5 и маркеры строк разбора оформительские, рисуются CSS из `data-n`. Панель Gia (вопрос из `gia_questions`, подпись «Live conversation, voice and video require integration.») — общий элемент сайта.
Отклонения от Blueprint для согласования: FINANCE-01 светлый (в Blueprint hero), FINANCE-04 светлый вместо тёмного closing; тёмных зон на странице нет.
