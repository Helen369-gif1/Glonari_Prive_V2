# Discover Privé — задание (всё в одном документе)

Версия 0.1 · 16 декабря 2026 · страница `/discover` (DISCOVER-01…06) · светлая тема с двумя тёмными экранами (первый и последний).
Композиционные приёмы взяты из записи Still Here (цифры-украшения, фото разных форматов со смещёнными панелями, линейные списки, поэтапное «зажигание» заголовка, чёрно-белые фото, которые становятся цветными). Типографика и цвета остаются по дизайн-системе: Georgia, Arial, утверждённые цвета.

## 1. Что сказать Claude Code

```
Выполни задание для Discover Privé. Прочитай 08_HANDOFF/discover/CLAUDE_CODE_PROMPT.md и 08_HANDOFF/discover/DISCOVER_ЗАДАНИЕ.md и сделай всё по ним. Ничего не коммить и не пушь, не меняй видимость репозитория. В конце дай отчёт по образцу отчёта Home.
```

## 2. Фото

В прототипе стоят временные кадры из утверждённой библиотеки. Настоящие файлы кладёте в `04_ASSETS/masters/discover/` под теми же именами.

| Экран | Файл | Размер, px | Пропорция | Сейчас стоит |
|---|---|---|---|---|
| DISCOVER-01, на всю ширину в нижней половине | disc-01-hero.jpg | 2400×960 | 5:2 | estate.jpg (утверждённый кадр заказчика) |
| DISCOVER-02, владелец | disc-02-owner.jpg | 1200×1500 | 4:5 | neighborhood.jpg |
| DISCOVER-02, участник | disc-02-member.jpg | 1500×1200 | 5:4 | arrival.jpg |
| DISCOVER-03, лента на всю ширину | disc-03-band.jpg | 2400×960 | 5:2 | estate.jpg |
| DISCOVER-04 | disc-04-photo.jpg | 1500×1000 | 3:2 | penthouse.jpg |

Промпты (английский):
- **disc-01-hero** (небо наверху должно быть тёмным, дом по центру): Wide cinematic photograph of a modern luxury residence at blue hour, warm glowing interior windows, calm reflecting pool, deep dark sky in the upper third, quiet and refined, natural colours, no people, 5:2. Negative: text, logos, watermarks, people, cartoon, oversaturated, HDR look.
- **disc-02-owner:** Vertical aerial photograph of an elegant coastal hillside estate at golden hour, stone villas among trees, sea in the distance, soft light, 4:5. Same negatives.
- **disc-02-member:** Photograph of the arched stone entrance of a private residence at dusk, olive trees in planters, warm interior light through glass doors, 5:4. Same negatives.
- **disc-03-band:** Panoramic photograph of a residence with long horizontal lines at twilight, glowing windows, water in the foreground, 5:2, clear dark upper area. Same negatives.
- **disc-04-photo:** Interior photograph of a refined penthouse living room with floor-to-ceiling windows and a city view at sunset, warm neutral palette, 3:2. Same negatives.

Все фото подписаны «Illustrative imagery». Часть фото чёрно-белая и становится цветной при появлении на экране (эффект с Still Here).

## 3. Композиция

| Секция | Решение |
|---|---|
| DISCOVER-01 | Тёмный экран: фото дома по всей ширине внизу, заголовок в две строки слева на тёмном небе, под ним абзац. Строка «Discover Privé» над заголовком это название страницы. |
| DISCOVER-02 | Две смещённые по высоте колонки с фото разных форматов и крупными цифрами 1 и 2; под ними две оставшиеся фразы абзаца на линии. |
| DISCOVER-03 | Три шага лестницей на одной линии, цифры 1, 2, 3 крупные и заполняются цветом при появлении; широкая фото-лента ниже. |
| DISCOVER-04 | Слева заголовок с фото на тёмной подложке (на широком экране закреплены), справа четыре линейные строки с цифрами. |
| DISCOVER-05 | Слева три связанных утверждения, справа кольцо с тремя узлами и стрелками, замкнутое в цикл. При наведении утверждение и узел подсвечиваются. |
| DISCOVER-06 | Тёмный экран: заголовок большими буквами «зажигается» слово за словом при прокрутке, под ним абзац и две кнопки. |

Тёмных зон две: DISCOVER-01 и DISCOVER-06 (header и footer не считаются). На мобильном всё идёт в исходном порядке. Эффекты отключаются при `prefers-reduced-motion`.

## 4. Что нужно решить
1. **Цикл DISCOVER-05.** В brief заказчика «шесть этапов с подписанными стрелками», а в его тексте этапов нет, только три утверждения. Я построил цикл из этих трёх утверждений. Если нужны шесть этапов, их названия должен дать заказчик.
2. **Две кнопки в DISCOVER-06:** «Request a Private Consultation» (основная кнопка страницы) и «Read the Experience Guide» (ссылка заказчика). Обе из исходных данных.
3. Каждый из пунктов абзацев DISCOVER-02, 03, 04, 05 разбит на отдельные предложения без изменения слов и порядка. Это визуальное распределение.
4. Те же приёмы (цифры, чёрно-белые фото, «зажигание» заголовка) можно перенести на Home и Estate Management, если вам понравится результат.
