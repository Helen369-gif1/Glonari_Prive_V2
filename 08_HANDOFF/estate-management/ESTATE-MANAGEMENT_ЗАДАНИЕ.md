# Estate Management — задание (всё в одном документе)

Версия 0.2 · 16 декабря 2026 · страница `/estate-management`
Прототип: `08_HANDOFF/estate-management/estate-management.html` (открывать через Live Server). Светлые пустые блоки и тёмный экран в нём — места под ваши фото и видео, они подставятся сами, когда файлы окажутся в папке.

Композиция v0.2 (выбрана вами: основа варианта C, первый экран без плашки, экран 05 из B, экран 06 из A).

---

## 1. Что сказать Claude Code

Откройте Claude Code в папке проекта `Glonari_Prive_V2` и отправьте одно сообщение:

```
Выполни задание для Estate Management. Прочитай 08_HANDOFF/estate-management/CLAUDE_CODE_PROMPT.md и 08_HANDOFF/estate-management/ESTATE-MANAGEMENT_ЗАДАНИЕ.md и сделай всё по ним. Ничего не коммить и не пушь, не меняй видимость репозитория. В конце дай отчёт по образцу отчёта Home.
```

---

## 2. Куда класть файлы

Все фото и видео кладите в одну папку: **`04_ASSETS/masters/estate-management/`**. Имена строго как в таблице (латиница, дефисы, нижний регистр). Если файла нет, на странице остаётся нейтральный блок.

## 3. Сводная таблица

| № | Экран | Имя файла | Размер, px | Пропорции | Формат | Что в кадре |
|---|---|---|---|---|---|---|
| P1 | EM-01, весь первый экран (видео, текст и кнопка поверх) | `em-01-hero-loop.mp4` | 1920×1080, 8 с, петля | 16:9 | MP4 H.264, без звука, до 8 МБ | Утро в резиденции: дом «просыпается», незаметная работа сотрудников |
| P1p | EM-01, постер видео | `em-01-hero-poster.jpg` | 1920×1080 | 16:9 | JPG | Первый кадр видео |
| P2 | EM-02, мягкий фон за окном Gia (на сайте слегка размыт) | `em-02-bg.jpg` | 2400×1350 | 16:9 | JPG | Светлая терраса и сад днём, спокойно, без людей |
| P3 | EM-02, портрет Gia внутри окна | `em-02-gia.jpg` | 1600×2000 | 4:5 | JPG | Утверждённый образ Gia (файл `gia.jpg`), ничего не менять |
| P4 | EM-03, фото у правого края экрана рядом с заголовком | `em-03-photo.jpg` | 1800×1200 | 3:2 | JPG | Работа дома: подготовленный кабинет с папками и планшетом |
| P5 | EM-04, светлый фон за окном диалога (слева ~40% спокойные тона для заголовка) | `em-04-scene.jpg` | 2400×1350 | 16:9 | JPG | Светлая гостиная с накрытым к приезду гостей столом |
| P6 | EM-05, тёмный экран во весь размер (заголовок снизу слева, список справа) | `em-05-team.jpg` | 2400×1350 | 16:9 | JPG | Вечер, сдержанный тёплый свет, команда у дома, лица не в фокусе |
| P7 | EM-07, панорама под финальным текстом | `em-07-band.jpg` | 2400×480 | 5:1 | JPG | Резиденция на закате, широкая спокойная панорама |

Общее: JPG, sRGB, качество 90+, не больше 8 МБ каждый. Тот же визуальный мир, что на Home: современная светлая архитектура, тёплый естественный свет, без людей крупным планом. EM-06 (8.5%) и EM-07 (текст) без фото-фона.
Мобильная версия: ключевой объект в центре кадра (на телефоне кадр обрезается по бокам). EM-05 на телефоне показывает верхнюю часть кадра (420 px высотой), поэтому ничего важного внизу. EM-01: на телефоне кадр обрезается по центру 9:16, держите героя и свет в центре.

---

## 4. Промпты (английский)

