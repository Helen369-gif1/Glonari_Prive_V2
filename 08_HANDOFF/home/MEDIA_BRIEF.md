# Home — фото и видео: таблица заданий

Страница: Home (`/`) · версия 0.1 · 15 декабря 2026
Прототип: `08_HANDOFF/home/home.html` (на местах медиа сейчас пустые нейтральные блоки)

## Куда класть файлы

| Что | Папка |
|---|---|
| Ваши оригиналы (фото и видео), без обрезки и переименования потом | `04_ASSETS/masters/home/` |
| Прозрачный логотип | `04_ASSETS/logos/` (имя `glonari-prive-logo.png`) |
| Оптимизированные версии для сайта | `04_ASSETS/images/home/` — делает Claude Code, не вы |

Имена файлов — строго как в таблице ниже (латиница, дефисы, нижний регистр). Тогда Claude Code найдёт каждый файл сам.

## Общие требования к визуалу (из дизайн-системы)

- Реалистичная редакционная съёмка, естественный дневной свет, чистые нейтральные цвета. Без жёлтой/коричневой или сиреневой тонировки, без чрезмерного HDR, без «пластиковых» лиц.
- Без надписей, логотипов, водяных знаков и текста в кадре.
- Не повторять один и тот же дом в соседних кадрах. Чередовать общий план, средний план, деталь.
- Это иллюстративные (концептуальные) изображения. На сайте под ними подпись «Illustrative collection concept»; не выдавать за реальные доступные дома.
- Формат фото: JPG, sRGB, качество 90+, размер не больше 8 МБ каждый.

## Видео

| # | Секция | Где на странице | Имя файла | Формат и размер | Длительность | Содержание |
|---|---|---|---|---|---|---|
| V1 | HOME-01 (hero) | Видеоэкран на всю ширину и высоту первого экрана, заголовок и кнопки лежат поверх нижней части кадра. Низ кадра затемняется автоматически: оставьте внизу слева относительно спокойную зону | `home-01-hero-loop.mp4` | MP4 H.264, 1920×1080, 24 fps, без звука, до 8 МБ | 8 секунд, бесшовный луп | Спокойный план современной прибрежной резиденции: медленный проезд камеры вдоль террасы, лёгкое движение воды и занавесей. Людей крупным планом нет. Начальный и конечный кадры совпадают. На мобильном кадр обрезается по центру, главное держите в середине. |
| V1p | HOME-01 | Постер, пока видео грузится, и версия при отключённой анимации | `home-01-hero-poster.jpg` | JPG, 1920×1080 (16:9) | — | Первый кадр видео |

**Промпт для видео (английский):**

```
Slow cinematic camera drift along the terrace of a contemporary coastal residence in soft natural daylight, calm sea in the background with gentle shimmering water, sheer curtains moving very slightly in a light breeze, clean architecture of pale stone, glass and wood, neutral true-to-life colors, realistic editorial architectural film look, 16:9, 8 seconds, seamless loop where the last frame matches the first, steady camera, no people in focus, no text, no logos, no watermarks.
```

**Negative prompt:** `text, captions, logos, watermark, people faces, fast motion, shaky camera, lens flare, yellow or brown color cast, purple tint, oversaturated, HDR look, distorted architecture, cartoon, 3D render look`

## Фото

