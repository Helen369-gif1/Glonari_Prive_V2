# Задание для Claude Code: страница Discover Privé (v0.1)

Страница `/discover`, секции DISCOVER-01…06. Общие правила как в `08_HANDOFF/home/CLAUDE_CODE_PROMPT.md`. Ничего не коммить и не пушь, не меняй видимость репозитория.

## 1. Что читать
- `08_HANDOFF/discover/discover.html`: утверждённый прототип; `DISCOVER_ЗАДАНИЕ.md`.
- `08_HANDOFF/_shared/css/site.css` (блок после маркера `/* ===== Discover Privé v0.1`) и `js/site.js` (последний модуль). Перенеси в `06_WEBSITE/site/` только новые правила, не меняй правила Home, Estate Management и Financial Experience.
- Тексты: `page-content.json`, страница `discover`.

## 2. Что собрать
- `06_WEBSITE/site/discover.html` с теми же header, footer, индексом и панелью Gia, что на Home. Gia-вопрос: «How do the investment and Home subscription fit together?».
- Фото (5 слотов) по таблице из ЗАДАНИЯ, раздел 2. Временные файлы из `discover/media/` скопируй в `06_WEBSITE/site/assets/img/placeholders/`; мастера из `04_ASSETS/masters/discover/` имеют приоритет. Слоты `<img onerror="this.remove()">`, alt пустой (декоративные), подпись «Illustrative imagery» остаётся.
- Кнопки: «Request a Private Consultation» → `consultation.html`; «Read the Experience Guide» → `guide.html`; «Owner opportunity» → `owner.html`; «Member experience» → `member.html`.

## 3. Правила страницы
- Каждое предложение исходных абзацев остаётся дословно и в исходном порядке. Цифры 1–4 и кольцо рисуются CSS/SVG (`data-n`), в textContent не попадают.
- Тёмные зоны только DISCOVER-01 и DISCOVER-06.
- Эффекты (ч/б фото становятся цветными, цифры заполняются, кольцо рисуется, заголовок зажигается по словам) не должны скрывать текст: без JS и при `prefers-reduced-motion` всё видно сразу.
- Цикл не должен выглядеть как обещание роста. Подписей и новых слов в кольце нет.

## 4. Проверки
Content Audit (6 секций), все ссылки, 5 ширин (1440/1024/768/390/320) без переполнения, консоль без ошибок, клавиатура и фокус (ссылки и кнопки), контраст светлого текста на тёмных экранах, `prefers-reduced-motion`. Что не проверено (Safari, Firefox, screen reader, Lighthouse), указать отдельно.

## 5. Отчёт
Формат как для Home. Дополни `07_QA/PROJECT_STATUS.md` и `07_QA/content-audit/discover.md`. `DECISIONS.md` не меняй.
