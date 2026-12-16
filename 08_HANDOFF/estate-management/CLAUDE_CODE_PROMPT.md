# Задание для Claude Code: страница Estate Management (композиция v0.2)

Страница `/estate-management`, секции ESTATE-MANAGEMENT-01…07. Вторая страница сайта после Home. Все общие правила те же, что в `08_HANDOFF/home/CLAUDE_CODE_PROMPT.md`, не коммить и не пушь, не меняй видимость репозитория.

## 1. Что читать
- `08_HANDOFF/estate-management/estate-management.html`: утверждённый прототип композиции.
- `08_HANDOFF/estate-management/ESTATE-MANAGEMENT_ЗАДАНИЕ.md`: имена и размеры фото и видео.
- `08_HANDOFF/_shared/css/site.css` и `js/site.js`: сравни с `06_WEBSITE/site/css/site.css` и `js/site.js`. Перенеси ТОЛЬКО новые правила после маркера `/* ===== Estate Management ... ===== */` и блок `Film sections` в js, не создавай вторую копию стилей, не меняй правила Home.
- Тексты: `01_CLIENT_SOURCE/.../specification/page-content.json`, страница `estate-management`.

## 2. Что собрать
- `06_WEBSITE/site/estate-management.html` с тем же header, footer, индексом глав (`.index.line`) и панелью Gia, что на Home.
- Фото и видео из `04_ASSETS/masters/estate-management/`: оптимизируй как для Home в `06_WEBSITE/site/assets/img/estate-management/`. Оригиналы не трогать. Если файла нет, оставь нейтральный блок.
- Alt-тексты на английском предложи в отчёте на утверждение.

## 3. Особенности страницы
- EM-01: полноэкранное видео (как HOME-01), центрированный H1, абзац и кнопка прямо на видео без плашки. Затенение как в D-013 (контраст H1 не ниже 3:1, текст и кнопка не ниже 4.5:1 на разных кадрах).
- EM-02: окно приложения (светлое, стеклянное) поверх размытого светлого фото, внутри портрет Gia и текст. Три точки в шапке окна декоративные.
- EM-03: шесть рядов с большими номерами 1–6. Номера и `8.5%` рисуются CSS из `data-n` (`::before`), в textContent их нет. Фото сдвинуто к правому краю и не перекрывает ряды.
- EM-04: диалог в окне над светлым фото. На десктопе секция высотой 330vh с sticky-сценой; ответы Gia появляются по ходу прокрутки (`data-at`, JS задаёт `--p`). Ниже 1024 px и при `prefers-reduced-motion` всё показано сразу.
- EM-05: тёмная зона, фото на весь экран, пять предложений появляются по прокрутке, список справа, заголовок снизу слева.
- EM-06: гигантская цифра 8.5% слева, заголовок справа, два абзаца в двух колонках под тонкой линией.
- EM-07: светлый финал (ivory), крупный заголовок, абзац, кнопка, панорама 5:1.
- Тёмных зон две: ESTATE-MANAGEMENT-01 и ESTATE-MANAGEMENT-05. Header и footer не считаются. Если заказчик захочет тёмный финал, вынеси вопрос в отчёт.
- Content Audit сравнивает склейку блоков внутри `[data-src=body]` с исходным абзацем после нормализации пробелов. Кавычки в цитате EM-04 «“Gia, we are hosting family this weekend.”» и пометка «Illustrative scenario:» сохраняются.
- Не показывай демо как работающую функцию. Gia открывается кнопкой в углу, вопрос в панели: «Can Gia coordinate my staff, maintenance and guest preparations?».
- CTA: «Request a Private Estate Consultation» → `consultation.html?interest=estate` (в EM-01 и EM-07).

## 4. Проверки (как для Home)
Content Audit, 5 ширин (1440/1024/768/390/320) без горизонтального переполнения, консоль и сеть без ошибок, клавиатура (меню, Gia, кнопки), контраст текста на видео и фото (EM-01, EM-04 заголовок на veil, EM-05), тёмные зоны ровно две, `prefers-reduced-motion`. Что не проверено (реальные Safari/Firefox, screen reader, Lighthouse), укажи отдельно.

## 5. Отчёт и документы
Формат отчёта как для Home. Дополни `07_QA/PROJECT_STATUS.md` и `07_QA/content-audit/estate-management.md`. Не меняй `DECISIONS.md`: новые вопросы выноси в отчёт.
