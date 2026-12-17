# Your Wealth: задание для Claude Code

Версия прототипа v0.1 · 17.12.2026 · страница `/wealth` (WEALTH-01…07) · светлая тема, тёмные только первый экран, закрытие и карточка Global Reserve.

Все тексты заказчика на месте дословно (Content Audit: 7 секций из 7, расхождений 0).

## 1. Что сказать Claude Code

```
Выполни задание для Your Wealth. Прочитай 08_HANDOFF/wealth/CLAUDE_CODE_PROMPT.md и 08_HANDOFF/wealth/WEALTH_ЗАДАНИЕ.md и сделай всё по ним. Ничего не коммить и не пушь, не меняй видимость репозитория.
```

## 2. Фото

Сейчас стоят временные кадры из библиотеки. Часть фото чёрно-белые и становятся цветными, когда блок появляется на экране. Подпись под фото: «Illustrative imagery». Общий negative для всех промптов: `text, logos, watermarks, cartoon, oversaturated, HDR look`.

| Экран | Файл | Размер, px | Пропорция | Сейчас стоит |
|---|---|---|---|---|
| WEALTH-01, первый экран (на всю ширину, текст слева поверх) | `wlt-01-hero.jpg` | 2400 × 1350 | 16:9 | Каменный дом на склоне над фьордом на закате |
| WEALTH-02, высокое фото на подложке (ч/б → цвет) | `wlt-02-photo.jpg` | 1200 × 2000 | 3:5 | Стол с документами и ручкой у окна |
| WEALTH-05, широкая полоса над определениями (ч/б → цвет) | `wlt-05-band.jpg` | 2400 × 1029 | 21:9 | Женщина на террасе с видом на вечерний город |
| WEALTH-07, закрытие (тёмная вуаль, текст слева) | `wlt-07-closing.jpg` | 2400 × 1350 | 16:9 | Терраса резиденции в сумерках |

Промпты (английский):

- **wlt-01-hero:** `Cinematic wide shot of a quiet private estate at blue hour, warm lit windows, calm landscape, deep shadows on the left third for text, refined and understated, natural colour`
- **wlt-02-photo:** `Tall editorial photograph of a desk by a large window in soft daylight, signed documents and a fountain pen, shallow depth of field, serene, light and airy, vertical 3:5 composition`
- **wlt-05-band:** `Wide panoramic photograph of a person quietly looking over a city skyline at dusk from a private terrace, warm lamps, soft blanket, calm mood, 21:9 composition`
- **wlt-07-closing:** `Evening terrace of a luxury residence, warm lanterns, olive trees, soft twilight sky, empty space on the left for a heading, inviting and calm`

## 3. Композиция

| Секция | Решение |
|---|---|
| WEALTH-01 | Тёмный первый экран с фото, заголовок в одну строку-абзац, два абзаца в две колонки под тонкой линией. Шапка прозрачная, потом сплошная |
| WEALTH-02 | Высокое фото на светлой подложке слева (подложка сдвинута на 18 px и повторяет фото). Справа заголовок, абзацы и схема базы Class A с долей 50/50 без цифр сверх текста. Курсивная строка вместо плашки |
| WEALTH-03 | Слева текст, справа кольцо из шести стадий с подписанными стрелками. Стрелки и номера появляются по очереди. На мобильном кольцо заменено нумерованным списком |
| WEALTH-04 | Слева текст и кнопка Gia с вопросом из спецификации, справа схема сборки NAV+ из трёх составляющих без значений. Пунктирный блок: дисконтированные денежные потоки |
| WEALTH-05 | Широкая ч/б фото-полоса, ниже слева заголовок (на десктопе закреплён), справа три определения. Различаются шрифтом и маркером: полный, половинный и пунктирный круг |
| WEALTH-06 | Слева текст и ссылка «Explore Digital Banker» (на `digital-banker.html`), справа тёмная карточка Global Reserve с пометкой «Illustrative example · not live data» |
| WEALTH-07 | Тёмное закрытие с фото, заголовок подсвечивается по словам, кнопка «Explore the Financial Experience» ведёт на `finance.html` |

Тёмных секций в середине страницы нет. Плашек с цветной боковой полосой нет. Эффекты (рисование стрелок, линий, подсветка заголовка, смена ч/б на цвет) отключаются при `prefers-reduced-motion`. Анимации повторяются каждый раз, когда блок возвращается на экран.

## 4. Что нужно решить

1. Подписи, которых нет в `page-content.json`: «Structural illustration, not an offer», «Conceptual build-up, no values shown», «Illustrative cycle, not a guarantee of growth», подписи колонок NAV+, «Illustrative imagery». Оставить или заменить?
2. Цифры в карточке Global Reserve: 80,000 долей, $100.00, $8,000,000, долг $0, чистый капитал $8.0M, дата «Dec 31, 2026 · illustrative date». Те же, что в Members. Нужно утверждение заказчика.
3. Заменить ли временные фото на подготовленные по промптам выше.
4. В общем `site.js` три правки: страница `wealth` в списках staged reveals и replay, класс `.wlt-hero` в селекторе шапки. Принять.
5. Страница `digital-banker.html` ещё не собрана, ссылка из WEALTH-06 пока никуда не ведёт.
