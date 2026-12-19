# ASSET_REGISTER

Реестр ассетов сайта. Разделы по страницам пока не заполнены; ниже — только временные заглушки.

## Temporary

Временные изображения из `04_ASSETS/placeholders/` (оригиналы не изменяются). Применяются только к слотам, у которых нет файла в `04_ASSETS/masters/<страница>/`. Когда настоящий файл слота появится в masters, повторный запуск `python 06_WEBSITE/tools/build_estate.py` автоматически подставит его вместо заглушки, разметка не меняется. Alt заглушек: "Temporary placeholder image". Производные файлы: `06_WEBSITE/site/assets/img/placeholders/` (WebP + JPG, до 2400 px).

| Слот | Файл | Откуда | Размер | Пропорция | Замечание |
|---|---|---|---|---|---|
| disc-01-hero (DISCOVER-01) | placeholders/disc-01-hero-{800…2400}.jpg/.webp | placeholders (owners-04.png через 08_HANDOFF/discover/media/) | 2400×1351 | 16:9, слот 5:2 (обрезка object-fit) | рекомендовано 2400×960: размер достаточен, небо вверху тёмное |
| disc-02-owner (DISCOVER-02) | placeholders/disc-02-owner-{800…1600}.jpg/.webp | placeholders (owners-02.png) | 1600×1999 | 4:5 | рекомендовано 1200×1500: достаточно |
| disc-02-member (DISCOVER-02) | placeholders/disc-02-member-{800…2400}.jpg/.webp | placeholders (members-03b.png) | 2400×1800 | 4:3, слот 5:4 | рекомендовано 1500×1200: достаточно |
| disc-03-band (DISCOVER-03) | placeholders/disc-03-band-{800…2048}.jpg/.webp | placeholders (members-04c-leave.png) | 2048×768 | 8:3, слот 5:2 | рекомендовано 2400×960: МЕНЬШЕ (исходник 2048 px), на широких экранах слегка мягче |
| disc-04-photo (DISCOVER-04) | placeholders/disc-04-photo-{800…2400}.jpg/.webp | placeholders (members-05c.png) | 2400×1351 | 16:9, слот 3:2 (обрезка) | рекомендовано 1500×1000: достаточно |

Masters для Discover отсутствуют (`04_ASSETS/masters/discover/` не существует). Все пять кадров разные (hero и band больше не один файл). Файлы собраны `build_discover.py` с суффиксами ширины (srcset); разметка и CSS не менялись. Устаревшие файлы прежней сборки (disc-01-hero-1203, disc-03-band-1203, disc-02-owner-1119, disc-02-member-1056, disc-04-photo-1137, *-1203/1119/1056/1137.webp) больше не используются страницей; удалять только с разрешения пользователя.

## Home — отчёт по подбору фото и видео (16.12.2026)

Порядок выбора: 1) мастер из `masters/home/` (уже подключён на `06_WEBSITE/site/index.html`), 2) `placeholders/`, 3) пустой слот. Все 13 слотов закрыты пунктом 1; заглушки из `placeholders/` и из `08_HANDOFF/home/media/` не подставлялись. Файлы сайта не менялись, оригиналы не тронуты. Производные лежат в `06_WEBSITE/site/assets/img/home/` (WebP + JPG, несколько ширин) и `assets/video/home/`.

Критерий «мало пикселей»: ширина мастера меньше 70 % рекомендованной из `08_HANDOFF/home/HOME_ЗАДАНИЕ.md`, либо слот другой пропорции и после обрезки по слоту (object-fit) эффективная ширина меньше 70 %.

