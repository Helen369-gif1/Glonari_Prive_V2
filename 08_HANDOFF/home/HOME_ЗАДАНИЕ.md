# Home — задание (всё в одном документе)

Версия 0.7 · 15 декабря 2026 · страница Home (`/`)
Прототип: `08_HANDOFF/home/home.html` (открывать через Live Server). Пустые светлые блоки в нём — места под ваши фото и видео. Что положите в папку, то подставится само.

---

## 1. Что сказать Claude Code

Откройте Claude Code в папке проекта `Glonari_Prive_V2` и отправьте одно сообщение:

```
Выполни задание для Home. Прочитай 08_HANDOFF/home/CLAUDE_CODE_PROMPT.md и 08_HANDOFF/home/HOME_ЗАДАНИЕ.md и сделай всё по ним. Ничего не коммить и не пушь.
```

Подробные технические требования уже лежат в `CLAUDE_CODE_PROMPT.md`, копировать их в чат не нужно.

---

## 2. Куда класть файлы

Все фото и видео кладите в одну папку: **`04_ASSETS/masters/home/`**. Имена строго как в таблице (латиница, дефисы, нижний регистр), иначе страница не найдёт файл. Переименовывать потом не нужно. Логотип уже лежит в `04_ASSETS/logos/glonari-prive-logo.png`. Если ещё нет всех фото, кладите по мере готовности: страница подхватывает то, что есть.

## 3. Сводная таблица

| № | Экран | Имя файла | Размер, px | Пропорции | Формат | Что в кадре (коротко) |
|---|---|---|---|---|---|---|
| V1 | HOME-01, первый экран, видео на весь экран, текст по центру поверх | `home-01-hero-loop.mp4` | 1920×1080 | 16:9 | MP4 H.264, 24 fps, без звука, до 8 МБ | Сумерки, терраса резиденции у моря, бассейн, огни, медленный проезд камеры. 8 сек, бесшовный луп |
| V1p | HOME-01, постер | `home-01-hero-poster.jpg` | 1920×1080 | 16:9 | JPG | Первый кадр видео |
| P1 | HOME-02, фото слева, пока читается первый текст («For property owners») | `home-02-owner.jpg` | 2400×1600 | 3:2 | JPG | Фасад и вход в частную резиденцию, аллея, оливы |
| P2 | HOME-02, то же место, сменяется на втором тексте («For prospective members») | `home-02-member.jpg` | 2400×1600 | 3:2 | JPG | Гостиная с видом на море, жизнь в доме |
| P3 | HOME-04, правая половина экрана, на всю высоту, поверх фото два кольца | `home-04-property.jpg` | 2000×2000 | 1:1 | JPG | Большая резиденция в дневном свете, вид издалека, спокойный центр кадра |
| P4 | HOME-05, фото справа, поверх него окно расчёта | `home-05-lifestyle.jpg` | 1800×1800 | 1:1 | JPG | Семейный завтрак на террасе, без лиц крупным планом |
| P5 | HOME-08, широкая лента под текстом, окно Global Reserve налезает на её нижний край | `home-08-band.jpg` | 2400×1030 | 21:9 | JPG | Панорамный кабинет или терраса с видом на воду, рабочий стол, свет |
| P6 | HOME-09, фон всего экрана, текст в светлой панели слева | `home-09-gia-scene.jpg` | 2400×1350 | 16:9 | JPG | Gia (утверждённый образ) справа, интерьер, левая половина спокойная |
| P7 | HOME-10, карусель, 1-й слайд (широкий), «Coastal Estates» | `home-10-coastal.jpg` | 1800×1200 | 3:2 | JPG | Прибрежная резиденция снаружи |
| P8 | HOME-10, 2-й слайд (вертикальный), «Urban Residences» | `home-10-urban.jpg` | 1600×2000 | 4:5 | JPG | Городской пентхаус, терраса, панорама города |
| P9 | HOME-10, 3-й слайд (вертикальный), «Waterfront Estates» | `home-10-waterfront.jpg` | 1600×2000 | 4:5 | JPG | Резиденция на воде, причал |
| P10 | HOME-10, 4-й слайд (широкий), «Private Retreats» | `home-10-retreat.jpg` | 2400×1500 | 16:10 | JPG | Загородный дом в природе |
| P11 | HOME-12, фон финального экрана, текст по центру поверх | `home-12-closing.jpg` | 2400×1350 | 16:9 | JPG | Резиденция в синий час, тёплые окна, центр спокойный |

Общее для всех фото: JPG, sRGB, качество 90+, не больше 8 МБ каждый. Один и тот же визуальный мир: современная светлая архитектура из известняка, стекла и дуба, оливковые деревья, спокойное море. Реалистичная архитектурная и интерьерная съёмка, цвета естественные, без жёлтого или сиреневого оттенка, без HDR. Без текста, логотипов, водяных знаков и людей крупным планом.

Подписи «Illustrative collection concept» под слайдами карусели на сайте уже есть: это концептуальные образы, не реальные дома.

---

## 4. Промпты (английский)