Негативный промпт (общий для всех фото и видео):
```
text, captions, logos, watermarks, signage, distorted architecture, warped lines, extra floors, floating objects, oversaturated colors, heavy HDR, orange or yellow color cast, purple tint, plastic or CGI look, cartoon, illustration, stock-photo smiles, staged poses, extra fingers, deformed hands, distorted faces, duplicated people, clutter, lens flare, vignette, people looking into the camera
```

### P1 · `em-01-hero-loop.mp4` · 1920×1080, 8 s loop
```
Cinematic 16:9 video, 8 seconds, seamless loop, locked-off camera with a very slow push-in. A luxury private coastal residence in the first hour of morning: pale limestone architecture, long glass doors open to a terrace, an infinity pool as still as glass, soft cool blue shadows turning to warm light. Quiet signs of an estate being cared for without anyone intruding: a gardener far away raking gravel, a staff member in a dark neutral uniform crossing the terrace with a tray of linen, curtains moving slightly in the breeze, light slowly crossing the stone floor. Calm, unhurried, expensive. Natural color grading, soft contrast, no text. Keep the centre of the frame calm and darker for overlaid text.
```

### P1p · `em-01-hero-poster.jpg` · 1920×1080
```
First frame of the hero video above as a single photograph, 16:9, still morning light on a luxury coastal residence, terrace and infinity pool in a calm cool-to-warm palette, centre of the frame calm for overlaid text, sharp, natural grading.
```

### P2 · `em-02-bg.jpg` · 2400×1350, 16:9
```
Wide photograph of a bright shaded stone terrace and garden of a luxury private home in soft daylight: pale travertine floor, a long low outdoor sofa with ivory cushions, olive trees in stone planters, clipped boxwood, glimpse of the sea. Airy, very light, low contrast, soft focus background look. Warm ivory and sage tones, no people, no objects in the central area where a window will sit.
```

### P3 · `em-02-gia.jpg` · 1600×2000, 4:5
```
Use the approved Gia portrait (gia.jpg) as is. Do not regenerate or alter it.
```

### P4 · `em-03-photo.jpg` · 1800×1200, 3:2
```
Photograph of a quiet private estate office inside a luxury home: a pale oak desk, a tablet, neatly tabbed folders for service records and warranties, a vase of white flowers, a window onto a garden. Soft daylight from the left, calm light interior, shallow depth of field, ivory and warm grey palette. No faces, no readable text.
```

### P5 · `em-04-scene.jpg` · 2400×1350, 16:9
```
Wide bright photograph of a luxury living and dining room prepared for guests arriving for the weekend: long table set with white linen and glassware, fresh flowers, guest-room doors ajar in the distance, soft daylight through tall windows, warm pale palette. Left 40 percent of the frame is calm and light with few details so that a heading can sit over it. No people, no text.
```

### P6 · `em-05-team.jpg` · 2400×1350, 16:9
```
Wide documentary-style photograph at dusk in front of a luxury private residence: an estate manager and two staff members in dark neutral clothing talking quietly at the entrance, warm light from the windows, low-key natural grading, deep shadows at the bottom and left of the frame, faces turned away or small and softly out of focus. Serious, trustworthy, restrained. Top of the frame detailed, bottom third calm and dark for overlaid text.
```

### P7 · `em-07-band.jpg` · 2400×480, 5:1
```
Ultra-wide panoramic photograph of a luxury coastal residence at sunset, low horizon, long pale facade with warm lit windows, calm sea and a sky in soft rose and ivory tones, symmetrical calm composition, no people, no text.
```

---

## 5. Что нужно решить вам
1. Экран 07 сделан **светлым**, потому что лимит тёмных зон на странице две (D-006), и обе уже заняты: первый экран и экран 05. Если хотите тёмный финал, придётся убрать тёмную зону с другого экрана.
2. Кнопка «Request a Private Estate Consultation» стоит и на первом экране, и в финале (оба раза текст страницы из пакета заказчика).
3. Окна на экранах 02 и 04 имитируют интерфейс Gia и служат только иллюстрацией. Текст внутри остаётся оригинальным.