| Слот | Файл (мастер → сайт) | Откуда | Размер, px | Пропорция файла (слота) | Замечание |
|---|---|---|---|---|---|
| HOME-01 видео | `masters/home/home-01-hero-loop.mp4` = `assets/video/home/home-01-hero-loop.mp4` (хеш совпадает, 4,3 МБ, h264, ~23 с) | 1 | 1344×768 | 16:9 (16:9) | Рекомендовано 1920×1080: ровно 70 %, на широких экранах мягкость. Без mobile-версии. |
| HOME-01 постер | `assets/img/home/home-01-hero-poster.jpg` (мастера нет, файл только на сайте) | 1 | 1344×768 | 16:9 (16:9) | **Мало пикселей**: 56 % от 2400. |
| HOME-02 owner | `home-02-owner.jpg` → `home-02-owner-{800,1200,1376}` | 1 | 1376×768 | 16:9 (4:5) | **Мало пикселей**: кадр горизонтальный, в 4:5 остаётся ~614 px (51 % от 1200). |
| HOME-02 member | `home-02-member.jpg` → `home-02-member-*` | 1 | 1376×768 | 16:9 (5:4) | **Мало пикселей** после обрезки: ~960 px (64 % от 1500). |
| HOME-04 property | `home-04-property.jpg` → `home-04-property-*` | 1 | 1376×768 | 16:9 (4:5) | **Мало пикселей**: ~614 px (41 % от 1500). |
| HOME-05 lifestyle | `home-05-lifestyle.jpeg` → `home-05-lifestyle-{800,1024}` | 1 | 1024×1024 | 1:1 (1:1) | 85 % от 1200, приемлемо. |
| HOME-08 band | `home-08-band.png` → `home-08-band-{800,1200,1600,1916}` | 1 | 1916×821 | 21:9 (21:9) | 80 % от 2400, приемлемо. |
| HOME-09 Gia scene | `home-09-gia-scene.png` → `home-09-gia-scene-{800,1200,1600,1672}` | 1 | 1672×941 | 16:9 (16:9) | Утверждённый образ, не заменялся. 69,7 % от 2400: **на границе, мало пикселей**. |
| HOME-09 Gia portrait | `home-09-gia-portrait.jpg` (353 КБ) | 1 | 1312×1199 | ~12:11 | В мастерах есть, **на боевой Home не подключён** (нет производных и ссылок в `index.html`). Оставлен как есть. |
| HOME-10 coastal | `home-10-coastal.jpg` → `home-10-coastal-*` | 1 | 1376×768 | 16:9 (3:2) | 76 % от 1800, но после обрезки в 3:2 по высоте 768 px эффективно ~1152 (64 %): на границе. |
| HOME-10 urban | `home-10-urban.png` → `home-10-urban-{800,1122}` | 1 | 1122×1402 | 4:5 (4:5) | 94 %, приемлемо. |
| HOME-10 waterfront | `home-10-waterfront.png` → `home-10-waterfront-{800,1122}` | 1 | 1122×1402 | 4:5 (4:5) | 104 %, приемлемо. |
| HOME-10 retreat | `home-10-retreat.jpg` → `home-10-retreat-*` | 1 | 1376×768 | 16:9 (16:10) | 72 % от 1920, на границе. |
| HOME-12 closing | `home-12-closing.jpg` → `home-12-closing-*` | 1 | 1376×768 | 16:9 (16:9) | **Мало пикселей**: 57 % от 2400. |

Дубликаты: один и тот же кадр в двух слотах Home не используется (проверено по хешам мастеров).

### Что осталось пустым (пункт 3)
Ничего: у каждого слота есть файл. Отдельных замечаний: нет мобильного кадра/видео для HOME-01 (`home-01-hero-mobile`), на телефоне показывается то же видео/постер 16:9; если нужна вертикальная версия, потребуется файл 941×1672 или больше (кандидат из placeholders: `home-01-mobile.jpg`, 941×1672, но она не подключена и не заменялась).

### Что мало пикселей
HOME-01 постер, HOME-02 owner, HOME-02 member, HOME-04 property, HOME-12 closing; на границе: HOME-01 видео (70 %), HOME-09 scene (69,7 %), HOME-10 coastal и retreat.

### Что в placeholders подошло бы лучше (предложение, без замены, нужно согласие)
Содержание кадров с текущими мастерами визуально не сверялось, прежде чем заменять, нужно посмотреть на сюжет.

