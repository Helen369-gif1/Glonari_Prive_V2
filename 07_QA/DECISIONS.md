# Glonari Privé V2 — DECISIONS

Формат записи: ID · дата · проблема · источник · решение · кто согласовал.

## Принятые решения (из инструкций пользователя)

| ID | Дата | Решение | Источник | Согласовал |
|---|---|---|---|---|
| D-001 | 2026-12-15 | Публичный текст — на английском, дословно из пакета PRV-WEB-2.0 | Project Instructions §3, CONTENT_RULES | Пользователь |
| D-002 | 2026-12-15 | Типографика: Georgia Regular (заголовки) + Arial Regular (текст); дополнительных шрифтов нет | Project Instructions §4, DS v0.2 §4 | Пользователь |
| D-003 | 2026-12-15 | Направление: Light Editorial; референсы — только для композиции | Project Instructions §4–5 | Пользователь |
| D-004 | 2026-12-15 | Порядок работ: анализ → каркас и design-preview → Home → Estate Management → Financial Experience → остальные | Project Instructions §8, IMPLEMENTATION_PLAN | Пользователь |
| D-005 | 2026-12-15 | На этапе 0 HTML/CSS/JS не создаются | Запрос пользователя | Пользователь |
| D-006 | 2026-12-15 | Тёмные зоны разрешены, **не более 2 на страницу**; основа страниц светлая. Дизайн-система исправлена до v0.2.1 (разделы 1, 3, 7, 14, 15). Заказчик Blueprint §05 это изменение ещё не подтвердил | K-01; сообщение пользователя | Пользователь |
| D-007 | 2026-12-15 | Прозрачный логотип получен (04_ASSETS/logos/glonari-prive-logo.png, 1672×941, RGBA); для сайта используется копия, обрезанная по видимому содержимому, оригинал не меняется. Читается на светлом и на тёмном фоне; серебряное «PRIVÉ» на светлом менее контрастно, проверить в боевой версии | K-04; сообщение пользователя | Пользователь |
| D-008 | 2026-12-15 | Репозиторий Helen369-gif1/Glonari_Prive_V2 временно ПУБЛИЧНЫЙ и содержит все рабочие материалы (единственный способ синхронизации между компьютерами). После готовности сайта — убрать из репозитория все частные и ненужные для сайта документы (оригинальный пакет заказчика, внутренние кривые, Blueprint, референсы, правила, отчёты, старые фото). История git: очистку решить отдельно. Правила обновлены: PROJECT_RULES §3, CLAUDE.md п. 8 | Сообщение пользователя; K-06 | Пользователь |
| D-009 | 2026-12-15 | Порядок работы по каждой странице: готовый прототип (без технических надписей, на местах фото пустые блоки) → одобрение → таблица фото/видео с английскими промптами → промпт для Claude Code (MD). Передача страниц Claude Code — через временную папку 08_HANDOFF/<страница>/ (прототип, MEDIA_BRIEF.md, CLAUDE_CODE_PROMPT.md) и общую 08_HANDOFF/_shared/ (CSS/JS/логотип); пользователь только распаковывает ZIP в 08_HANDOFF/. Боевой сайт — 06_WEBSITE/site/, фото — 04_ASSETS/masters/<страница>/. После готовности сайта 08_HANDOFF удаляется. Первой сделана Home (v0.1); тёмные зоны Home: HOME-01 и HOME-12; сборка: обычный HTML + общие CSS/JS (допущение, не подтверждено пользователем) | Сообщение пользователя | Пользователь (порядок); допущения — на подтверждение |
| P-12 | 2026-12-15 | Тексты интерфейса вне page-content.json на Home, взятые из дизайн-референса заказчика (design-reference/home.html) или добавленные для работы интерфейса: подписи полос $20M/$8M/$12M, названия 6 стадий цикла и 4 шагов, карточка Global Reserve (числа и подписи), поля и подписи быстрого расчёта, названия категорий коллекции, меню и футер, панель Gia, «Skip to content», aria-метки. Нужно подтверждение заказчика | CONTENT_RULES §3; K-10 | Ожидает решения |

## Ожидают решения (предложены варианты — решение не принято)

