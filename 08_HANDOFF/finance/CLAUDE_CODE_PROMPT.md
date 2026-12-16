# Задание для Claude Code: страница Financial Experience (v0.3)

Страница `/finance`, секции FINANCE-01…04. Общие правила те же, что в `08_HANDOFF/home/CLAUDE_CODE_PROMPT.md`. Ничего не коммить и не пушь, не меняй видимость репозитория. Финансовый движок и формулы не менять.

## 1. Что читать
- `08_HANDOFF/finance/finance.html`: утверждённый прототип, `FINANCIAL-EXPERIENCE_ЗАДАНИЕ.md`, `FINANCE_UI_TEXTS_FOR_APPROVAL.md`.
- `08_HANDOFF/_shared/css/site.css` (блок после маркера `/* ===== Financial Experience v0.3`) и `js/site.js` (последний модуль). Перенеси только новые правила в `06_WEBSITE/site/`, не меняй правила Home и Estate Management.
- Тексты: `page-content.json`, страница `finance`. Калькулятор: `developer/calculator.js` (копировать без изменений), `test-calculator.js`, `acceptance-tests.md` (A05–A09).

## 2. Что собрать
- `06_WEBSITE/site/finance.html` с теми же header, footer, индексом и панелью Gia, что на Home.
- Одно фото `fin-01-image` (см. ЗАДАНИЕ раздел 2). Временный файл из `finance/media/` скопируй в `06_WEBSITE/site/assets/img/placeholders/`; мастера из `04_ASSETS/masters/finance/` имеют приоритет. Слот `<img onerror="this.remove()">`, alt для декоративного изображения пустой, подпись «Illustrative imagery» остаётся.
- CTA «Request a Private Financial Review» в FINANCE-01 и FINANCE-04 ведёт на `consultation.html?interest=finance`.
- Параметры адреса `?mode=owner|member|financing`, `value`, `personal`, `qualification` работают; `?hero=text` скрывает фото.

## 3. Правила страницы
- Ни один исходный текст, параметр (все 17 полей), режим, сценарий, строка таблицы, столбец помесячной детализации или оговорка не удаляются.
- Результаты рисуются JS из `PriveCalc.calculate`. Числа из документа заказчика не вписывать в код.
- Допущения (блок «Hypothetical illustration…»), нехватка средств и предупреждения всегда рядом с результатом.
- Тёмных зон на странице нет. Фото не стоят между данными.
- Прокрутка только внутри таблиц, страница без горизонтального переполнения.

## 4. Проверки
Content Audit (4 секции), `test-calculator.js`, значения до/после для Member (A05 $141,666.67; пять строк), Financing (три строки с кредитом), Owner, flat и adverse, разные горизонты, ограничения продаж, малый лимит кредита. 5 ширин (1440/1024/768/390/320). Клавиатура и фокус (режимы, сценарии, вкладки показателей, выбор столбцов и баров, списки), контраст, консоль без ошибок. Что не проверено (Safari, Firefox, screen reader, Lighthouse), указать отдельно. Данные Controlled на публичный сайт не выводить без разрешения.

## 5. Отчёт
Формат как для Home. Дополни `07_QA/PROJECT_STATUS.md` и `07_QA/content-audit/finance.md`. `DECISIONS.md` не меняй.
