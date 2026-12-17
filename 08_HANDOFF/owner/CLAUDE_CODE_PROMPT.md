# Задание для Claude Code: страница Property Owners (v0.1)

Страница `/owner`, секции OWNER-01…09. Общие правила как в `08_HANDOFF/home/CLAUDE_CODE_PROMPT.md`. Ничего не коммить и не пушь, не меняй видимость репозитория.

## 1. Что читать
- `08_HANDOFF/owner/owner.html`: утверждённый прототип; `OWNER_ЗАДАНИЕ.md`.
- `08_HANDOFF/_shared/css/site.css` (блок после маркера `/* ===== Property Owners v0.1`) и `js/site.js` (модуль «Discover Privé: staged reveals», он обслуживает и Owners). Перенеси в `06_WEBSITE/site/` только новые правила, не меняй правила других страниц.
- Тексты: `page-content.json`, страница `owner`.

## 2. Что собрать
- `06_WEBSITE/site/owner.html` с теми же header, footer, индексом и панелью Gia, что на Home. Gia-вопросы: «Why would someone enjoy my property if it has not sold?» и «Can I transfer my property for GPA?».
- Фото по таблице из ЗАДАНИЯ, раздел 2. Файлы из `04_ASSETS/masters/owner/` имеют приоритет; иначе копируй из `08_HANDOFF/owner/media/` в `06_WEBSITE/site/assets/img/placeholders/`. Слоты `<img onerror="this.remove()">`, alt пустой.
- Кнопки: «Request a Confidential Property Evaluation» → `consultation.html?interest=owner`; «Compare Your Property» → `finance.html?mode=owner`; «Understand GPA and NAV+» → `wealth.html`.

## 3. Правила страницы
- Каждое предложение исходных абзацев остаётся дословно и в исходном порядке. Цифры в схемах, блоки акций, столбцы и полосы рисуются HTML/CSS.
- Стрелки в OWNER-08 это оформление между пунктами списка; проверку текста делай с учётом этого.
- Тёмные зоны только OWNER-01 и OWNER-09.
- Без JS и при `prefers-reduced-motion` всё видно сразу.
- Цикл и сравнения не должны выглядеть как обещание роста.

## 4. Проверки
Content Audit (9 секций), все ссылки, 5 ширин (1440/1024/768/390/320) без переполнения, консоль без ошибок, клавиатура и фокус, контраст светлого текста на тёмных экранах, `prefers-reduced-motion`. Что не проверено (Safari, Firefox, screen reader, Lighthouse), указать отдельно.

## 5. Отчёт
Формат как для Home. Дополни `07_QA/PROJECT_STATUS.md` и `07_QA/content-audit/owner.md`. `DECISIONS.md` не меняй.