| ID | Вопрос | Варианты | Рекомендация | Блокирует |
|---|---|---|---|---|
| ~~P-01 (K-01)~~ | РЕШЕНО → D-006. Осталось: (а) выбрать тёмные секции на каждой странице (по Design-полям copy тёмных секций до 5 на странице, например Home — HOME-01, 08, 12); (б) считается ли тёмная карточка Global Reserve внутри светлой секции зоной | Предложение: hero + закрывающий блок, карточка Reserve — светлая или внутри светлой секции | Определить в брифах страниц | — |
| ~~P-02 (K-04)~~ | РЕШЕНО → D-007. Ожидается файл прозрачного логотипа от пользователя | — | — | Файл нужен до финального header (design-preview можно строить с текущим) |
| P-03 (K-02) | Расхождение размеров заголовков Blueprint и v0.2 | Оставить v0.2 / следовать Blueprint | v0.2, зафиксировать отклонение | Этап 1 |
| P-04 (K-05) | Фото: тёплая тонировка, низкое разрешение, 8 кадров на 15 страниц | Использовать как концепт с маркировкой, запросить новые для Estate Management | Использовать + запросить недостающие | Пилоты |
| P-05 (K-06) | Контролируемый контент (OWNER-07, /finance) и статический хостинг | Только локально до выбора хостинга с серверной проверкой · Показывать публично с разрешением · Закрыть клиентским паролем (не является защитой) | Только локально; хостинг решить до этапа 4 | Публикация |
| P-06 (K-07) | Быстрый расчёт: JSON — HOME-05 и MEMBER-04; MD — шесть секций | JSON · MD | JSON | Пилот Home |
| P-07 (K-09) | Одинаковый title «Discover Privé» у `/` и `/discover` | Запросить формулировку у заказчика | — | Пилот Home |
| P-08 (K-10) | Подписи стадий цикла, диаграмм, категорий галереи — в тексте их нет | Согласовать новые подписи как отдельный текст заказчика | — | Пилот Home |
| P-09 | Способ сборки: Node-скрипт генерации из JSON или ручные партиалы | Рекомендуется генерация из JSON | Node-скрипт | Этап 1 |
| P-10 | Новые UI-тексты (подписи полей, alt, состояния, footer-ссылки) | Подготовить список на согласование | — | Этап 1 |

## История
- 2026-12-15 · Создан документ. Принятых решений по P-01…P-10 пока нет.
| D-010 | 2026-12-15 | Home переработан после замечания пользователя (v0.4): композиция по её референсам (Still Here, Mercury, Pacaso) — видеоэкран на весь первый экран с текстом поверх, крупные цифры, фото разных форматов, карусель, индекс глав. Новые слоты фото: home-02-owner, home-02-member, home-12-closing. Отступления, ждущие согласования: текст поверх видео (DS «без текста на фото»), display-цифры 56–116 px (нет в DS v0.2.1), UI-подписи P-12 | Сообщение пользователя | Пользователь / заказчик — на подтверждение |
| D-011 | 2026-12-15 | Прототип имеет приоритет над DS: текст на фото и видео обязателен; display-цифры допустимы как оформление. Header фиксированный: прозрачный на тёмном экране, на светлых — тёмная подложка; Footer тёмный; оба вне лимита двух тёмных зон | Сообщение пользователя | Пользователь |
| D-013 | 2026-12-15 | Контраст текста hero на ярких кадрах видео: добавлена общая вуаль 45% + центральное затемнение 75% + мягкая тень текста (проверка Claude Code: худший случай H1 2.74:1, порог 3:1; для абзаца 20 px нужно 4.5:1). Требует перепроверки на реальных кадрах | Отчёт Claude Code по Home | Пользователь (на подтверждение) |
| D-014 | 2026-12-16 | Прототип Estate Management v0.1 (по референсам пользователя: Still Here, Quintessentially, Knight Frank Private Office; Still Here — композиция). Тёмные зоны: ESTATE-MANAGEMENT-05 и ESTATE-MANAGEMENT-07. Шапка всегда на тёмной подложке (нет hero). Папка фото 04_ASSETS/masters/estate-management/. Алгоритм D-012 применён | Сообщение пользователя | Ожидает одобрения прототипа |

