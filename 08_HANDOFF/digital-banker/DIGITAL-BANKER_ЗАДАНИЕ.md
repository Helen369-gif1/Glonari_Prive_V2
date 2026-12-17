# Digital Banker & Global Reserve: задание для Claude Code

Версия прототипа v0.3 · 17.12.2026 · страница `/digital-banker` (DIGITAL-BANKER-01…05) · светлая тема, тёмные только первый экран и карточки-виджеты (тёмных секций в середине страницы нет).

Все тексты заказчика на месте дословно (Content Audit: 5 секций из 5, расхождений 0).

## 1. Что сказать Claude Code

```
Выполни задание для Digital Banker. Прочитай 08_HANDOFF/digital-banker/CLAUDE_CODE_PROMPT.md и 08_HANDOFF/digital-banker/DIGITAL-BANKER_ЗАДАНИЕ.md и сделай всё по ним. Ничего не коммить и не пушь, не меняй видимость репозитория.
```

## 2. Фото

Сейчас стоят временные кадры из библиотеки. Часть фото чёрно-белые и становятся цветными, когда блок появляется на экране. Подпись под фото: «Illustrative imagery». Общий negative для всех промптов: `text, logos, watermarks, cartoon, oversaturated, HDR look`.

| Экран | Файл | Размер, px | Пропорция | Сейчас стоит |
|---|---|---|---|---|
| 01, слайд 1 (фон слайдшоу, текст слева, виджет справа) | `dbk-01-s1.jpg` | 2400 × 1350 | 16:9 | Дом у моря на закате, бассейн |
| 01, слайд 2 | `dbk-01-s2.jpg` | 2400 × 1350 | 16:9 | Терраса с видом на вечерний город |
| 01, слайд 3 | `dbk-01-s3.jpg` | 2400 × 1350 | 16:9 | Дом в горах, подогреваемый бассейн, снег |
| 01 и 02, плитка «Home experience» | `dbk-01-thumb.jpg`, `dbk-01-a.jpg` | 640 × 480 и 700 × 933 | 4:3 и 3:4 | Дом у моря на закате (ч/б → цвет) |
| 02, широкая полоса «отдохновение» (без текста) | `dbk-02-rest.jpg` | 2400 × 1029 | 21:9 | Комната с видом на море |
| 04, фото по центру на подложке (ч/б → цвет) | `dbk-04-photo.jpg` | 2000 × 1125 | 16:9 | Женщина у открытых дверей, море |
| 05, Gia (ч/б → цвет) | `dbk-05-gia.jpg` | 1000 × 1250 | 4:5 | Портрет Gia с Home |

Промпты (английский):

- **dbk-01-s1:** `Cinematic wide shot of a modern coastal residence at golden hour, infinity pool, calm sea, deep shadows on the left for text, refined, natural colour`
- **dbk-01-s2:** `Quiet private terrace at dusk above a city skyline, warm lanterns, a person relaxing with a glass, soft sky, space on the left for a heading, 16:9`
- **dbk-01-s3:** `Mountain retreat at blue hour, warm lit windows, steaming pool, snow and pines, calm and private, 16:9, darker on the left`
- **dbk-01-a:** `Coastal residence at sunset with cypress tree and pool, vertical 3:4, calm colours`
- **dbk-02-rest:** `Bright minimalist interior with a wooden desk and floor-to-ceiling windows onto a calm blue sea, linen curtains, serene, 21:9, no people`
- **dbk-04-photo:** `Woman standing at open glass doors looking at the sea from a bright living room, rocking chair, lemons on a stone table, warm daylight, 16:9`
- **dbk-05-gia:** `Warm professional portrait of a smiling woman in a cream blazer, soft background of an office with plants, natural light, 4:5`

## 3. Композиция

| Секция | Решение |
|---|---|
| DIGITAL-BANKER-01 | Слайдшоу из трёх слайдов на тёмной вуали. Заголовок не меняется, под ним на каждом слайде одно предложение, справа виджет: экран приложения, тёмная карточка Global Reserve, пара «Home experience» и Global Reserve со стрелками. Автопролистывание 7 секунд, внизу «назад», «пауза», точки, «вперёд». Все три предложения остаются в DOM. Шапка прозрачная, потом сплошная |
| DIGITAL-BANKER-02 | Тёмная панель-график с историей оценки (линия рисуется) → заголовок и абзац по центру → окно приложения с блоками Home и Global Reserve, все пункты из текста → два последних предложения в две колонки (первое курсивом) |
| Широкая полоса | Фото 21:9 на всю ширину без текста, подпись «Illustrative imagery» |
| DIGITAL-BANKER-03 | Только текст: заголовок, две колонки с контурными цифрами 01 и 02 (заливаются при появлении), ниже два последних предложения Georgia, второе курсивом |
| DIGITAL-BANKER-04 | Заголовок по центру, одно фото (примерно две трети ширины) на подложке, под ним две равные колонки текста |
| DIGITAL-BANKER-05 | Портрет Gia на подложке справа, текст слева, кнопка «Explore the Member Experience» (на `member.html`), кнопка с вопросом Gia, ссылка «Explore Financing» (на `finance.html?mode=financing`). На мобильном фото идёт перед текстом |

Плашек с цветной боковой полосой нет. Эффекты (смена слайдов, рисование графика, заливка цифр, ч/б → цвет) отключаются при `prefers-reduced-motion`: слайдшоу не листается само. Анимации повторяются каждый раз, когда блок возвращается на экран.

## 4. Что нужно решить

1. Подписи, которых нет в `page-content.json`: «Home experience», «Indicative valuation», «Indicative valuation history», «Date», «As of», «Illustrative date», «Illustrative example · not live data», «Illustrative imagery», название страницы над заголовком. Оставить или заменить?
2. Цифры в карточках и графике: 80,000 долей, $100.00 за долю, $8,000,000, долг $0, чистый капитал $8,000,000, дата «Dec 31, 2026 · illustrative date». Те же, что в Members и Your Wealth. Нужно утверждение заказчика.
3. Заменить ли временные фото на подготовленные по промптам выше.
4. В общем `site.js`: страница `digital-banker` в списках staged reveals и replay, класс `.dbk-hero` в селекторе шапки, блок слайдшоу в конце файла. Принять.
5. Страницы `collection.html`, `guide.html`, `partner.html`, `access.html`, `gia.html`, `consultation.html` ещё не собраны, ссылки на них пока никуда не ведут.
