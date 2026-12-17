# Members — задание (всё в одном документе)

Версия 0.3 (принята) · 17 декабря 2026 · страница `/member` (MEMBER-01…13) · светлая тема; тёмные: первый экран, закрытие и одна тёмная секция в середине (MEMBER-10); лимит владельца: до двух тёмных секций в середине.
Все тексты заказчика на месте дословно (Content Audit: 13 секций, 0 расхождений). Типографика и цвета по дизайн-системе: Georgia, Arial.

## 1. Что сказать Claude Code

```
Выполни задание для Members. Прочитай 08_HANDOFF/member/CLAUDE_CODE_PROMPT.md и 08_HANDOFF/member/MEMBER_ЗАДАНИЕ.md и сделай всё по ним. Ничего не коммить и не пушь, не меняй видимость репозитория.
```

## 2. Фото и видео

Все кадры взяты из вашей библиотеки `04_ASSETS/placeholders/` и лежат в `08_HANDOFF/member/media/`. Настоящие файлы кладите в `04_ASSETS/masters/member/` под теми же именами, они имеют приоритет.

| Экран | Файл | Размер, px | Пропорция | Сейчас стоит |
|---|---|---|---|---|
| MEMBER-01, видео на весь первый экран, текст поверх | mem-01-hero-loop.mp4 | 1920×1080, 5 с, петля, без звука, до 2 МБ | 16:9 | members-gap.mp4 |
| MEMBER-01, постер видео (виден без видео и при `prefers-reduced-motion`) | mem-01-hero-poster.jpg | 1920×1080 | 16:9 | первый кадр members-gap.mp4 |
| MEMBER-02, лента из шести домов (прокручивается вбок; нечётные кадры 4:5, чётные квадратные) | mem-02-home-1.jpg … mem-02-home-6.jpg | 1200×1500 каждый | 4:5 (чётные на сайте обрезаются до 1:1) | members-loc-intro, -colorado, -florida, -minnesota, -texas, -colorado2 |
| MEMBER-03, лента на всю ширину под линиями | mem-03-band.jpg | 2400×800 | 3:1 (на сайте обрезается 21:9) | members-04b-owns.png |
| MEMBER-04, справа от текста, с бледной подложкой | mem-04-photo.jpg | 1200×1500 | 4:5 | members-04.png |
| MEMBER-05, портрет Gia слева (утверждённый портрет, без подписи «Illustrative imagery») | mem-05-gia.jpg | 1200×1500 | 4:5 | gia-avatar.jpg |
| MEMBER-06, три кадра одной полосой одинаковой высоты | mem-06-a.jpg, mem-06-b.jpg, mem-06-c.jpg | 1200×1500 каждый | 4:5 (на сайте обрезаются до 4:3 примерно) | gia-03-staff, gia-03-contractors, gia-03-systems |
| MEMBER-07, прибытие, большой кадр | mem-07-arrival.jpg | 2400×1350 | 16:9 | home-gia-arrival.png |
| MEMBER-07, неисправность прибора | mem-07-service.jpg | 1200×1500 | 4:5 | home-gia-diagnostics.png |
| MEMBER-08, слева, по высоте текста | mem-08-photo.jpg | 1200×1500 | 4:5 | gia-03-preferences.png |
| MEMBER-11, слева от списка способов | mem-11-photo.jpg | 1200×1500 | 4:5 | members-03-capital.png |
| MEMBER-12, фон заголовка | mem-12-band.jpg | 2400×1350 | 16:9 (на сайте обрезается 21:9) | members-05a.png |
| MEMBER-13, фон закрытия | mem-13-closing.jpg | 2400×1350 | 16:9 | members-05b.png |

Общий negative для всех промптов: text, logos, watermarks, cartoon, oversaturated, HDR look. Подпись «Illustrative imagery» стоит под всеми фото, кроме портрета Gia и видео. Часть фото чёрно-белая и становится цветной при появлении на экране.

