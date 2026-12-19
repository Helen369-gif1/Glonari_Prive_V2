# Glonari Privé V2 — PROJECT_STATUS

Обновлено: 15 декабря 2026 (17:45) · Чат 00 — Project Analysis

## Текущая версия сайта
**Нет.** Сайт не создавался. Версия рабочей папки: `workspace-0.1` (только материалы и документы анализа).

## Этап
Этап 0 — анализ. **Контрольная точка 0 ожидает утверждения пользователем.**

## Завершённые страницы
Нет.

## Утверждённые компоненты
Нет. Дизайн-система v0.2 — «предложение к согласованию», не утверждена заказчиком.

## Последние изменения
- D-008: репозиторий временно публичный; после готовности сайта — очистка от частных и ненужных документов (задача на этап 20 — Final Build, пункт «Очистка репозитория»). Правила обновлены.
- Решение пользователя: тёмные зоны разрешены, не более 2 на страницу; логотип на прозрачном фоне будет предоставлен. Дизайн-система обновлена до v0.2.1 (в Project Knowledge); записано как D-006, D-007.
- Инвентаризация Project Knowledge (24 документа, 45 файлов) и пакета заказчика (47 файлов).
- Программная сверка `website-copy.md` ↔ `page-content.json` ↔ `traceability.csv` ↔ `sitemap.json`: тексты 90 секций совпадают, расхождений 0.
- Визуально просмотрены референсы Home (Still Here, Mercury, Pacaso, доска), эталон типографики, 8 фотографий, логотипы.
- Подготовлены PROJECT_ANALYSIS.md, PROJECT_STATUS.md, DECISIONS.md и структура рабочей папки.

## Незавершённые задачи
1. Утверждение анализа и оставшихся решений (DECISIONS.md, «Ожидают решения»: P-03…P-10; по P-01 осталось выбрать тёмные секции).
1a. Получить от пользователя прозрачный логотип.
2. Референсы страниц 02–18 (Google Drive недоступен из этого чата).
3. Сверка Blueprint md ↔ docx/pdf; сверка двух файлов calculator.js.
4. Этап 1: общий каркас и `design-preview.html` (не начат).

## Обнаруженные проблемы
См. PROJECT_ANALYSIS.md §6 (K-01…K-15). Главные: тёмные секции по страницам (K-01, решено в принципе), логотип (K-04, ждём файл), качество и тон фотографий (K-05), контролируемый контент на статическом хостинге (K-06), быстрый расчёт — MD и JSON расходятся (K-07).

## Необходимые фотографии и материалы
- Логотип на прозрачном фоне (обещан пользователем).
- Фото для Estate Management (персонал, обслуживание, сад), коллекция Home в естественном свете — см. PROJECT_ANALYSIS.md §7.
- Скриншоты референсов страниц 02–18.
- Тексты закрытых кабинетов (на этапе 17).
- Формулировки новых UI-текстов (подписи полей, подписи фото, alt, состояния).

## Фактически выполненные проверки
| Проверка | Статус |
|---|---|
| Сверка MD ↔ JSON (заголовки, body, 90 секций) | PASS, 0 расхождений |
| Сверка traceability и sitemap с JSON | PASS |
| Ссылки/CTA внутри copy указывают на существующие маршруты | PASS |
| `developer/test-calculator.js` | PASS (запущен в этой сессии) |
| Просмотр изображений референсов и фото | Выполнен |

## Проверки, которые ещё нужно провести
Адаптивность, доступность, JS-ошибки, computed styles, Content Audit по страницам, браузерная проверка — **NOT RUN** (сайта нет).

## Следующий конкретный шаг
Пользователь: прислать прозрачный логотип и ответить на оставшиеся вопросы в DECISIONS.md (P-03…P-10). Затем чат **01 — Design System & Components**: общие CSS-токены, компоненты и `design-preview.html`.

---