| Слот | Сейчас | Кандидат из placeholders | Выигрыш |
|---|---|---|---|
| HOME-02 owner (4:5) | 1376×768 (16:9, обрезка) | `home-05-retreat.png` 2244×2804 | родной 4:5, в 4,6 раза больше эффективной ширины |
| HOME-04 property (4:5) | 1376×768 | `home-05-villa.png` 2244×2804 | родной 4:5, то же |
| HOME-02 member (5:4) | 1376×768 | `members-02a.png` 2896×2172 | почти 5:4 (4:3), крупный |
| HOME-12 closing (16:9) | 1376×768 | `consultation-01.png` 3344×1882 | 16:9, в 2,4 раза крупнее |
| HOME-10 coastal (3:2) | 1376×768 | `residence-coastal.png` 3072×2048 | родной 3:2, крупнее |
| HOME-10 retreat (16:10) | 1376×768 | `residence-retreat.png` 3072×2048 | 3:2, крупнее |
| HOME-10 urban (4:5) | 1122×1402 | `home-05-city.png` 2244×2804 | родной 4:5, вдвое крупнее |
| HOME-08 band (21:9) | 1916×821 | `owners-03.png` 3548×1774 (2:1) | крупнее |

HOME-09 Gia: замены нет, образ утверждён (`gia-01.png` вертикальный 2244×2804, как scene не подходит).

Следующий шаг: пользователь решает, какие кандидаты принять. После согласия кадры конвертируются (JPG 85–90, ширина ≤ 2400 / ≤ 1600 для портретов) в имена слотов; сборка Home в `06_WEBSITE/` при этом не требует правок HTML и CSS.

### Home — замены приняты и выполнены (16.12.2026)
Источник: `04_ASSETS/placeholders/` (оригиналы не тронуты). Новые мастера лежат в `masters/home/` под именами слотов (JPG, q88, ≤2400 px, портретные ≤1600 px); прежние мастера перенесены в `masters/home/_replaced/` (не удалены). Производные: `06_WEBSITE/site/assets/img/home/` (800/1200/1600/полная ширина, WebP + JPG), alt и размеры в `index.html` обновлены под новые кадры.

| Слот | Новый мастер | Источник (placeholders) | Размер, px | Пропорция файла (слота) | Прежний мастер (в `_replaced/`) |
|---|---|---|---|---|---|
| HOME-02 owner | home-02-owner.jpg | home-05-retreat.png | 1600×1999 | 4:5 (4:5) | home-02-owner.jpg, 1376×768 |
| HOME-02 member | home-02-member.jpg | members-02a.png | 2400×1800 | 4:3 (5:4, лёгкая обрезка) | home-02-member.jpg, 1376×768 |
| HOME-04 property | home-04-property.jpg | home-05-villa.png | 1600×1999 | 4:5 (4:5) | home-04-property.jpg, 1376×768 |
| HOME-10 coastal | home-10-coastal.jpg | residence-coastal.png | 2400×1600 | 3:2 (3:2) | home-10-coastal.jpg, 1376×768 |
| HOME-10 retreat | home-10-retreat.jpg | residence-retreat.png | 2400×1600 | 3:2 (16:10, лёгкая обрезка) | home-10-retreat.jpg, 1376×768 |
| HOME-10 urban | home-10-urban.jpg | home-05-city.png | 1600×1999 | 4:5 (4:5) | home-10-urban.png, 1122×1402 |
| HOME-12 closing | home-12-closing.jpg | consultation-01.png | 2400×1351 | 16:9 (16:9) | home-12-closing.jpg, 1376×768 |
| HOME-01 мобильный постер | home-01-hero-mobile.jpg | home-01-mobile.jpg | 941×1672 | 9:16 | нет |

Без изменений: видео `home-01-hero-loop.mp4`, постер `home-01-hero-poster.jpg`, HOME-09 Gia (scene и portrait), home-05-lifestyle, home-08-band, home-10-waterfront. Мало пикселей остаётся: постер HOME-01 (1344 px), мобильный постер (941 px, на крупных телефонах мягкость). Замечания: на кадре HOME-02 member есть человек (женщина у окна); новые кадры HOME-10 retreat (зимний, снег) и HOME-12 closing (тёмный вечер) отличаются по сезону и настроению от остальных.
Мобильный постер: у `<video>` HOME-01 атрибут `data-poster-mobile`; на ширине ≤767 px `site.js` ставит его как `poster`, само видео и его логика не менялись (`site/index.html`, `site/js/site.js`, `tools/build_home.py`).

