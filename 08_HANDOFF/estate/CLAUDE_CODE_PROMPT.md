# Задание для Claude Code: страница Individual Estate (`/collection/estate`)

Прочитай `ESTATE_ЗАДАНИЕ.md` (лежит рядом, если уже выдано заказчиком) и этот файл.

1. Собери `06_WEBSITE/site/estate.html` из прототипа `estate/estate.html`. Тексты берутся только из `page-content.json` (id `estate`), дословно. Путь на сайте `/collection/estate`, файл `estate.html`; ссылка «The Collection» в шапке остаётся на `collection.html`.
2. Общие стили и скрипты: актуальная копия `_shared/`. Перенеси только блок `est-*` в конце `site.css` (включая `.js .est-rv` и правило `prefers-reduced-motion` в конце) и правки в `site.js`: `estate` в списках staged reveals и replay; `.est-hero` в селекторе прозрачной шапки; модуль «Individual Estate: views switcher» в конце файла. Слайд-шоу-модуль не менять. Остальное не трогай.
3. Фото `estate/media/est-*.jpg` скопируй в `06_WEBSITE/site/assets/img/estate/`; мастера положи в `04_ASSETS/masters/estate/`.
4. Ссылки: CTA «Request a Private Viewing» ведёт на `consultation.html?interest=estate` (страницы пока нет). Кнопки Gia открывают панель Gia с вопросом «What are the property-specific terms and service scope?».
5. Проверь: Content Audit 4 секции, 6 ширин без переполнения, replay анимаций, переключатель видов в ESTATE-02 (мышь и клавиатура), шрифты только Georgia/Arial, консоль без ошибок.
6. Ничего не коммить и не пушь, не меняй видимость репозитория.
