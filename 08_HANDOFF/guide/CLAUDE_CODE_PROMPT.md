# Задание для Claude Code: страница Experience Guide (`/guide`)

Прочитай `GUIDE_ЗАДАНИЕ.md` (лежит рядом, если уже выдано заказчиком) и этот файл.

1. Собери `06_WEBSITE/site/guide.html` из прототипа `guide/guide.html`. Тексты страницы берутся из `page-content.json` (id `guide`), все 28 вопросов и ответов из `developer/general-guide.json` (поля `question`, `answer`, `topic`, `id`, `version`, `date`), дословно. Строка с метаданными: «Topic · ID · v2.0 · 11 Dec 2026». Поле `status` («Pending publication review») на странице не показывается. Генератор прототипа `gen.py` можно взять как образец.
2. Общие стили и скрипты: актуальная копия `_shared/`. Перенеси только блок `gui-*` в конце `site.css` (включая `.js .gui-rv` и правила `prefers-reduced-motion`) и правки в `site.js`: `guide` в списках staged reveals и replay, `.gui-hero` в селекторе прозрачной шапки, блок «Experience Guide: search, topic filters, accordion answers» в конце файла.
3. Первый экран: тёмный, строки настоящих вопросов гида бегут горизонтально в разные стороны (дублированный контент, `aria-hidden`), по центру заголовок и текст. Без фото и видео. При `prefers-reduced-motion` строки стоят на месте.
4. Поиск работает по вопросу, ответу и теме (все слова должны встретиться), совпадения подсвечиваются, при поиске раскрываются ответы с совпадением в тексте (до пяти). Фильтр по темам слева (на мобильном горизонтальные чипы). Прямая ссылка `guide.html#PRV-WEB-G13` раскрывает вопрос. Клавиша `/` ставит курсор в поиск. Служебные строки «questions» и «No matching question. Try another word or ask Gia.» минимальные, в `page-content.json` их нет, нужно подтверждение заказчика.
5. Ссылки «Explore related page →» ведут на страницы по `related_route` (`/` → `index.html`). Страниц `consultation.html` и `access.html` пока нет.
6. Фото `guide/media/gui-03-closing.jpg` (временное, из `04_ASSETS/placeholders/faq-hero.png`) положи в `06_WEBSITE/site/assets/img/guide/`.
7. Проверь: Content Audit 3 секции и 28 записей, 6 ширин без переполнения, replay анимаций, шрифты только Georgia/Arial, консоль без ошибок.
8. Ничего не коммить и не пушь, не меняй видимость репозитория.
