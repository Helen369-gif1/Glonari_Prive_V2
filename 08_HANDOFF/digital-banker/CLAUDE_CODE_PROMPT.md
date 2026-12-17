# Задание для Claude Code: страница Digital Banker & Global Reserve (`/digital-banker`)

Прочитай `DIGITAL-BANKER_ЗАДАНИЕ.md` и этот файл.

1. Собери `06_WEBSITE/site/digital-banker.html` из прототипа `digital-banker/digital-banker.html`. Тексты берутся только из `page-content.json` (id `digital-banker`), дословно.
2. Общие стили и скрипты в прототипе: актуальная копия `_shared/`. Перенеси только новый блок `dbk-*` в конце `site.css` и правки в `site.js` (`digital-banker` в списках staged reveals и replay, `.dbk-hero` в селекторе шапки, блок слайдшоу в конце файла). Остальное не трогай.
3. Фото `digital-banker/media/dbk-*.jpg` скопируй в `06_WEBSITE/site/assets/img/digital-banker/`; мастера положи в `04_ASSETS/masters/digital-banker/`.
4. Ссылки: CTA ведёт на `member.html`, «Explore Financing» на `finance.html?mode=financing`.
5. Проверь: Content Audit 5 секций, 6 ширин без переполнения, replay анимаций, шрифты только Georgia/Arial, консоль без ошибок.
6. Ничего не коммить и не пушь, не меняй видимость репозитория.