| # | Секция | Где на странице | Имя файла | Размер (px) | Пропорции | Свободное место / композиция | Мобильная версия |
|---|---|---|---|---|---|---|---|
| P1 | HOME-09 | Левая колонка во всю высоту секции (5/12 ширины), текст справа | `home-09-gia-portrait.jpg` | 1600×2000 | 4:5 | Портрет Gia, голова и плечи, лицо в верхней трети кадра, нейтральный светлый фон. Утверждённый образ Gia не менять | Идёт перед текстом на всю ширину, те же 4:5 |
| P2 | HOME-10 | Карусель, 1-й слайд, широкий | `home-10-coastal.jpg` | 1800×1200 | 3:2 | Прибрежная резиденция снаружи, общий план, горизонт на нижней трети | Полная ширина, 3:2 |
| P3 | HOME-10 | Карусель, 2-й слайд, вертикальный | `home-10-urban.jpg` | 1600×2000 | 4:5 | Городской пентхаус: фасад или терраса с видом на город, вертикаль | Полная ширина, 4:5 |
| P4 | HOME-10 | Карусель, 3-й слайд, вертикальный (ниже предыдущего) | `home-10-waterfront.jpg` | 1600×2000 | 4:5 | Резиденция на воде: причал или фасад у воды, вертикаль | Полная ширина, 4:5 |
| P5 | HOME-10 | Карусель, 4-й слайд, широкий | `home-10-retreat.jpg` | 2400×1500 | 16:10 | Частный загородный дом в природе: лес, горы или сад, общий план | Полная ширина, 16:10 |
| P7 | HOME-02 | Фото над текстом «For property owners», левая колонка, 4:3 | `home-02-owner.jpg` | 1600×1200 | 4:3 | Фасад или вход в частную резиденцию в мягком дневном свете, взгляд владельца: уверенный, спокойный кадр без людей | Полная ширина, 4:3 |
| P8 | HOME-02 | Фото над текстом «For prospective members», правая колонка (ниже левой на 72 px), 4:3 | `home-02-member.jpg` | 1600×1200 | 4:3 | Интерьер: светлая гостиная или терраса с видом, ощущение жизни в доме, без людей крупным планом | Полная ширина, 4:3 |
| P9 | HOME-12 | Фон финального экрана, под тёмным градиентом, текст по центру-слева | `home-12-closing.jpg` | 2400×1350 | 16:9 | Вечерний или сумеречный вид резиденции с тёплым светом окон; верхняя и левая части кадра спокойные, без деталей | По центру, обрезка 4:5 |
| P6 | Все страницы | Кнопка Gia в углу экрана | — отдельный файл не нужен | 256×256 | 1:1 | Claude Code вырежет круглую миниатюру из `home-09-gia-portrait.jpg` | — |

Названия категорий под кадрами P2–P5: Coastal Estates, Urban Residences, Waterfront Estates, Private Retreats.

### Промпты для фото (английский)

Для P7, P8, P9 (новые слоты): P7 `Elegant private residence entrance and facade in soft natural daylight, pale stone and wood, quiet confident composition, no people, neutral true-to-life colors, editorial architectural photography, 4:3`. P8 `Bright refined living room opening to a terrace with a calm view, natural daylight, pale materials, lived-in but uncluttered, no people in focus, editorial interior photography, 4:3`. P9 `Contemporary residence at dusk with warm glowing windows, calm upper and left areas of the frame, deep blue sky, realistic editorial architectural photography, 16:9`.

Если снимков нет и нужна генерация, используйте эти промпты в вашем генераторе. Из одного описания делайте несколько вариантов и выбирайте лучший.

**P2 · `home-10-coastal.jpg`, 3:2, 1800×1200**
```
Exterior of a contemporary luxury coastal residence, pale stone and glass, large terraces facing the sea, infinity pool, wide establishing shot from the garden, horizon on the lower third, soft natural daylight, clear sky, neutral true-to-life colors, realistic editorial architectural photography, high detail, no people, no text, no logos.
```

**P3 · `home-10-urban.jpg`, 4:5, 1600×2000**
```
Vertical editorial photograph of a luxury city penthouse terrace at midday, floor-to-ceiling glass, tasteful outdoor furniture, skyline view, natural daylight, neutral clean colors, realistic architectural photography, calm composition, no people, no text, no logos.
```

**P4 · `home-10-waterfront.jpg`, 4:5, 1600×2000**
```
Vertical editorial photograph of a modern waterfront estate with a private dock, glass and light timber facade reflected in calm water, soft overcast natural light, neutral true-to-life colors, realistic architectural photography, no people, no text, no logos.
```

**P5 · `home-10-retreat.jpg`, 16:10, 2400×1500**
```
Wide establishing photograph of a private countryside retreat in nature, low contemporary stone and timber house with large windows, surrounding trees and mountains, soft natural daylight, fresh neutral colors, realistic architectural photography, serene mood, no people, no text, no logos.
```

**P1 · `home-09-gia-portrait.jpg`, 4:5, 1600×2000**

Использовать утверждённый образ Gia заказчика. Новое лицо не придумывать. Если файл нужно воссоздать, подайте утверждённое изображение как референс и запретите менять лицо:
```
Use the supplied approved portrait of Gia as the identity reference and keep her face exactly the same. Professional head-and-shoulders portrait, face in the upper third, calm confident expression, soft natural window light, plain light neutral background, realistic editorial photography, 4:5 vertical, no text, no logos.
```
Negative: `different face, altered features, heavy retouching, plastic skin, text, logo, watermark`

## Чего не хватает на других страницах
Эта таблица закрывает только Home. Для Estate Management и других страниц списки будут в их заданиях.
