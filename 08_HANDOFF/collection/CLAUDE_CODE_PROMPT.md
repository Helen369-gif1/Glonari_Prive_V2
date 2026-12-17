# Задание для Claude Code: страница The Private Estates Collection (`/collection`)

Прочитай `COLLECTION_ЗАДАНИЕ.md` (лежит рядом, если уже выдано заказчиком) и этот файл.

1. Собери `06_WEBSITE/site/collection.html` из прототипа `collection/collection.html`. Тексты берутся только из `page-content.json` (id `collection`), дословно.
2. Общие стили и скрипты: актуальная копия `_shared/`. Перенеси только блок `coll-*` в конце `site.css` и правки в `site.js` (`collection` в списках staged reveals и replay; `.coll-hero` в селекторе прозрачной шапки; слайд-шоу-модуль в конце файла должен искать `.dbk-hero, .coll-hero`). Первый экран — слайд-шоу из 4 фото (`col-01-s1..s4.jpg`) с левой вуалью; переиспользует классы `sl-*` страницы Digital Banker. Остальное не трогай.
3. Фото `collection/media/col-*.jpg` скопируй в `06_WEBSITE/site/assets/img/collection/`; мастера положи в `04_ASSETS/masters/collection/`.
4. Ссылки: CTA «Introduce a Home» ведёт на `consultation.html?interest=collection` (страницы пока нет).
5. Проверь: Content Audit 4 секции, 6 ширин без переполнения, replay анимаций, шрифты только Georgia/Arial, консоль без ошибок.
6. Ничего не коммить и не пушь, не меняй видимость репозитория.