## D-015 (2026-12-16) Estate Management v0.2
Prototype v0.1 and the film-style draft rejected. Chosen: variant C as the base; EM-01 full-screen video with text and button without a panel; EM-05 dark photo section from B; EM-06 giant 8.5% from A. EM-07 made light so dark zones stay at two (EM-01, EM-05). Awaiting user approval.

## D-016 (2026-12-16) Financial Experience prototype v0.1
Composition v0.3 (after the Design Review document): compact light intro with a small photo, one analytical tool (main plus additional inputs, one horizontal comparison chart with a measure switch, one table, monthly detail), reading block tied to the original notes, light compact closing. No dark zones. Engine unchanged. New UI texts listed in FINANCE_UI_TEXTS_FOR_APPROVAL.md. Awaiting approval.

## D-017 (2026-12-16) Discover Privé prototype v0.1
Light theme with two dark zones (DISCOVER-01, DISCOVER-06). Devices taken from the user's Still Here recording: giant decorative numerals, staggered photographs with offset panels, ruled lists, B&W-to-colour photographs, closing heading that lights up word by word. Cycle built from the source's three statements (six labelled stages are not in the source). Awaiting approval.

## D-018 (2026-12-16) Approvals and Estate Management fee section
Estate Management (v0.2 composition) and Financial Experience (v0.3) approved by the user. Estate Management section 06 (fee) reworked at the user's request: the 8.5% figure is now a modest Arial numeral (48–72 px) above the heading, the two paragraphs sit beside it on ruled lines, no oversized type, no images. Text unchanged (Content Audit 7 sections, 0 diffs). Estate Management is now v0.3.

## D-019 (2026-12-17) Your Wealth: подписи и цифры карточки Global Reserve
**Источник:** 08_HANDOFF/wealth/WEALTH_ЗАДАНИЕ.md §4, пп. 1–2. **ID:** WEALTH-02…06.
**Решение:** подписи вне page-content.json («Structural illustration, not an offer», «Conceptual build-up, no values shown», «Illustrative cycle, not a guarantee of growth», подписи колонок NAV+, «Illustrative imagery») остаются. Цифры карточки Global Reserve утверждены: 80,000 долей, $100.00, $8,000,000, долг $0, чистый капитал $8.0M, дата «Dec 31, 2026 · illustrative date».
**Согласование:** пользователь, 17.12.2026. Пп. 3 (замена фото) и 5 (digital-banker.html) остаются открытыми.

## D-020 (2026-12-17) Digital Banker & Global Reserve: страница собрана, решения ожидают согласования
**Источник:** 08_HANDOFF/digital-banker/DIGITAL-BANKER_ЗАДАНИЕ.md §4. **ID:** DIGITAL-BANKER-01…05.
**Сделано:** `06_WEBSITE/site/digital-banker.html`; в общем `site.js` принят блок слайдшоу и `digital-banker` в staged reveals/replay, `.dbk-hero` в селекторе шапки; в `site.css` добавлен блок `dbk-*`.
**Ожидают решения заказчика/пользователя:** (1) подписи вне page-content.json («Home experience», «Indicative valuation», «Illustrative example · not live data», «Illustrative imagery» и др.); (2) цифры карточек и графика (80,000 долей, $100.00, $8,000,000, долг $0, дата Dec 31, 2026 illustrative); (3) замена временных фото; (5) страницы collection/guide/partner/access/gia/consultation ещё не собраны.

## D-021 (2026-12-17) Digital Banker: подписи, цифры, фото
**Источник:** 08_HANDOFF/digital-banker/DIGITAL-BANKER_ЗАДАНИЕ.md §4, пп. 1–3. **ID:** DIGITAL-BANKER-01…05.
**Решение:** подписи вне page-content.json и цифры карточек и графика (80,000 долей, $100.00, $8,000,000, долг $0, Dec 31, 2026 · illustrative date) оставлены как есть. Временные фото остаются до отдельного решения.
**Согласование:** пользователь, 17.12.2026. Цифры заказчиком отдельно не утверждены; остаются иллюстративными. Закрывает пп. 1–3 из D-020; п. 5 (несобранные страницы) открыт.