Каждый промпт самодостаточный: вставляйте его целиком в генератор. Негативный промпт, если у вашего генератора есть такое поле, общий для всех фото:

**Negative (общий для фото):**
```
text, captions, logos, watermarks, signage, distorted architecture, warped lines, extra floors, floating objects, oversaturated colors, heavy HDR, orange or yellow color cast, purple tint, plastic or CGI look, cartoon, illustration, lens flare, blurry, low resolution, crowd, close-up faces
```

### V1 · Видео первого экрана · `home-01-hero-loop.mp4` · 1920×1080, 16:9, 8 секунд, бесшовный луп

Текст сайта лежит по центру кадра, поэтому в центре не должно быть резких деталей и ярких пятен. Кадр темнее среднего, в тёплых и синих тонах сумерек.

```
Cinematic 8-second looping shot of a contemporary luxury coastal residence at blue hour, just after sunset. The camera glides slowly forward and slightly to the right along a long infinity pool toward a low, horizontal villa of pale limestone, oak and floor-to-ceiling glass. The windows glow with warm interior light that reflects softly in the still pool water. Beyond the terrace the calm sea reflects a deep blue and soft rose sky. Slender olive trees move very gently in a light breeze; thin sheer curtains sway almost imperceptibly; tiny ripples shimmer on the pool. Real architectural film look, shot on a 35mm cinema lens, shallow depth of field kept subtle, smooth gimbal movement, very slow constant speed, no cuts. The center of the frame stays calm and low in contrast with soft darker tones, so white text can sit over it; brighter details stay near the lower edge and the far left and right. Seamless loop: the last frame matches the first frame exactly. Neutral true-to-life color grade, deep blues, warm amber window light, no oversaturation. No people in focus, no text, no logos, no watermark. 16:9, 1920x1080, 24 fps.
```
Negative: `text, captions, logos, watermark, fast motion, shaky camera, whip pan, lens flare, people faces, birds, cars, fireworks, warped architecture, cartoon look, 3D render look, flicker`

Если ваш генератор делает видео из картинки: сначала сделайте кадр V1p по промпту ниже, потом анимируйте его фразой: `Very slow forward camera glide, gentle ripples on the pool, curtains and olive leaves moving slightly, windows glowing steadily, seamless 8-second loop, no cuts.`

### V1p · Постер · `home-01-hero-poster.jpg` · 1920×1080

Первый кадр видео. Если видео сделано, просто сохраните из него первый кадр. Если нет, промпт:
```
Contemporary luxury coastal residence at blue hour, long infinity pool in the foreground reflecting warm glowing windows, low horizontal villa of pale limestone, oak and floor-to-ceiling glass, calm sea and a deep blue sky with a faint rose horizon, slender olive trees, wide cinematic composition, calm low-contrast center, realistic architectural photography, 16:9, no people, no text, no logos.
```

### P1 · `home-02-owner.jpg` · 2400×1600, 3:2

```
Wide architectural photograph of the entrance and facade of a refined private residence in soft late-morning daylight. A gravel drive lined with mature olive trees leads to a low, elegant villa of pale limestone with a large arched oak door, warm light visible inside the glass, a clean stone staircase and planters of lavender. Symmetrical, quiet, confident composition, camera at eye level, a slight sense of arrival. Neutral true-to-life colors, soft shadows, realistic editorial architectural photography, shot on a 24mm tilt-shift lens, high detail, no people, no text, no logos, 3:2.
```

### P2 · `home-02-member.jpg` · 2400×1600, 3:2

```
Interior photograph of a bright, refined living room of a luxury residence opening through floor-to-ceiling sliding glass to a stone terrace and a calm sea view. Pale linen sofas, a travertine coffee table with an open book and a ceramic bowl of lemons, light oak floor, a sculptural olive-wood stool, sheer curtains lifted slightly by the breeze. Soft natural daylight from the sea, relaxed lived-in feeling without clutter, no people in focus. Neutral true-to-life colors, realistic editorial interior photography, shot on a 24mm lens, high detail, 3:2, no text, no logos.
```

### P3 · `home-04-property.jpg` · 2000×2000, 1:1

В центре кадра поверх фото на сайте лежат два круга с подписями, поэтому центр должен быть спокойным (небо, ровная стена, вода), без мелких деталей.

```
Square architectural photograph of a large contemporary luxury estate seen from a distance across a still reflecting pool or calm bay, clear midday sky with a few soft clouds. A long low villa of pale stone and glass with several wings, terraces and a pergola, mature trees around it, the building placed in the lower third of the frame with a lot of calm sky and water above it. The center of the frame is quiet and uncluttered. Soft natural daylight, neutral true-to-life colors, realistic editorial architectural photography, shot on a 35mm lens, no people, no text, no logos, 1:1.
```

### P4 · `home-05-lifestyle.jpg` · 1800×1800, 1:1

```
Square lifestyle photograph of a relaxed late breakfast on the stone terrace of a luxury seaside home in soft morning light: a round linen-covered table with fresh orange juice, croissants, figs, coffee in white ceramic cups and an open book, rattan chairs, a ceramic vase with olive branches, the blue sea and a rocky coastline softly out of focus behind. No faces visible, at most a hand reaching for a cup. Warm but neutral color grading, shallow depth of field, realistic editorial lifestyle photography, shot on a 50mm lens, high detail, 1:1, no text, no logos.
```