## Страница Home — сборка (15.12.2026, ветка main, коммитов нет)
**Версия:** home-site-0.1 (из прототипа 08_HANDOFF/home v0.7). Файлы: `06_WEBSITE/site/` (index.html, css/site.css, js/site.js, assets/logo.png, assets/img/home/*, assets/video/home/home-01-hero-loop.mp4), генератор `06_WEBSITE/tools/build_home.py`, проверки `06_WEBSITE/tools/qa_home.mjs` (Node + Edge через CDP; Playwright не установлен, установка не разрешена средой). Отчёты: `07_QA/content-audit/home.md`, `07_QA/home-qa.md`, скриншоты `07_QA/screenshots/home/` (1440/1024/768/390/320).
**Проверки:** Content Audit PASS (46/46); переполнение 0 px на всех 5 ширинах PASS; консоль 0 ошибок PASS; быстрый расчёт PASS; клавиатура/фокус PASS; контраст по стилям PASS (мин. 4.7:1); тёмных зон 2 PASS; reduced-motion PASS. **FAIL:** контраст текста hero на ярких кадрах видео (худший случай 2.74:1 для H1, 98-й перцентиль фона; порог 3:1) — нужно решение: более тёмное видео или усиление градиента hero-shade (CSS не менялся). NOT RUN: реальные Safari/Firefox, скринридер, Lighthouse.
**Ждёт файлов:** `home-09-gia-scene` (слот HOME-09 пустой), `home-09-gia-portrait.jpg` (миниатюра Gia, круг остаётся заглушкой), `home-01-hero-poster.jpg` (постер сделан из 1-го кадра видео). Исходные фото меньше заданных размеров (1376×768 и т.п.) — на широких экранах возможна мягкость. Видео 23 с, 1344×768 (по заданию 8 с, 1920×1080).
**Не собраны страницы-цели ссылок:** owner, member, finance, discover, collection, wealth, guide, partner, access, digital-banker, estate-management, gia, consultation (.html).
**Следующий шаг пользователя:** посмотреть site/index.html (Live Server), утвердить alt-тексты и решение по контрасту hero, затем сделать commit через GitHub Desktop.

---

## Страница Estate Management — сборка (16.12.2026, ветка main, коммитов нет)
**Версия:** estate-site-0.1 (из прототипа 08_HANDOFF/estate-management, композиция v0.2). Файлы: `06_WEBSITE/site/estate-management.html` (новый); `css/site.css` (добавлен только блок «Estate Management», без изменения правил Home; `.ph::after` с шумом ограничен пустыми заглушками `.ph:not(:has(img))`, чтобы не затемнять реальные фото, в т.ч. на Home); `js/site.js` (добавлен только блок «Film sections»). Генератор `06_WEBSITE/tools/build_estate.py` (идемпотентный: после добавления файлов в `04_ASSETS/masters/estate-management/` запустить заново), проверки `06_WEBSITE/tools/qa_estate.mjs`. Отчёты: `07_QA/content-audit/estate-management.md`, `07_QA/estate-management-qa.md`, скриншоты `07_QA/screenshots/estate-management/` (1440/1024/768/390/320).
**Проверки:** Content Audit PASS (41/41); переполнение 0 px на 5 ширинах PASS; консоль и сеть 0 ошибок PASS; сцены EM-04/EM-05 по прокрутке PASS (EM-04 330vh, ответы 0→4; EM-05 пункты 0→5); ниже 1024 px всё видно сразу PASS; клавиатура/Gia/кнопки PASS; контраст по стилям PASS (мин. 3.49:1, крупный номер 1, порог 3); тёмных зон 2 (EM-01, EM-05) PASS; reduced-motion PASS. Контраст текста на реальном видео EM-01 (кадры 0/1.5/3/4.5/6 с, 1440 и 390 px, 2% самых светлых пикселей): H1 мин. 4.49:1 (порог 3), текст и кнопка мин. 7.00:1 (порог 4.5) PASS. **PARTIAL:** EM-04 и EM-05 измерены только на заглушках без фото, на реальных фото NOT RUN. NOT RUN: реальные Safari/Firefox, скринридер, Lighthouse.
**Получено:** em-02-bg.png (фон EM-02, подключён); em-01-hero-loop.mp4 (обновлённое: 1920×1080, 6.5 с вместо 8 с, 3 МБ) и em-01-hero-poster.jpg. **Ждёт файлов:** em-02-gia.jpg, em-03-photo.jpg, em-04-scene.jpg, em-05-team.jpg, em-07-band.jpg. Пока эти слоты — нейтральные блоки.
**Не собраны страницы-цели ссылок:** consultation (CTA), discover, owner, member, collection, wealth, guide, partner, access, digital-banker, gia, finance.
**Следующий шаг пользователя:** положить фото и видео в `04_ASSETS/masters/estate-management/` и сказать «пересобери Estate Management» (запуск build_estate.py и qa_estate.mjs, перемер контраста на реальных кадрах); утвердить alt-тексты; затем commit через GitHub Desktop.
**EM-02 переделан (16.12.2026, по шаблону пользователя):** узкое высокое фото слева (3:5), крупный заголовок `clamp(40px,5.6vw,80px)` правее, абзац ещё правее и ниже, фон ivory. Окно-стекло, три точки и размытый фон `em-02-bg` убраны (файл `em-02-bg.png` в мастер-папке больше не используется). Текст не менялся. Крупный заголовок выходит за H2 v0.2 (`clamp(33px,3.9vw,53px)`), как уже EM-05 и EM-07; решение по этому отклонению ждёт согласования заказчиком. Проверки повторены: Content Audit 41/41, переполнение 0, консоль 0, контраст EM-02 15.54:1. Правка продублирована в `build_estate.py` (функция `restructure_em02`), чтобы пересборка не вернула старую разметку.


---

## Страница Financial Experience — пересборка v0.3 (16.12.2026, ветка main, коммитов нет)
**Версия:** finance-site-0.3 (из прототипа 08_HANDOFF/finance v0.3; заменяет сборку v0.1). **Локальный контролируемый прототип, не для публикации** (страница Controlled). Файлы: `06_WEBSITE/site/finance.html` (пересобран); `css/site.css` (старые блоки Financial Experience v0.1/v0.2/QA-fix заменены блоком v0.3, правила Home и Estate Management не тронуты); `js/site.js` (модуль Financial Experience заменён модулем v0.3; единственное отличие от прототипа: `fmt`/`fmt2` не выводят «-$0», см. `patch()` в build_finance.py); `js/calculator.js` (копия клиентского, SHA-256 совпадает); `assets/img/placeholders/fin-01-image-*` (временное фото, alt пустой, подпись «Illustrative imagery»). Генератор `06_WEBSITE/tools/build_finance.py` (идемпотентный, мастер `04_ASSETS/masters/finance/fin-01-image.jpg` приоритетнее), проверки `06_WEBSITE/tools/qa_finance.mjs` (переписан под v0.3). Отчёты: `07_QA/content-audit/finance.md`, `07_QA/finance-qa.md`, скриншоты `07_QA/screenshots/finance/` (1440/1024/768/390/320 Member; Financing и Owner на 1440/390).
**Проверки:** `developer/test-calculator.js` PASS; Content Audit PASS (35/35); A05 ($141,666.67 / $50,291.67), A06, A07, A08, A09 PASS; таблица страницы = `PriveCalc.calculate` для 15 сочетаний (Member/Financing, Flat, Adverse, горизонты 1/2/3/5 лет, запрет продаж 12/24 мес., мин. удержание, малый лимит кредита LTV 10%, малый счёт $7.1M) PASS; диаграмма (4 показателя, шкала от нуля, отметка старта), помесячная детализация (все месяцы 12/36/60), разбор FINANCE-03 PASS; параметры адреса и `?hero=text` PASS; переполнение 0 px на 5 ширинах × 3 режима PASS; консоль/сеть 0 ошибок PASS; клавиатура и фокус PASS; контраст по стилям PASS (69/69, мин. 4.84:1); тёмных зон нет PASS; оговорки рядом с результатом PASS. **PARTIAL:** подсветка «примечание ↔ строка» только по hover (примечания не фокусируются). **BLOCKED:** серверная проверка доступа Controlled. NOT RUN: реальные Safari/Firefox, скринридер, Lighthouse, контраст/композиция с настоящим фото.
**Наблюдения для решения:** в режиме Owner блок допущений короче (нет фразы «Excludes tax, transaction costs and personal expenses», нет списка значений) — так в утверждённом прототипе. Устаревшие файлы `assets/img/placeholders/fin-01-hero-*`, `fin-02-band-*`, `fin-03-photo-*` больше не используются (удаление только с вашего разрешения).
**Ждёт файла:** `fin-01-image.jpg` (4:5, 1200×1500) в `04_ASSETS/masters/finance/`; сейчас временный кадр 1269×675.
**Решения за вами и заказчиком:** (1) публикация Controlled-страницы; (2) UI-тексты `FINANCE_UI_TEXTS_FOR_APPROVAL.md`; (3) светлый FINANCE-04 вместо тёмного; (4) Adverse = −25% в год; (5) числа в полях без разделителей тысяч; (6) фото или `?hero=text`.
**Не собраны страницы-цели ссылок:** consultation (оба CTA), discover, owner, member, collection, wealth, guide, partner, access, digital-banker, gia.
**Следующий шаг пользователя:** открыть `site/finance.html` (Live Server), сравнить с фото и `?hero=text`, принять решения выше, положить мастер и сказать «пересобери Financial Experience»; commit через GitHub Desktop. `finance.html` не публиковать, пока не решён доступ.
**Обновление 16.12.2026 (решения по Financial Experience):** (1) Controlled: функциональность калькулятора для локальных тестов сохранена полностью; в публичную сборку страница не входит: `06_WEBSITE/tools/export_public.py <папка вне проекта>` копирует `site/` без `finance.html`, `js/calculator.js`, `assets/img/placeholders/fin-*` и без блоков Financial Experience в `site.js`/`site.css`, затем сканирует результат на следы калькулятора и завершается ошибкой, если они найдены (проверено: OK). Сообщает, что `index.html` и `estate-management.html` ссылаются на `finance.html` (в публичной копии ссылка будет битой, решить отдельно). Серверная авторизация остаётся этапом позже. (2) Дизайн: FINANCE-04 светлый, тёмных секций нет, шрифты и размеры v0.2 не менялись. (3) Числа: поля в долларах (Home value, GPA cash, down payment, minimum holding, initial GPA price) показывают американский формат «20,000,000», форматируются при вводе с сохранением курсора, блок отдаёт калькулятору число без запятых (точность не меняется); Starting Home fee и Owner monthly expense показаны с центами ($141,666.67, $50,291.67). Проверка 5a PASS, прочие проверки без регрессий. `calculator.js` и формулы не менялись.

---

## Страница Discover Privé — сборка (16.12.2026, ветка main, коммитов нет)
**Версия:** discover-site-0.1 (из прототипа 08_HANDOFF/discover v0.1). Файлы: `06_WEBSITE/site/discover.html` (новый); `css/site.css` (добавлен только блок «Discover Privé v0.1» + мобильная правка hero, см. ниже); `js/site.js` (добавлен только модуль «Discover Privé»); `assets/img/placeholders/disc-*` (5 временных фото, WebP + JPG, alt пустой). Генератор `06_WEBSITE/tools/build_discover.py` (идемпотентный; запускать ПОСЛЕ `build_finance.py`, т.к. тот режет файлы от своего маркера до конца), проверки `06_WEBSITE/tools/qa_discover.mjs`. Правка `export_public.py`: вырезает только блок Financial Experience, блок Discover (публичный) остаётся в публичной копии (проверено: OK). Отчёты: `07_QA/content-audit/discover.md`, `07_QA/discover-qa.md`, скриншоты `07_QA/screenshots/discover/` (1440/1024/768/390/320).
**Проверки:** Content Audit PASS (42/42); все ссылки и якоря PASS; эффекты (ч/б → цвет, цифры, кольцо, заголовок по словам, подсветка утверждение ↔ узел) PASS; reduced-motion PASS; без JavaScript весь текст виден PASS; переполнение 0 px на 5 ширинах PASS; консоль и сеть 0 ошибок PASS; клавиатура и фокус PASS; контраст по стилям PASS (22/22, мин. 4.7:1); контраст светлого текста на фото DISCOVER-01 по пикселям PASS (мин. 4.82:1); тёмных зон 2 (DISCOVER-01, DISCOVER-06) PASS. NOT RUN: реальные Safari/Firefox, скринридер, Lighthouse.
**Отклонение от прототипа (по результату QA):** на ≤767 px фото DISCOVER-01 стоит под текстом, а не позади него (в прототипе на 320 px абзац лежал на ярком доме, 1.99:1). Правка — в конце блока Discover в site.css и в `build_discover.py` (`FIX_CSS`); прототип не менялся. **Решение пользователя 16.12.2026: правка остаётся.**
**Ждёт файлов:** disc-01-hero, disc-02-owner, disc-02-member, disc-03-band, disc-04-photo в `04_ASSETS/masters/discover/`. Временные кадры меньше заданных размеров; hero и band — один файл.
**Решения заказчика/ваши:** (1) DISCOVER-05: цикл из трёх утверждений вместо «шести этапов» — названия этапов нужны от заказчика; (2) две кнопки в DISCOVER-06; (3) абзацы DISCOVER-02…05 разбиты по предложениям без изменения слов; (4) тёмные DISCOVER-01 и DISCOVER-06 — отклонение/подтверждение Blueprint.
**Не собраны страницы-цели ссылок:** owner, member, guide, consultation (кнопки страницы), а также collection, wealth, partner, access, digital-banker, gia (меню/подвал).
**Следующий шаг пользователя:** открыть `site/discover.html` (Live Server), ответить на п. 1 и на вопрос про мобильную правку hero, положить фото в masters и сказать «пересобери Discover»; commit через GitHub Desktop.

**Обновление 16.12.2026 (медиа Home):** по решению пользователя 7 слотов Home заменены кадрами из 04_ASSETS/placeholders/ (owner, member, property, closing, coastal, retreat, urban), прежние мастера в masters/home/_replaced/, добавлен мобильный постер HOME-01 (home-01-hero-mobile.jpg, ≤767 px); видео, постер и Gia не менялись; qa_home.mjs PASS (Content Audit 46/46, переполнение 0, консоль 0 ошибок); не коммичено, следующий шаг пользователя: посмотреть Home в браузере и сделать commit через GitHub Desktop.

**Обновление 16.12.2026 (медиа Discover):** 5 слотов Discover пересобраны из актуальных кадров 08_HANDOFF/discover/media/ (owners-04, owners-02, members-03b, members-04c-leave, members-05c) через build_discover.py; hero и band теперь разные файлы, masters нет; band 2048 px меньше рекомендованных 2400; разметка и CSS не менялись; не коммичено.


## Страница Property Owners — сборка (17.12.2026, ветка main, коммитов нет)
**Версия:** owner-site-0.1 (из прототипа 08_HANDOFF/owner v0.1). Файлы: `06_WEBSITE/site/owner.html` (новый); `css/site.css` (добавлен только блок «Property Owners v0.1» + 3 правки QA в конце, см. ниже); `js/site.js` (4 точечные правки модулей шапки и «Discover Privé: staged reveals» + повтор анимаций только для `data-page="owner"`); `assets/img/placeholders/own-*` (5 временных фото, WebP + JPG, alt пустой). Генератор `06_WEBSITE/tools/build_owner.py` (идемпотентный; запускать ПОСЛЕ build_finance/discover/home/estate, т.к. они переписывают CSS до конца файла). QA: `06_WEBSITE/tools/qa_owner.mjs` → `07_QA/owner-qa.md`, `07_QA/content-audit/owner.md`, `07_QA/screenshots/owner/`.
**Проверки (Edge headless, 17.12.2026):** Content Audit PASS (55/55, 9 секций, 0 расхождений); ссылки и якоря PASS; эффекты PASS (каждый из 9 элементов проверен в кадре); **повтор анимаций на /owner PASS** (9/9: метка появилась → пропала при полном уходе с экрана → появилась снова; прокрутка instant); **discover.html — один раз PASS (5/5, метка осталась)**; index.html: на Home нет `.rv/.bw/.cyc-r`, повтор неприменим (replay выключен по data-page), проверка пустая; reduced-motion PASS; без JS PASS (и без класса js PASS); переполнение 0 px на 1440/1024/768/390/320 PASS; консоль и сеть 0 ошибок PASS; клавиатура и фокус PASS; тёмных зон две PASS; контраст по стилям PASS (37/37, мин. 4.84:1); контраст светлого текста на фото OWNER-01/09 по пикселям PASS (мин. 7.54:1 после правок).
**Не проверено:** Safari, Firefox, экранные читалки, Lighthouse (только Edge/Chromium).
**Правки по результатам QA (в конце site.css и в build_owner.py `FIX_CSS`; прототип и 08_HANDOFF/_shared/css не менялись):** (1) 720–899 px: фото hero стояло перед текстом и под шапкой, теперь текст первым, как на телефоне; (2) 900–1279 px: усилен левый градиент hero (H1 в одну строку доходил до фото, 2.7:1); (3) затемнение фона OWNER-09 усилено (абзац лежал на светлой части фото, 3.9–4.4:1). Повтор анимаций внесён также в `08_HANDOFF/_shared/js/site.js` по вашему дополнению.
**Замечание по шапке:** в `site.js` селектор прозрачной шапки сейчас `.hero, .own-hero`; `.dis-hero` (есть в прототипном js) в рабочем файле не было и я его не добавлял, чтобы не менять Discover.
**Ждёт файлов:** own-01-hero, own-05-band, own-06-photo, own-08-photo, own-09-closing в `04_ASSETS/masters/owner/` (временные кадры из 08_HANDOFF/owner/media/ меньше рекомендованных; own-05-band 2400×1200, а не 2400×900).
**Решения заказчика/ваши:** (1) цикл OWNER-05 из четырёх названных элементов вместо «шести этапов» — нужны названия; (2) подписи схем мои, утвердить; (3) цифры OWNER-02/04/07 только из текста заказчика, «Investment illustrations require publication approval», а в JSON OWNER-07 помечен «Controlled projection block»: до публикации решить, можно ли показывать эти цифры публично; (4) стрелки «→» в OWNER-08 заменены оформлением; (5) абзацы разбиты по предложениям без изменения слов; (6) тёмные OWNER-01 и OWNER-09 — подтверждение Blueprint.
**Не собраны страницы-цели ссылок:** wealth, consultation (кнопки страницы), member, collection, guide, partner, access, digital-banker, gia (меню/подвал).
**Следующий шаг пользователя:** открыть `site/owner.html` (Live Server), ответить на пункты выше, при желании положить фото в masters и сказать «пересобери Owners»; commit через GitHub Desktop.

## Страница Members — сборка (17.12.2026, ветка main, коммитов нет)
**Версия:** member-site-0.1 (из прототипа 08_HANDOFF/member v0.3). Файлы: `06_WEBSITE/site/member.html` (новый); `css/site.css` (добавлен только блок «Members v0.2» + правки QA «Members production fix» в конце); `js/site.js` (точечные правки: прозрачная шапка над `.mem-hero`; staged reveals и повтор анимаций для `data-page="member"`; кнопки `[data-gia-ask]` открывают панель Gia); `assets/img/placeholders/mem-*` (18 временных фото, WebP + JPG); `assets/video/member/mem-01-hero-loop.mp4` (1.5 МБ, временное). Генератор `06_WEBSITE/tools/build_member.py` (идемпотентный; запускать ПОСЛЕ build_owner и остальных). QA: `06_WEBSITE/tools/qa_member.mjs` → `07_QA/member-qa.md`, `07_QA/content-audit/member.md`, `07_QA/screenshots/member/`.
**Проверки (Edge headless, 17.12.2026):** Content Audit PASS (66/66, 13 секций, 0 расхождений); ссылки и якоря PASS; инструмент MEMBER-04 PASS ($20M/40% → $141,667 / $8,000,000; $15M/35% → $106,250 / $5,250,000; ссылка с подстановкой); повтор анимаций на /member PASS (24/24), discover — один раз PASS; reduced-motion PASS (постер вместо видео); без JS PASS; переполнение 0 px на 1440/1024/768/390/320 PASS; консоль и сеть 0 ошибок PASS; клавиатура и фокус PASS; тёмные зоны MEMBER-01/10/13, в середине одна PASS; плашек с боковой полосой нет PASS; контраст по стилям PASS (51/51, мин. 4.7:1); контраст на фото PASS с оговоркой ниже.
**Оговорка по контрасту:** по самому яркому пикселю заголовок H1 на видео при 1440 px даёт 1.01:1 (яркая лампа в кадре); по 99-му перцентилю фона ≥3:1. Остальной текст на фото ≥4.5:1 по самому яркому пикселю после усиления затемнения (правка в конце site.css: hero 768–1439 px, closing на 320–767 px).
**Не проверено:** Safari (автозапуск видео на iPhone при экономии энергии), Firefox, экранные читалки, Lighthouse.
**Замечания:** alt портрета Gia «Gia» (не пустой, остальные пустые); линия слева у списка способов MEMBER-11 (`ol.mem-ways`) — тонкая линия-ветка по ТЗ, не плашка.
**Ждёт файлов:** все слоты из ЗАДАНИЯ, раздел 2, в `04_ASSETS/masters/member/` (сейчас временные из 08_HANDOFF/member/media/), включая утверждённый портрет Gia.
**Решения заказчика (не утверждены, не выдавать за утверждённые):** подписи схем и инструмента; числа карточки Global Reserve (80,000 акций, $100.00, $8,000,000, дата Dec 31, 2026); тёмная MEMBER-10; стрелки MEMBER-12 как оформление; разбиение фразы MEMBER-11; публикация цифр на /finance (P-05).
**Не собраны страницы-цели ссылок:** consultation (CTA), digital-banker, collection, wealth, guide, partner, access, gia.
**Следующий шаг пользователя:** открыть `site/member.html` (Live Server), ответить на пункты выше, при желании положить фото в masters и сказать «пересобери Members»; commit через GitHub Desktop.

## Страница Your Wealth — сборка (17.12.2026, ветка main, коммитов нет)
**Файлы:** `06_WEBSITE/site/wealth.html` (новый, из 08_HANDOFF/wealth v0.1); `css/site.css` (добавлен только блок `wlt-*`); `js/site.js` (3 правки: `wealth` в staged reveals и replay, `.wlt-hero` в селекторе шапки); фото `assets/img/wealth/wlt-*.jpg`; мастера `04_ASSETS/masters/wealth/` (пока временные кадры).
**Проверки (Chromium/Playwright):** Content Audit PASS (все видимые тексты `wealth` из page-content.json на месте дословно; служебные поля JSON не выводятся; WEALTH-02 body разбит на три блока); переполнение по ширине 320/375/768/1024/1440/1920 PASS; шрифты только Georgia/Arial PASS; консоль без ошибок PASS. Replay анимаций, клавиатура, контраст, reduced-motion: NOT RUN (вручную).
**Открытые решения:** замена временных фото; страница digital-banker.html не собрана. Подписи и цифры Global Reserve утверждены (D-019).
**Следующий шаг пользователя:** открыть `site/wealth.html` (Live Server), ответить на пункты выше.

## Обновление 17.12.2026 — Digital Banker (`/digital-banker`)
- Ветка: main, ничего не закоммичено. Собрана `06_WEBSITE/site/digital-banker.html`; фото в `06_WEBSITE/site/assets/img/digital-banker/`, мастера в `04_ASSETS/masters/digital-banker/`.
- Изменены: `css/site.css` (блок dbk-*), `js/site.js` (слайдшоу, replay, шапка). CTA → `member.html`, Explore Financing → `finance.html?mode=financing`.
- Проверки: Content Audit 5/5 секций PASS (все предложения тела присутствуют); ширины 320/375/768/1024/1440/1920 без горизонтального переполнения PASS; шрифты только Georgia/Arial PASS; консоль и запросы без ошибок PASS; replay `.bw`/`.rv` PASS; слайдшоу (кнопка «вперёд», 3 текста в DOM) PASS; reduced-motion не листает сам PASS. Контраст, клавиатура целиком, сравнение с макетом пиксель-в-пиксель — NOT RUN.
- Открыто: см. D-020. Следующий шаг: пользователь просматривает страницу и решает пп. 1–3 из D-020.
- 17.12.2026 (позже): D-021 — подписи и цифры Digital Banker оставлены как есть, фото временные. Открыто только: несобранные страницы collection/guide/partner/access/gia/consultation.
- 17.12.2026: слайдшоу Digital Banker — автолистание каждые 5 с (было 7); работает и при prefers-reduced-motion (смена без анимации, кнопка паузы доступна); фокус мышью больше не останавливает показ, только клавиатурный фокус. Изменён `js/site.js`. Отклонение от исходного задания (там при reduced-motion автолистания не было) — по запросу пользователя.


## Страница The Private Estates Collection — сборка (17.12.2026, ветка main, коммитов нет)
- Создано: `06_WEBSITE/site/collection.html` (из прототипа 08_HANDOFF/collection, пути переписаны: css/, js/, assets/, assets/img/collection/, home.html → index.html).
- Изменено: `css/site.css` (добавлен блок `coll-*`), `js/site.js` (`.coll-hero` в прозрачной шапке, staged reveals, replay, слайд-шоу `.dbk-hero, .coll-hero`).
- Фото: 9 файлов `col-*.jpg` → `assets/img/collection/` и `04_ASSETS/masters/collection/`.
- CTA «Introduce a Home» → `consultation.html?interest=collection` (страницы consultation.html, gia.html, guide.html и др. пока нет).
- Проверки: Content Audit 4 секции — PASS (заголовки, абзацы, CTA дословно; абзацы в JSON склеены, в HTML разделены); шрифты только Georgia/Arial — PASS; переполнение по ширине на 496/742/998/1414/1894 px — PASS (Edge headless не уменьшает окно ниже ~500 px, 360/390 — NOT RUN); битые изображения 0 — PASS; replay анимаций и консоль — NOT RUN (нет интерактивного браузера), логика идентична Digital Banker.
- Следующий шаг: пользователю открыть страницу в браузере, проверить слайд-шоу, replay и мобильные ширины; затем утверждение.


## Individual Estate (`/collection/estate`) — 17.12.2026, ветка main
- Собрана `06_WEBSITE/site/estate.html` из прототипа `08_HANDOFF/estate/estate.html`; тексты дословно по `page-content.json` (id `estate`).
- В `site.css` добавлен блок `est-*`; в `site.js` — `estate` в staged reveals/replay, `.est-hero` в прозрачной шапке, модуль переключателя видов. Слайд-шоу-модуль не тронут.
- Фото `est-*.jpg` → `06_WEBSITE/site/assets/img/estate/`; копии в `04_ASSETS/masters/estate/` (PNG-мастера, уже лежавшие там, не менялись).
- CTA «Request a Private Viewing» → `consultation.html?interest=estate` (страницы пока нет). Кнопки Gia открывают панель с вопросом «What are the property-specific terms and service scope?».
- Проверки (PASS, `06_WEBSITE/tools/qa_estate_individual.mjs`, отчёт `07_QA/estate-individual-qa.md`): Content Audit 4 секции, ширины 320/375/768/1024/1440/1920 без переполнения, reveal+replay, переключатель видов (мышь, Enter/Space), шрифты только Georgia/Arial, консоль и сеть без ошибок.
- Не выполнялось: ручная визуальная сверка с референсами, контраст-аудит (NOT RUN). Файл `ESTATE_ЗАДАНИЕ.md` в `08_HANDOFF/estate/` отсутствует.
- Открыто: страница `consultation.html` не существует; доступ Conditional — серверная проверка при публикации не реализована (в странице нет закрытых данных, только иллюстративные заглушки).
- Ничего не закоммичено. Следующий шаг: проверить страницу визуально, затем commit в GitHub Desktop.

## Meet Gia (/gia) — 2026-12-17
- Создано: 06_WEBSITE/site/gia.html; блок gia-* в css/site.css; правки js/site.js (gia в staged reveals/replay + 3 модуля: CTA→панель, демо-портрет, hero loop video).
- Медиа: assets/img/gia/ (poster, band, closing), assets/video/gia/gia-01-hero-loop.mp4. Мастера уже были в 04_ASSETS/masters/gia/ (не менялись).
- Проверки (Playwright, Chromium): ширины 320/375/768/1024/1440/1920 без горизонтального переполнения — PASS; шрифты только Georgia/Arial — PASS; консоль и сеть без ошибок — PASS; видео играет без звука в петле, при reduced-motion остаётся постер — PASS; reveal + replay — PASS; демо GIA-03 (мышь, Enter, Space) — PASS; обе кнопки CTA открывают панель только по клику — PASS; Content Audit 4 секций по page-content.json (id gia) — PASS (предложения совпадают дословно).
- NOT RUN: ручной просмотр скриншотов на реальных устройствах, проверка контраста инструментом.
- Не выполнялось: commit/push, изменение видимости. 08_HANDOFF не менялась.
- Следующий шаг: утверждение пользователем страницы /gia.
## Partner Network (/partner) — 2026-12-17
- Создано: 06_WEBSITE/site/partner.html (из прототипа 08_HANDOFF/partner, первый экран с SVG-картой и CSS-анимацией оставлен как есть); блок par-* в css/site.css; правки js/site.js (partner в staged reveals/replay, .par-hero в прозрачной шапке).
- Фото par-*.jpg → assets/img/partner/; PNG-мастера уже лежали в 04_ASSETS/masters/partner/.
- Проверки (Playwright, Chromium): Content Audit 6 секций (PARTNER-01…06, тексты сверены с page-content.json) — PASS; ширины 320/375/768/1024/1440/1920 без переполнения — PASS; шрифты только Georgia/Arial — PASS; консоль без ошибок — PASS; replay — секции проявляются при скролле. NOT RUN: контраст-аудит, ручная сверка с референсами.
- Файл PARTNER_ЗАДАНИЕ.md в 08_HANDOFF/partner отсутствует — выполнено по CLAUDE_CODE_PROMPT.md.
- Открыто: consultation.html не существует (CTA → consultation.html?interest=partner).
- Ничего не закоммичено. Следующий шаг: визуальная проверка /partner, затем commit в GitHub Desktop.
- Partner (обновление): 4 фото в assets/img/partner/ пересобраны из новых PNG-мастеров 04_ASSETS/masters/partner/ (JPG q82, 1400/1400/2000/2400 px). Ничего не закоммичено.
## Experience Guide (/guide) — 2026-12-17
- Создано: 06_WEBSITE/site/guide.html (из прототипа 08_HANDOFF/guide, тексты не менялись), генератор 06_WEBSITE/tools/build_guide.py, проверки 06_WEBSITE/tools/qa_guide.mjs; блок gui-* в css/site.css; правки js/site.js (шапка, staged reveals/replay, поиск/фильтры/аккордеон).
- Фото: assets/img/guide/gui-03-closing.jpg пересобрано из мастера 04_ASSETS/masters/guide/gui-03-closing.png (JPG q82, 1086x1448), а не из временного файла.
- Проверки (Node + Edge CDP, отчёт 07_QA/guide-qa.md, скриншоты 07_QA/screenshots/guide/): 3 секции и тексты page-content.json — PASS; 28 записей (вопрос, ответ, тема, строка «Topic · ID · v2.0 · 11 Dec 2026») — PASS; ссылки по related_route — PASS; ширины 320/390/768/1024/1440/1920 без переполнения — PASS; поиск, подсветка, автораскрытие до 5, фильтр тем, #PRV-WEB-G13, клавиша «/» — PASS; reduced-motion — PASS; шрифты Georgia/Arial — PASS; консоль и сеть без ошибок — PASS.
- NOT RUN: контраст инструментом, реальные устройства.
- Открыто: consultation.html и access.html не существуют (ссылки «Explore related page →» на них); служебные строки «questions» и «No matching question. Try another word or ask Gia.» нужно подтвердить у заказчика; поле status («Pending publication review») на странице скрыто.
- Ничего не закоммичено. Следующий шаг: визуальная проверка /guide, затем commit в GitHub Desktop.

---

## Страница Private Access — сборка (17.12.2026, ветка main, коммитов нет)
**Версия:** access-site-0.1 (из прототипа 08_HANDOFF/access). Файлы: `06_WEBSITE/site/access.html` (новый); `css/site.css` (добавлен только блок `acc-*`); `js/site.js` (`access` в списках staged reveals/replay, `.acc-hero` в селекторе прозрачной шапки, модуль двери-видео; путь постера для reduced-motion переписан на `assets/img/access/`); `assets/img/access/*` (видео, постер, последний кадр, фото 02/03 в JPG из мастеров). Мастера: `04_ASSETS/masters/access/` (фото PNG, видео и кадры скопированы из handoff). Генератор `06_WEBSITE/tools/build_access.py` (идемпотентный, сверяет текст с page-content.json), проверки `06_WEBSITE/tools/qa_access.mjs`. Отчёты: `07_QA/access-qa.md`, `07_QA/content-audit/access.md`, скриншоты `07_QA/screenshots/access/`.
**Проверки:** Content Audit PASS (3 секции ID, ACCESS-02 из двух блоков, порядок предложений верен); 6 ширин без переполнения PASS; шрифты только Georgia/Arial PASS; видео: автозапуск, без цикла, сброс при уходе, повтор при возврате, держит последний кадр PASS; replay reveals PASS; reduced-motion PASS; консоль/сеть 0 ошибок PASS; формы входа нет PASS. NOT RUN: контраст на кадрах видео, Safari/Firefox, скринридер, Lighthouse.
**Открыто:** `consultation.html` ещё не собрана (обе кнопки ведут на `consultation.html?interest=access`); alt у фото пустые (декоративные) — утвердить; светлое ACCESS-03 вместо «dark closing» из брифа — по предложению заказчика, ждёт согласования (D-запись не добавлена).
**Следующий шаг пользователя:** посмотреть site/access.html, затем commit через GitHub Desktop.

---

## Страница Private Consultation — сборка (18.12.2026, ветка main, коммитов нет)
**Версия:** consultation-site-0.1 (из прототипа 08_HANDOFF/consultation). Файлы: `06_WEBSITE/site/consultation.html` (новый); `css/site.css` (добавлен только блок `con-*`); `js/site.js` (`consultation` в списках staged reveals/replay, `.con-hero` в селекторе прозрачной шапки, блок «Private Consultation» в конце); `assets/img/consultation/con-02-door.jpg` (новый; `con-01-hero.jpg` уже лежал утверждённый и не заменялся). Мастера уже в `04_ASSETS/masters/consultation/`. QA: `06_WEBSITE/tools/qa_consultation.mjs`, отчёт `07_QA/consultation-qa.md`, скриншоты `07_QA/screenshots/consultation/`.
**Проверки (Node + Edge CDP):** 3 секции и предложения page-content.json дословно — PASS; 6 ширин (320–1920) без переполнения — PASS; шрифты Georgia/Arial — PASS; «зажигание» фона за 5 с и повтор при возврате — PASS; reduced-motion — PASS; предвыбор `?interest=` (owner, member, estate-management, partner, finance, wealth; `access` игнорируется) — PASS; форма с клавиатуры, фокус на первом пустом поле, aria-describedby, fieldset/legend — PASS; ничего не отправляется, квитанции нет — PASS; консоль/сеть без ошибок — PASS. NOT RUN: контраст инструментом, Safari/Firefox, скринридер, Lighthouse.
**Открыто:** файла `CONSULTATION_ЗАДАНИЕ.md` в `08_HANDOFF/consultation/` нет (прочитан только CLAUDE_CODE_PROMPT.md) — таблица фото/видео не сверялась; подписи полей и сообщение «Required» — по прототипу; реальная отправка формы — этап Integrations.
**Следующий шаг пользователя:** посмотреть site/consultation.html (и `?interest=member`), затем commit через GitHub Desktop.
---

## Private Workspaces (/private/member, /private/founding, /private/partner) — сборка (18.12.2026, ветка main, коммитов нет)
**Файлы:** `06_WEBSITE/site/private-member.html`, `private-founding.html`, `private-partner.html` (из прототипов 08_HANDOFF/private, пути переписаны на css/, js/, assets/, index.html; `noindex, nofollow`, SVG встроен, фото нет); `css/site.css` (добавлен блок `prv-*`); `js/site.js` (`private` в оба списка, модуль подсветки бокового меню).
**Первый экран:** тёмная полоса с линейным SVG — по заданию заказчика и прототипу (сначала по ошибке была сделана светлая, исправлено).
**Проверки:** private-founding открыт в Chromium (Playwright), вёрстка, шрифты, пустые состояния, переключатель, боковое меню — визуально OK; тексты заголовков и пустых состояний трёх страниц сверены с design-reference/private-workspaces.html. NOT RUN: полный QA на 6 ширинах, контраст, клавиатура на всех трёх, Content Audit-отчёт.
**Открыто:** файла `PRIVATE_ЗАДАНИЕ.md` нет — прочитан только CLAUDE_CODE_PROMPT.md; реальных URL `/private/...` на хостинге ещё нет (файлы `private-*.html`); доступ к закрытым кабинетам требует серверной проверки (пока только пустые состояния, без входа).
**Следующий шаг пользователя:** посмотреть три страницы, затем commit через GitHub Desktop.

## HOME-01: scroll-hero (18.12.2026, ветка main, коммитов нет)
**Сделано:** первый экран Home стал закреплённым экраном с видео, управляемым прокруткой (камера подходит к двери, дверь открывается, холл). Изменены: `06_WEBSITE/site/index.html` (только секция HOME-01), `css/site.css` (блок «HOME-01 scroll hero» в конце, базовый `.hero` не менялся), `js/site.js` (блок в конце), `06_WEBSITE/tools/qa_home.mjs` (только селекторы hero и кадры для контраста), новый `06_WEBSITE/tools/qa_home_hero.mjs`. Новые файлы в `site/assets/`: `video/home/home-01-hero-scroll.mp4`, `-mobile.mp4`, `img/home/home-01-scroll-poster{,-1280,-mobile}.jpg`. Оригинал видео лежит в `04_ASSETS/masters/home/` (не копировался в site/).
**Предупреждение:** `build_home.py` перезапишет новый hero (D-022). Не запускать, пока не обновлён скрипт.
**Проверки:** см. `07_QA/home-hero-qa.md` (qa_home_hero.mjs) и `07_QA/home-qa.md` (qa_home.mjs). Скриншоты: `07_QA/screenshots/home-hero/`.
**Открыто:** (1) решить, обновлять ли `build_home.py` и `08_HANDOFF/home/home.html`; (2) оригиналы hero-loop/poster/mobile больше не нужны на Home — удалить решает пользователь; (3) проверка на реальных iPhone/Android не выполнялась.
**Следующий шаг пользователя:** посмотреть главную на компьютере и телефоне, затем commit/push через GitHub Desktop (push в main сразу выкладывает сайт).

## HOME-01 (правка) и HOME-02 (только текст) — 18.12.2026, ветка main, коммитов нет
**Сделано:** HOME-01: заголовок выше, финальный текст крупнее и по центру слева, новая шкала прокрутки (D-024). HOME-02: без фото, две колонки, повторяющееся появление (D-025). Изменены: `06_WEBSITE/site/index.html` (только HOME-01 и HOME-02), `css/site.css` (блоки HOME-01 и HOME-02 в конце; удалены `.pin*`), `js/site.js` (шкала hero; удалён блок `[data-pin]`; новый блок HOME-02), `tools/qa_home.mjs` и `tools/qa_home_hero.mjs` (шкала p, HOME-02). Результаты: `07_QA/home-hero-qa.md`, `07_QA/home-qa.md`; скриншоты в `07_QA/screenshots/home-hero/`.
**Предупреждение:** `build_home.py` перезапишет оба блока (D-022).
**Открыто:** обновить `build_home.py`/`08_HANDOFF/home/home.html`; изображения home-02-owner/member остались в `site/assets/` и не используются; реальные телефоны не проверялись.
**Следующий шаг пользователя:** посмотреть главную, затем commit/push (push в main сразу выкладывает сайт).

## Обновление 18.12.2026 — HOME-10
Ветка main. HOME-10 переделана (D-026): статичная мозаика из 4 фото, ч/б → цвет по прокрутке, новые фото. Изменены: index.html (#home-10), css/site.css, js/site.js, tools/qa_home.mjs, DECISIONS.md, ASSET_REGISTER.md, добавлены home-10-* в assets/img/home и masters/home/sunny-homes. Проверки: qa_home.mjs — PASS 1–6, 8, 9; пункт 7 (статический контраст) падал только на подписях мозаики (сравнение с фоном секции, не с фото) — эти строки убраны из статической проверки, контраст подписей на фото НЕ измерен (NOT RUN). qa_home_hero.mjs: 2 FAIL по контрасту HOME-01 (hero, не затронут). Скриншоты: 07_QA/screenshots/home-collection/. Не проверено: Safari, Firefox, реальный телефон. Следующий шаг: пользователь смотрит HOME-10 и решает про commit.


**18.12.2026 — WEALTH-01:** картинка первого экрана заменена на видео wlt-01-hero.mp4 (копия home-01-hero-loop.mp4), poster сохранён; изменены wealth.html, css/site.css, js/site.js. Без commit.

**19.12.2026 — WEALTH:** все фото и видео страницы приняты как постоянные (D-027). Файлы уже лежали в `site/assets/img/wealth/`, `site/assets/video/wealth/`, `04_ASSETS/masters/wealth/`; перемещать нечего. Обновлены DECISIONS.md, ASSET_REGISTER.md, PROJECT_STATUS.md. Без commit.

**19.12.2026 — DISCOVER:** фото приняты как постоянные (D-028): `disc-*` перенесены в `site/assets/img/discover/`, пути в discover.html обновлены, мастера в `04_ASSETS/masters/discover/`. Видео на странице нет. Браузерная проверка не запускалась (проверено только наличие файлов по путям). Без commit.

**19.12.2026 — все страницы:** временные фото Member, Owner, Finance, Estate Management приняты как постоянные (D-029), перенесены из `placeholders/` в папки страниц, пути в HTML обновлены, все ссылки на изображения проверены на наличие файлов. Браузерная проверка не запускалась (NOT RUN). Без commit.