## HOME-01 scroll-hero (18.12.2026)
| Файл (сайт) | Назначение | Размер | Замечание |
|---|---|---|---|
| `assets/video/home/home-01-hero-scroll.mp4` | видео, листается прокруткой (компьютер) | 1920×1080, 8 с, без звука, ~6,9 МБ | оригинал: `masters/home/TensorPix - Camera_entering_house_through_doors_9ceb2552.mp4` (в site/ не копировался) |
| `assets/video/home/home-01-hero-scroll-mobile.mp4` | то же, телефон (≤767 px) | 1280×720, ~3,1 МБ | object-position 57% 50% |
| `assets/img/home/home-01-scroll-poster.jpg` | постер, полный размер | см. файл | резерв |
| `assets/img/home/home-01-scroll-poster-1280.jpg` | постер компьютер (`poster`, фон без JS/reduced-motion) | 1280 px | |
| `assets/img/home/home-01-scroll-poster-mobile.jpg` | постер телефон | см. файл | |
Не используются на Home после этой правки: `home-01-hero-loop.mp4`, `home-01-hero-poster.jpg`, `home-01-hero-mobile.jpg` (файлы не удалены; строки HOME-01 выше в этой таблице устарели).

## HOME-02 без фото (18.12.2026)
`home-02-owner` и `home-02-member` (все размеры .jpg/.webp в `site/assets/img/home/`, мастера в `masters/home/`) больше не используются на Home: HOME-02 теперь только текст (D-025). Файлы не удалены. Строки HOME-02 в таблицах выше устарели.

## Замена HOME-10 (18.12.2026)
Фото HOME-10 (coastal, urban, waterfront, retreat) заменены на Sunny_Homes с разрешения пользователя. Оригиналы: `04_ASSETS/masters/home/sunny-homes/home-10-*-sunny-master.webp`. Производные: coastal/retreat 800/1200/1600/2048 (2048×1365), urban 800/1200/1600 (1600×1999), waterfront 800/1122 (1122×1402), jpg + webp. Старые `*-2400`, `*-1376`, `urban-1122` не используются, не удалены. Решение D-026.


## WEALTH-01: видео (18.12.2026)
| Файл | Описание |
|---|---|
| `06_WEBSITE/site/assets/video/wealth/wlt-01-hero.mp4` | Копия `home-01-hero-loop.mp4`, 1344x768, 23 с, 4.4 МБ. Poster: `assets/img/wealth/wlt-01-hero.jpg` |

## WEALTH: фото приняты как постоянные (19.12.2026, D-027)
| Файл (сайт) | Мастер | Статус |
|---|---|---|
| `assets/img/wealth/wlt-01-hero.jpg` (poster) | `masters/wealth/wlt-01-hero.jpg` | постоянный |
| `assets/img/wealth/wlt-02-photo.jpg` | `masters/wealth/wlt-02-photo.jpg` | постоянный |
| `assets/img/wealth/wlt-05-band.jpg` | `masters/wealth/wlt-05-band.jpg` | постоянный |
| `assets/img/wealth/wlt-07-closing.jpg` | `masters/wealth/wlt-07-closing.jpg` | постоянный |
| `assets/video/wealth/wlt-01-hero.mp4` | копия `masters/home/home-01-hero-loop.mp4` | постоянный |

## DISCOVER: фото приняты как постоянные (19.12.2026, D-028)
Производные `disc-01-hero`, `disc-02-owner`, `disc-02-member`, `disc-03-band`, `disc-04-photo` (jpg + webp): `06_WEBSITE/site/assets/img/discover/`. Мастера: `04_ASSETS/masters/discover/`. Строки о `placeholders/disc-*` выше устарели. Видео нет.

## Все страницы: временные фото приняты как постоянные (19.12.2026, D-029)
Member → `site/assets/img/member/`, Owner → `owner/`, Finance (Controlled) → `finance/`, Estate Management → `estate-management/` (`home-01-mobile-*`, `members-04b-owns-*`). Мастера: `masters/member|owner|finance|estate-management/`. `assets/img/placeholders/` на сайте больше не используется. Строки о `placeholders/` выше устарели.