### P5 · `home-08-band.jpg` · 2400×1030, 21:9

Нижняя часть ленты перекрывается окном интерфейса, поэтому главное в кадре держите в верхних двух третях.

```
Ultra-wide panoramic photograph from inside a calm modern private study or lounge of a luxury residence, looking out through a full-width window wall to a terrace and a wide expanse of sea and sky in soft daylight. A clean oak desk with a closed laptop, a notebook and a ceramic cup on the left, pale walls, light stone floor. The sea and horizon occupy the upper two thirds of the frame; the lower third is a simple, quiet floor and desk surface. Serene, orderly mood, neutral true-to-life colors, realistic editorial interior photography, shot on a 24mm lens, 21:9 panorama, no people, no text, no logos.
```

### P6 · `home-09-gia-scene.jpg` · 2400×1350, 16:9

Правило: использовать утверждённый образ Gia (файл `gia.jpg` в проекте). Лицо не менять. Левая половина кадра на сайте закрыта светлой панелью с текстом, поэтому Gia стоит в правой половине кадра.

```
Use the supplied approved portrait of Gia as the identity reference and keep her face, features and hair exactly the same. Wide 16:9 editorial photograph: Gia stands in the right third of the frame in a bright, refined interior of a luxury residence, relaxed professional posture, a calm confident expression and a slight natural smile, wearing a simple light cream blazer over a white top, holding a slim tablet loosely at her side. Behind her large windows with soft daylight and a blurred sea view, pale stone and oak surfaces. The left half of the frame is calm and empty: a softly blurred interior wall and window, no objects of interest. Natural window light, neutral true-to-life colors, realistic editorial photography, shot on an 85mm lens at f/2.8, shallow depth of field, no text, no logos, 16:9.
```
Negative: `different face, altered features, changed hair, heavy retouching, plastic skin, extra fingers, text, logo, watermark, any other person`

### P7 · `home-10-coastal.jpg` · 1800×1200, 3:2

```
Exterior of a contemporary luxury coastal residence of pale stone and glass with wide terraces facing the sea, an infinity pool at the terrace edge, wide establishing shot from the garden, horizon on the lower third, soft natural daylight, clear sky, calm blue sea, neutral true-to-life colors, realistic editorial architectural photography, high detail, no people, no text, no logos, 3:2.
```

### P8 · `home-10-urban.jpg` · 1600×2000, 4:5

```
Vertical editorial photograph of a luxury city penthouse terrace in bright midday light: floor-to-ceiling glass, a long outdoor lounge with cream cushions, olive trees in stone planters, a glass balustrade and a wide skyline of a modern city in soft haze behind. Calm, orderly composition, neutral clean colors, realistic architectural photography, shot on a 28mm lens, no people, no text, no logos, 4:5 vertical.
```

### P9 · `home-10-waterfront.jpg` · 1600×2000, 4:5

```
Vertical editorial photograph of a modern waterfront estate with a private wooden dock reaching into calm water, the glass and light timber facade reflected in the still surface, a small sailing boat moored at the dock, soft overcast natural light, neutral true-to-life colors, quiet and serene mood, realistic architectural photography, shot on a 35mm lens, no people, no text, no logos, 4:5 vertical.
```

### P10 · `home-10-retreat.jpg` · 2400×1500, 16:10

```
Wide establishing photograph of a private countryside retreat in nature: a low contemporary house of stone and dark timber with large windows and a green meadow in front, surrounded by tall pines and olive trees with soft mountains in the distance, morning light with thin mist in the valley, fresh neutral colors, serene mood, realistic architectural photography, shot on a 24mm lens, no people, no text, no logos, 16:10.
```

### P11 · `home-12-closing.jpg` · 2400×1350, 16:9

Текст сайта по центру, поэтому центр и верх спокойные и тёмные.

```
Wide cinematic photograph of a contemporary luxury residence at blue hour, low horizontal villa of pale stone and glass with warm glowing windows placed in the lower third of the frame, a still pool reflecting the lights, silhouettes of olive trees at the sides, and a deep blue evening sky filling the upper two thirds of the frame, calm and smooth with only a faint gradient. Quiet low-contrast center, realistic editorial architectural photography, shot on a 35mm lens, neutral true-to-life colors, no people, no text, no logos, 16:9.
```

---

## 5. Порядок действий

1. Распакуйте архив прямо в `08_HANDOFF/` с заменой файлов.
2. Откройте `08_HANDOFF/home/home.html` через Live Server и посмотрите прототип.
3. Скажите мне, что поправить. После вашего «одобряю» прототип считается утверждённым.
4. Кладите готовые фото и видео в `04_ASSETS/masters/home/`.
5. Закоммитьте и запушьте (GitHub Desktop), чтобы файлы были на втором компьютере.
6. В Claude Code отправьте сообщение из раздела 1.
