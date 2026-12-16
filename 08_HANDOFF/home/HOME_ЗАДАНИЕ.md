# Home — задание (всё в одном документе)

Версия 1.1 · 16 декабря 2026 · страница `/` (HOME-01…12) · светлая тема с двумя тёмными экранами (первый и последний).
Страница переработана по приёмам записи Still Here: крупные цифры-украшения, фото разных форматов со смещёнными панелями, линейные списки, чёрно-белые фото, которые становятся цветными, поэтапное «зажигание» заголовков. Типографика и цвета по дизайн-системе: Georgia, Arial. Все тексты заказчика на месте дословно (Content Audit: 12 секций, 0 расхождений).

## 1. Что сказать Claude Code

```
Выполни задание для Home. Прочитай 08_HANDOFF/home/CLAUDE_CODE_PROMPT.md и 08_HANDOFF/home/HOME_ЗАДАНИЕ.md и сделай всё по ним. Ничего не коммить и не пушь, не меняй видимость репозитория.
```

## 2. Фото и видео

Сейчас в `08_HANDOFF/home/media/` стоят кадры из библиотеки `04_ASSETS/placeholders/` (подобраны по сюжету и пропорции, ширина 1100–3300 px). Настоящие файлы кладите в `04_ASSETS/masters/home/` под теми же именами, они имеют приоритет. Рекомендуемая ширина указана в таблице.

| Экран | Файл | Размер, px | Пропорция | Сейчас стоит |
|---|---|---|---|---|
| HOME-01 фон (и видео-петля поверх) | home-01-hero.jpg | 2400×1350 | 16:9 | coastal.jpg |
| HOME-01 видео, 8–12 с, без звука | home-01-hero-loop.mp4 + home-01-hero-poster.jpg | 1920×1080 | 16:9 | нет |
| HOME-02 владелец | home-02-owner.jpg | 1200×1500 | 4:5 | villa3.jpg |
| HOME-02 участник | home-02-member.jpg | 1500×1200 | 5:4 | arrival.jpg |
| HOME-04 справа на половину экрана | home-04-property.jpg | 1500×1875 | 4:5 | penthouse.jpg |
| HOME-05 | home-05-lifestyle.jpg | 1200×1200 | 1:1 | neighborhood.jpg |
| HOME-08 лента на ширину колонки | home-08-band.jpg | 2400×1029 | 21:9 | estate.jpg |
| HOME-09 Gia на весь экран | home-09-gia-scene.jpg | 2400×1350 | 16:9 | gia.jpg |
| HOME-10 Coastal Estates | home-10-coastal.jpg | 1800×1200 | 3:2 | coastal.jpg |
| HOME-10 Urban Residences | home-10-urban.jpg | 1200×1500 | 4:5 | penthouse.jpg |
| HOME-10 Waterfront Estates | home-10-waterfront.jpg | 1080×1350 | 4:5 | villa2.jpg |
| HOME-10 Private Retreats | home-10-retreat.jpg | 1920×1200 | 16:10 | villa3.jpg |
| HOME-12 фон | home-12-closing.jpg | 2400×1350 | 16:9 | estate.jpg |

Если у вас есть кадры лучше и крупнее, сначала подберите их из своей библиотеки по пропорции и сюжету, а промпты ниже используйте только для недостающих.

Промпты (английский), общий negative: text, logos, watermarks, people (кроме HOME-09), cartoon, oversaturated, HDR look.
- **home-01-hero:** Cinematic wide photograph of a modern luxury coastal residence at sunset, infinity pool reflecting warm sky, calm sea, dark upper area for the title, natural colours, 16:9.
- **home-01-hero-loop:** Slow cinematic drone drift toward a hillside estate at golden hour, gentle water movement, no people, seamless 10 s loop, 1080p.
- **home-02-owner:** Vertical photograph of an elegant villa terrace with olive tree and pool at dusk, glass facade, 4:5.
- **home-02-member:** Arched stone entrance of a private residence at dusk, olive trees in planters, warm light through glass doors, 5:4.
- **home-04-property:** Interior of a penthouse living room, floor-to-ceiling windows, city skyline at sunset, warm neutral palette, 4:5.
- **home-05-lifestyle:** Coastal hillside estate seen from above at golden hour, sea in the distance, 1:1.
- **home-08-band:** Panoramic photograph of a long modern residence at twilight, glowing windows, 21:9.
- **home-09-gia-scene:** Warm portrait of a smiling professional woman in a bright interior, soft background, space on the left for a text panel, 16:9. (Утверждённый образ Gia заменять только по согласованию.)
- **home-10-*:** coastal residence at sunset (3:2); city penthouse terrace at dusk (4:5); waterfront estate with dock and pool (4:5); private retreat among trees with long glass pavilion (16:10).
- **home-12-closing:** Quiet dusk exterior of a modern residence, dark sky, reflections, 16:9.

Подписи: «Illustrative imagery», у карусели «Illustrative collection concept», у HOME-04 «Conceptual illustration — not market-size data». Часть фото ч/б и становится цветной при появлении на экране.

## 3. Композиция

| Секция | Решение |
|---|---|
| HOME-01 | Тёмный экран: фото (или видео) на всю ширину, заголовок в две строки слева, абзацы и две кнопки. |
| HOME-02 | Две смещённые по высоте колонки с фото разных форматов и цифрами 1 и 2 (закреплённая сцена v0.7 убрана). |
| HOME-03 | Заголовок и абзац; шкала капитала $20M → $8M / $12M с крупными цифрами Arial. |
| HOME-04 | Текст слева, фото справа на половину экрана, концептуальные круги «аудитория». |
| HOME-05 | Текст и крупные цифры 8.5% / $141,667, справа фото и окно быстрого расчёта (ведёт в полный калькулятор с подставленными значениями). |
| HOME-06 | Цикл из шести этапов, этапы загораются при прокрутке (на широком экране секция закреплена). |
| HOME-07 | Четыре линейные строки с цифрами 1–4. |
| HOME-08 | Центрированный текст, фото-лента, окно Global Reserve поверх (пример, не живые данные). |
| HOME-09 | Фото Gia на весь экран, панель с текстом. |
| HOME-10 | Карусель из четырёх фото разных форматов. |
| HOME-11 | Заголовок «зажигается» по словам, абзац по центру. |
| HOME-12 | Тёмный экран: заголовок «зажигается», абзац и главная кнопка. |

Тёмных зон две: HOME-01 и HOME-12 (header и footer не считаются). Окно Global Reserve в HOME-08 тёмная карточка внутри светлой секции. Эффекты отключаются при `prefers-reduced-motion`.

## 4. Что нужно решить
1. **Подписи в цикле HOME-06** («Acquire properties» … «Review NAV+») и **четыре шага HOME-07** («Explore», «Evaluate», «Agree», «Experience») введены мной по смыслу текста заказчика; в исходных данных их нет. Их нужно согласовать с заказчиком или убрать.
2. **Значения Global Reserve в HOME-08** ($2,450,000, 24,500, $100.00) пример для макета, помечены как не живые данные. Заказчику нужно подтвердить цифры примера.
3. Заголовки HOME-01 и HOME-12 разбиты на две строки визуально, слова не менялись.
4. Фото низкого разрешения временные; без фото хорошего размера страница не будет выглядеть на финальном уровне.
