# Property Owners — задание (всё в одном документе)

Версия 0.1 · 16 декабря 2026 · страница `/owner` (OWNER-01…09) · светлая тема с двумя тёмными экранами (первый и последний).
Все тексты заказчика на месте дословно (Content Audit: 9 секций, 0 расхождений). Типографика и цвета по дизайн-системе: Georgia, Arial.

## 1. Что сказать Claude Code

```
Выполни задание для Property Owners. Прочитай 08_HANDOFF/owner/CLAUDE_CODE_PROMPT.md и 08_HANDOFF/owner/OWNER_ЗАДАНИЕ.md и сделай всё по ним. Ничего не коммить и не пушь, не меняй видимость репозитория.
```

## 2. Фото

Все пять кадров взяты из вашей библиотеки `04_ASSETS/placeholders/` и лежат в `08_HANDOFF/owner/media/`. Настоящие файлы кладите в `04_ASSETS/masters/owner/` под теми же именами, они имеют приоритет.

| Экран | Файл | Размер, px | Пропорция | Сейчас стоит |
|---|---|---|---|---|
| OWNER-01, справа на всю высоту | own-01-hero.jpg | 1600×2000 | 4:5 | owners-01.png |
| OWNER-05, лента на всю ширину | own-05-band.jpg | 2400×900 | 8:3 (на сайте обрезается 21:8) | owners-03.png |
| OWNER-06, слева под заголовком | own-06-photo.jpg | 1200×1500 | 4:5 | owners-02.png |
| OWNER-08, маленькое фото справа от заголовка | own-08-photo.jpg | 800×1000 | 4:5 | owners-05.png |
| OWNER-09, фон закрытия | own-09-closing.jpg | 2400×1350 | 16:9 | owners-04.png |

Если нужны другие кадры, промпты (английский), общий negative: text, logos, watermarks, cartoon, oversaturated, HDR look.
- **own-01-hero:** vertical photograph of a woman seen from behind at an open tall window of a Parisian apartment at dusk, contemplative, warm interior, 4:5.
- **own-05-band:** wide photograph of a long modern lakeside pavilion at twilight with warm interior light and reflections, 8:3.
- **own-06-photo:** vertical photograph of a hand lifting a protective cover from outdoor furniture on a mountain terrace, 4:5.
- **own-08-photo:** vertical close photograph of hands signing documents at a leather-topped desk by a window, 4:5.
- **own-09-closing:** aerial photograph of a stone manor house in morning mist and autumn trees, 16:9.

Часть фото чёрно-белая и становится цветной при появлении на экране. Подпись «Illustrative imagery».

## 3. Композиция

| Секция | Решение |
|---|---|
| OWNER-01 | Тёмный экран: слева заголовок и абзац, справа вертикальное фото на всю высоту. На телефоне сначала текст, потом фото. |
| OWNER-02 | Слева текст, справа «книга затрат»: $20,000,000, 3%, $600,000 в год, $50,000 в месяц, 12 столбцов накопленных расходов по месяцам. |
| OWNER-03 | Слева вложенные круги «Potential Privé audience» и «Traditional buyers» (концептуальная схема), справа текст. |
| OWNER-04 | Один блок $20M («One title») и сетка из 200 блоков («200,000 GPA shares»), под ними два текстовых столбца. |
| OWNER-05 | Текст слева, справа цикл из четырёх элементов, названных в тексте заказчика; под ним чёрно-белая панорама. |
| OWNER-06 | Слева заголовок и фото, справа крупная первая фраза и три колонки (продажа части, заём, удержание) с линейкой 1–12 месяцев. |
| OWNER-07 | Текст слева, справа две полосы на одной шкале от нуля ($20.4M и $30M) с линией старта $20M; кнопка «Compare Your Property». |
| OWNER-08 | Пять этапов в горизонтальной последовательности, под ними две оставшиеся фразы. |
| OWNER-09 | Тёмный экран: заголовок «зажигается» по словам, абзац и главная кнопка «Request a Confidential Property Evaluation». |

Тёмных зон две: OWNER-01 и OWNER-09. Эффекты отключаются при `prefers-reduced-motion`.

## 4. Что нужно решить
1. **Цикл OWNER-05.** В brief заказчика «шесть этапов с подписанными стрелками», а в тексте названо четыре элемента (property assets, contracted Home revenue, operating performance, reinvestment). Цикл построен из этих четырёх. Для шести этапов нужны названия от заказчика.
2. **Подписи в схемах** («Illustrative debt-free estate», «Each year», «Each month», «One title», «200,000 GPA shares (each block is an illustrative 1,000 shares)», подписи полос в OWNER-07) мои, по смыслу текста. Их нужно утвердить, как и тексты Finance.
3. **Цифры в OWNER-02, 04, 07** взяты только из текста заказчика ($20M, 3%, $600,000, $50,000, 200,000 акций, $20.4M, $30M). Заказчик пишет: «Investment illustrations require publication approval», поэтому до публикации нужно его подтверждение.
4. **Стрелки OWNER-08** между этапами нарисованы оформлением, в тексте их нет. Исходный текст содержит стрелки «→».
5. Абзацы разбиты на предложения и группы без изменения слов и порядка. Это визуальное распределение.
