# ASSET_REGISTER

Реестр ассетов сайта. Разделы по страницам пока не заполнены; ниже — только временные заглушки.

## Temporary

Временные изображения из `04_ASSETS/placeholders/` (оригиналы не изменяются). Применяются только к слотам, у которых нет файла в `04_ASSETS/masters/<страница>/`. Когда настоящий файл слота появится в masters, повторный запуск `python 06_WEBSITE/tools/build_estate.py` автоматически подставит его вместо заглушки, разметка не меняется. Alt заглушек: "Temporary placeholder image". Производные файлы: `06_WEBSITE/site/assets/img/placeholders/` (WebP + JPG, до 2400 px).

| Страница | Слот | Пропорции слота | Заглушка (04_ASSETS/placeholders/) | Мастер-файл слота (когда появится) |
|---|---|---|---|---|
| Estate Management | em-02-gia (EM-02, фото Gia) | вертикаль 3:5 | home-01-mobile.jpg (941×1672) | masters/estate-management/em-02-gia.jpg |
| Estate Management | em-07-band (EM-07, панорама) | широкая 5:1 | members-04b-owns.png (2172×724) | masters/estate-management/em-07-band.jpg |
| Home | — | — | заглушки не нужны: все слоты уже имеют мастер-файлы | — |

Примечание: em-04-scene и em-05-team сначала получили заглушки (consultation-01.png, gia-return.png), но в masters уже лежат настоящие em-04-scene.jpeg и em-05-team.jpg, поэтому сайт использует их.

### Financial Experience (временные, из 08_HANDOFF/finance/media/)
Сборка: `python 06_WEBSITE/tools/build_finance.py`. Если мастер появится в `04_ASSETS/masters/finance/` (те же имена), он автоматически заменит заглушку. Alt заглушек "Temporary placeholder image" (обёртки фото остаются `aria-hidden`: фото декоративные; с настоящим мастером alt пустой).

| Страница | Слот | Пропорции слота | Заглушка | Мастер-файл слота (когда появится) |
|---|---|---|---|---|
| Financial Experience | fin-01-hero (FINANCE-01, первый экран) | 16:9 | fin-01-hero.jpg (1269×675) | masters/finance/fin-01-hero.jpg (2400×1350) |
| Financial Experience | fin-02-band (пауза после калькулятора) | 21:8 | fin-02-band.jpg (1137×675) | masters/finance/fin-02-band.jpg (2400×915) |
| Financial Experience | fin-03-photo (FINANCE-03, рядом с выпиской) | 4:5 | fin-03-photo.jpg (1275×1077) | masters/finance/fin-03-photo.jpg (1200×1500) |

Заглушки Financial Experience по содержанию совпадают с фото из `masters/_old_package/` (coastal, penthouse, villa3). Размеры меньше заданных, на широких экранах возможна мягкость.

### Discover Privé (временные, из 08_HANDOFF/discover/media/)
Сборка: `python 06_WEBSITE/tools/build_discover.py` (запускать после `build_finance.py`). Если мастер появится в `04_ASSETS/masters/discover/` (те же имена), он автоматически заменит заглушку. Фото декоративные: alt пустой, обёртки `aria-hidden`, подпись «Illustrative imagery». Производные: `06_WEBSITE/site/assets/img/placeholders/disc-*`.

| Страница | Слот | Пропорции слота | Заглушка | Мастер-файл слота (когда появится) |
|---|---|---|---|---|
| Discover Privé | disc-01-hero (DISCOVER-01, низ тёмного экрана) | 5:2 | disc-01-hero.jpg (1203×483) | masters/discover/disc-01-hero.jpg (2400×960) |
| Discover Privé | disc-02-owner (DISCOVER-02, владелец) | 4:5 | disc-02-owner.jpg (1119×675, пропорция 5:3, обрезка по высоте object-fit) | masters/discover/disc-02-owner.jpg (1200×1500) |
| Discover Privé | disc-02-member (DISCOVER-02, участник) | 5:4 | disc-02-member.jpg (1056×675) | masters/discover/disc-02-member.jpg (1500×1200) |
| Discover Privé | disc-03-band (DISCOVER-03, лента) | 5:2 | disc-03-band.jpg (1203×483, тот же файл, что disc-01-hero) | masters/discover/disc-03-band.jpg (2400×960) |
| Discover Privé | disc-04-photo (DISCOVER-04) | 3:2 | disc-04-photo.jpg (1137×675) | masters/discover/disc-04-photo.jpg (1500×1000) |

Замечания: все пять кадров меньше заданных размеров (на широких экранах мягкость); disc-01-hero и disc-03-band — один и тот же файл (байт в байт); disc-02-owner вытянут из 5:3 в 4:5 обрезкой.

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
