# Home — результаты проверок

Дата: 2026-12-18 · Инструмент: `06_WEBSITE/tools/qa_home.mjs` (Node + Edge headless через CDP)

| Проверка | Статус | Детали |
|---|---|---|
| 1 Content Audit | PASS | 46 проверок, расхождений: 0 |
| 2 Скриншоты | PASS | home-1440.png, home-1024.png, home-768.png, home-390.png, home-320.png → 07_QA/screenshots/home/ |
| 3 Переполнение (scrollWidth − clientWidth) | PASS | 1440px: 0, 1024px: 0, 768px: 0, 390px: 0, 320px: 0 |
| 4 Консоль JS / сеть | PASS | 0 ошибок на 5 ширинах |
| 5 Быстрый расчёт HOME-05 | PASS | по умолчанию $8,000,000 / $141,667; 15M/35% → $5,250,000 / $106,250; ссылка finance.html?mode=member&value=15000000&personal=5250000&qualification=35 |
| 6 Клавиатура и фокус | PASS | ✓ меню: Enter открывает; ✓ меню: Esc закрывает, фокус на кнопке; ✓ Gia: Enter открывает, фокус на «закрыть»; ✓ Gia: Esc закрывает, фокус возвращается на кнопку; ✓ поля расчёта: Tab переходит к qualification; ✓ поля расчёта: ввод с клавиатуры → $3,000,000 / $85,000; ✓ видимый фокус (outline ≥2px) на следующем элементе; ✓ мозаика HOME-10: 4 figure, все видны, нет горизонтального скролла; ✓ HOME-10 помещается в экран 1440x900 (допуск 0px); ✓ нет горизонтального скролла 1440x900; ✓ HOME-10 помещается в экран 1920x1080 (допуск 0px); ✓ нет горизонтального скролла 1920x1080; ✓ HOME-10 помещается в экран 1366x768 (допуск 60px); ✓ нет горизонтального скролла 1366x768 |
| 8 Тёмных зон ровно две | PASS | найдено: HOME-01, HOME-12 (шапка и подвал не считаются) |
| 7 Контраст (расчёт по computed styles) | PASS | 31/31 пар ≥ порога; мин. 4.7:1 |
| 7b Контраст текста на видео/фото (HOME-01, HOME-12) | FAIL | заголовки ≥3:1, текст и кнопки ≥4.5:1; худший случай (самые светлые 2% пикселей под текстом vs #FFFAF3; 1440 и 390 px; кадры видео 0/6/12/18 с; первое число — запас = контраст ÷ порог): 0.46 hero@390px t=0.9 P fs=21 ratio=2.08 need=4.5. По группам (минимум): closing@1440 heading(>=3): 20.22 (t=None) ok / closing@1440 text/btn(>=4.5): 20.22 (t=None) ok / closing@390 heading(>=3): 20.22 (t=None) ok / closing@390 text/btn(>=4.5): 20.22 (t=None) ok / hero@1440 heading(>=3): 9.88 (t=0.9) ok / hero@1440 text/btn(>=4.5): 3.91 (t=0.9) FAIL / hero@390 heading(>=3): 2.17 (t=0.9) FAIL / hero@390 text/btn(>=4.5): 2.08 (t=0.9) FAIL |
| 9 prefers-reduced-motion | PASS | видео на паузе: true; этапов кольца видно: 6/6; reveal opacity 1 |

## Контраст: все пары
- body text on white (HOME-02): 17.78:1 (порог 4.5, 22px)
- body text on ivory (HOME-03): 15.54:1 (порог 4.5, 18px)
- body on cream (HOME-05): 17.12:1 (порог 4.5, 18px)
- H2 on white: 17.78:1 (порог 3, 53px)
- link on white: 6.71:1 (порог 4.5, 16px)
- link on ivory: 5.86:1 (порог 4.5, 16px)
- link on cream: 6.46:1 (порог 4.5, 16px)
- muted caption (scale cap, ivory): 4.7:1 (порог 4.5, 15px)
- muted small (bignums, cream): 5.18:1 (порог 4.5, 14px)
- muted note in quick estimate (white): 5.38:1 (порог 4.5, 14px)
- results small on ivory tile: 4.7:1 (порог 4.5, 14px)
- reserve tiles small (ivory): 4.7:1 (порог 4.5, 13px)
- reserve big number: 6.71:1 (порог 3, 68px)
- reserve foot: 5.38:1 (порог 4.5, 13px)
- row numbers 01 (ivory): 5.86:1 (порог 3, 84px)
- ring label: 17.78:1 (порог 4.5, 21px)
- primary button: 4.84:1 (порог 4.5, 15px)
- ghost button on dark: 16.64:1 (порог 4.5, 17px)
- hero h1 (vs midnight): 16.64:1 (порог 3, 82px) — на фото: см. п. «текст на видео/фото»
- hero body (vs midnight): 16.64:1 (порог 3, 27px) — на фото: см. п. «текст на видео/фото»
- closing h2 (vs midnight): 16.64:1 (порог 3, 53px) — на фото: см. п. «текст на видео/фото»
- closing body (vs midnight): 16.64:1 (порог 4.5, 18px) — на фото: см. п. «текст на видео/фото»
- scene panel text: 16.78:1 (порог 4.5, 18px)
- footer link on midnight: 16.64:1 (порог 4.5, 15px) — на фото: см. п. «текст на видео/фото»
- footer tagline: 16.64:1 (порог 3, 24px)
- header nav on midnight (solid): 16.64:1 (порог 4.5, 15px) — на фото: см. п. «текст на видео/фото»
- Gia launch label: 17.78:1 (порог 4.5, 15px)
- Gia launch sub: 5.38:1 (порог 4.5, 13px)
- index chapter number: 6.71:1 (порог 4.5, 11px)
- index active: 6.71:1 (порог 4.5, 11px)
- field label: 17.78:1 (порог 4.5, 14px)