Если нужны другие кадры, промпты (английский):
- **mem-01-hero-loop:** slow cinematic camera move across a candle-lit outdoor dining terrace above the sea at dusk, pool in the background, warm lanterns, calm and unhurried, 16:9, 5 seconds, seamless loop.
- **mem-02-home-1 … 6:** vertical architectural photographs of six different luxury homes in distinct landscapes (hill country, mountain valley, waterfront with palms, lakeside in autumn, city skyline at golden hour, desert mesa), natural light, 4:5. They are intentionally different regions of one program.
- **mem-03-band:** wide photograph of a man reading in a wicker chair in a sunlit desert-style courtyard with an arched gate and fountain, relaxed, 3:1.
- **mem-04-photo:** vertical photograph of a long stone dining table on a sea-view terrace at golden hour, bougainvillea, candles, 4:5.
- **mem-05-gia:** approved Gia portrait, warm smile, soft interior light, 4:5. Use the portrait approved by the client, do not generate a new person.
- **mem-06-a/b/c:** three vertical detail photographs: hands arranging white hydrangeas on a set table; a craftsman fitting a window frame; a clean mechanical room with a wall control panel and a service log, 4:5.
- **mem-07-arrival:** wide photograph of an estate driveway at dusk with lit stone gate posts, cypress trees and a manor in the distance, 16:9.
- **mem-07-service:** vertical photograph of a technician checking a pressure gauge on copper pipework while holding a tablet with a service log, stone wall and garden window behind, 4:5.
- **mem-08-photo:** vertical photograph of a guest bedroom with a warm lamp, folded towels and a bowl of fruit, autumn garden through the window, 4:5.
- **mem-11-photo:** vertical photograph of an infinity pool terrace at dusk with lit loungers and a sea horizon, soft candle light, 4:5.
- **mem-12-band:** wide photograph of a long dining table on a clifftop terrace at sunset, candles and figs, open doors to a living room with a fireplace, 16:9.
- **mem-13-closing:** photograph of a stone house entrance at night, arched glass door glowing, lanterns, olive trees in stone pots, 16:9.

## 3. Композиция

**Правило владельца: никаких плашек с рамкой и цветной полосой сбоку (рамка + левая линия). Выделение делается шрифтом и линией, не коробкой.** Опора: приёмы Still Here (крупные цифры, подписи под фото, рубленые списки, вынос фото из колонки) и ваши Home/Discover (бледная подложка под фото, контурные цифры, терракота). Секции намеренно не повторяют друг друга.

| Секция | Решение |
|---|---|
| MEMBER-01 | Тёмный экран: видео на весь первый экран, текст слева, затемнение слева. При `prefers-reduced-motion` вместо видео постер. |
| MEMBER-02 | Слева текст. Справа «уравнение капитала»: огромное контурное $20M, под ним одна полоса 40/60 (растёт слева направо), под ней $8M и $12M с подписями. Ниже лента из шести домов, выходящая за правый край, кадры разной высоты. |
| MEMBER-03 | Две колонки: слева «инвестиция» (GPA), справа «проживание» (подписка на Home), у каждой сверху цветная линия, крупная фраза и оговорка. Две линии под текстом сходятся в одну и «приводят» к широкому фото (линии рисуются при показе, повторяются при каждом возвращении). Ниже 800 px колонки идут друг за другом без линий. |
| MEMBER-04 | Слева заголовок, крупная фраза и четыре фразы 2×2, справа высокое фото на всю высоту текста с бледной подложкой. Ниже «книга расчёта» без рамки: два поля слева, справа огромные цифры «What you pay» и «What you own», ссылка на полный расчёт. |
| MEMBER-05 | Портрет Gia с подложкой, справа текст и две кнопки (вопросы Gia): они открывают панель Gia. |
| MEMBER-06 | Заголовок, под ним полоса из трёх фото одинаковой высоты, ниже слева «Tell Gia…» крупно и абзац, справа две оговорки с линиями. |
| MEMBER-07 | Две строки без панелей: широкий кадр прибытия слева и текст справа с пометкой «Illustrative experience» и схемой «запрос → Gia → менеджер»; ниже крупная фраза слева и портретное фото с подложкой справа. |
| MEMBER-08 | Слева фото по всей высоте текста с подложкой; справа заголовок, крупная фраза, три «переключателя» (Access / Spending approvals / Preferences, слова из фразы «You control…»), фраза о защите данных и фраза про экстренные службы курсивом Georgia с короткой терракотовой линией сверху (без рамки и плашки). |
| MEMBER-09 | Без фото: огромное контурное «8.5%» слева (оформление, берётся из текста), справа заголовок, две колонки и ссылка на Estate Management. |
| MEMBER-10 | Тёмная секция (единственная в середине страницы): слева светлый текст, справа концептуальная карточка Digital Banker / Global Reserve чуть светлее фона: $8,000,000, 80,000 акций, $100.00, долг $0, чистый капитал $8.0M. |
| MEMBER-11 | Слева высокое фото с подложкой по высоте текста, справа заголовок и три способа в виде ветки с цифрами 1, 2, 3, ниже остальные фразы и ссылка. |
| MEMBER-12 | Фотография с заголовком поверх, под ней шесть шагов по порядку текста (стрелки это оформление), внизу последняя фраза. |
| MEMBER-13 | Тёмный экран: фон-фото, заголовок «зажигается» по словам, абзац и главная кнопка «Request a Private Member Consultation». |

Подложка под фото всегда точно повторяет фото со смещением 18 px, подпись висит под ней. Лимит владельца: не больше двух тёмных секций в середине страницы; первый экран, закрытие и подвал в счёт не идут. На Members в середине одна тёмная секция, MEMBER-10 (по JSON заказчика карточка Global Reserve тёмная). **Анимации Members проигрываются заново при каждом возвращении блока на экран** (полоса капитала, линии, переключатели, схема, цифры, карточка, фото ч/б → цвет); как у Owners: наблюдатель с порогом .3 включает, второй наблюдатель снимает состояние, когда блок полностью ушёл с экрана. При `prefers-reduced-motion` всё видно сразу.

## 4. Что нужно решить

1. **MEMBER-10 тёмная секция** (решение владельца, как «dark concept card» в JSON заказчика). Лимит двух тёмных секций в середине страницы не нарушен (одна).
2. **Числа в карточке MEMBER-10** (80,000 акций, $100.00, $8,000,000, долг $0, дата «Dec 31, 2026») мои, согласованы с Home ($100.00 за акцию) и с примером $20M × 40% из текста. Нужны подтверждение заказчика и реальная дата индикативной оценки.
3. **Подписи в схемах и инструменте** мои, по смыслу текста и по design-полям заказчика: «Home value», «Illustrative GPA position (40%)», «Remaining of the original $20M», «Illustrative example, not an offer» (MEMBER-02); «Make it personal.», «What you pay: starting monthly Home fee at 8.5%», «What you own: initial GPA investment», «Open complete comparison» и подпись под полями (MEMBER-04, часть повторяет Home); «Your request», «Gia coordinates», «Estate Manager» (MEMBER-07); «Access», «Spending approvals», «Preferences» (MEMBER-08, переключатели, слова взяты из текста); «Digital Banker», «Global Reserve», «GPA shares», «Reference share value», «Illustrative debt», «Net equity» (MEMBER-10). Их нужно утвердить, как и тексты Finance (P-12).
4. **Цифры в MEMBER-02, 04** взяты только из текста заказчика ($20M, 40%, $8M, $12M, 8.5%, $1.7M, $141,667). Заказчик пишет «Investment illustrations require publication approval»; ссылки на `/finance` ведут на страницу с контролируемым доступом (P-05).
5. **MEMBER-09: «8.5%»** большая цифра это оформление, число взято из текста. **MEMBER-12: стрелки «→»** в исходном тексте заменены оформлением между шагами (как в OWNER-08). **MEMBER-11:** первая фраза разбита на три части по точкам с запятой; слова и порядок прежние.
6. **Фото Gia (MEMBER-05)** временно `gia-avatar.jpg`. Замените на утверждённый портрет Gia.
7. **Тёмные первый экран (MEMBER-01) и закрытие (MEMBER-13)** по Blueprint заказчика.
8. **Видео (MEMBER-01)** 1.5 МБ, 5 секунд; в Safari на iPhone при экономии энергии автозапуск может не сработать, тогда виден постер.
