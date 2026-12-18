# HOME-01 scroll hero и HOME-02 — результаты проверок

Дата: 2026-12-18 · Инструмент: `06_WEBSITE/tools/qa_home_hero.mjs` (Node + Edge headless через CDP)

| Проверка | Статус | Детали |
|---|---|---|
| 1 Структура | PASS | {"cls":"chapter hero hero-scroll dark","sec":"HOME-01","pos":"sticky","h":900,"ih":900,"len":5.6,"v":true,"src":"http://127.0.0.1:58915/assets/video/home/home-01-hero-scroll-mobile.mp4","ov":"visible","hint":"true","media":"home-01-hero-scroll"} |
| 2 Видео листается (вперёд и назад) | PASS | p=0: 0/8s; p=0.3: 2.8/8s; p=0.6: 6.19/8s; p=0.9: 7.99/8s; p=0.6: 6.2/8s; p=0.3: 2.83/8s; p=0: 0/8s |
| 3 Текст по прогрессу, подсказка, шапка прозрачна внутри экрана | PASS | p=0: h1 1.00 body 0.00 hint 1.00 solid false; p=0.04: h1 1.00 body 0.00 hint 1.00 solid false; p=0.06: h1 1.00 body 0.00 hint 0.00 solid false; p=0.12: h1 0.50 body 0.00 hint 0.00 solid false; p=0.5: h1 0.00 body 0.00 hint 0.00 solid false; p=0.76: h1 0.00 body 0.50 hint 0.00 solid false; p=0.9: h1 0.00 body 1.00 hint 0.00 solid false; p=1: h1 0.00 body 1.00 hint 0.00 solid false |
| 3b Подсказка возвращается при p=0 | PASS | opacity=1 |
| 3c Шапка сплошная после выхода из секции | PASS |  |
| 3d Шапка прозрачна до конца секции (p=1, низ секции ниже шапки) | PASS |  |
| 4 Клавиатура: фокус на скрытой ссылке прокручивает к p≈0.8 | PASS | p=0.8 |
| 5 Скриншоты | PASS | 14 файлов → 07_QA/screenshots/home-hero/ |
| 6 Контраст H1 и абзацев/кнопок на кадре (≥4.5:1, самые светлые 2% пикселей) | PASS | 320px: h1 6.40, подсказка 10.75, nav 9.85, абзацы 7.15, кнопка 13.80 / 375px: h1 6.92, подсказка 10.80, nav 10.00, абзацы 7.01, кнопка 12.74 / 768px: h1 8.47, подсказка 13.09, nav 6.60, абзацы 11.78, кнопка 12.38 / 1024px: h1 7.86, подсказка 13.24, nav 6.16, абзацы 12.64, кнопка 12.94 / 1440px: h1 7.86, подсказка 14.79, nav 6.50, абзацы 14.12, кнопка 13.70 / 1920px: h1 7.30, подсказка 11.07, nav 6.75, абзацы 14.13, кнопка 13.73 |
| 6b Шапка/подсказка (cream на кадре, ≥4.5:1) | PASS | 320px: nav 9.85, подсказка 10.75 / 375px: nav 10.00, подсказка 10.80 / 768px: nav 6.60, подсказка 13.09 / 1024px: nav 6.16, подсказка 13.24 / 1440px: nav 6.50, подсказка 14.79 / 1920px: nav 6.75, подсказка 11.07 |
| 7 Горизонтальное переполнение | PASS | 320px: 0, 375px: 0, 768px: 0, 1024px: 0, 1440px: 0, 1920px: 0 |
| 8 Консоль и сеть | PASS | 0 ошибок |
| 9 Телефон: mobile-видео и mobile-постер, object-position 57% 50% | PASS | {"src":"http://127.0.0.1:58915/assets/video/home/home-01-hero-scroll-mobile.mp4","poster":"http://127.0.0.1:58915/assets/img/home/home-01-scroll-poster-mobile.jpg","fit":"57% 50%","w":1280} |
| 9b Компьютер: основное видео | PASS | {"src":"http://127.0.0.1:58915/assets/video/home/home-01-hero-scroll.mp4","w":1920} |
| 10 reduced-motion: обычный экран, постер, весь текст, без подсказки | PASS | {"pos":"relative","h":900,"ih":900,"h1":1,"body":1,"hint":"none","vid":"none","src":null} |
| 11 Без JS: обычный экран, весь текст, без подсказки | PASS | {"js":false,"pos":"relative","h":900,"h1":1,"body":1,"hint":"none"} |
| 12 Видео не загрузилось: статичная секция с постером и всем текстом | PASS | {"off":true,"pos":"relative","h":900,"h1":1,"body":1} |
| 13 estate-management.html: базовый .hero без изменений | PASS | {"cls":"chapter hero dark","overflow":"hidden","display":"flex","align":"center","h":900} |
| 14 HOME-02: только текст, две колонки, воздух над заголовком | PASS | {"id":"HOME-02","cls":"chapter bg-white","pin":false,"n":2,"x":[170,770],"w":[500,500],"pt":"200px","pb":"160px","gap":200,"ta":"center","fs":"22px","ln":"1px","links":["owner.html","member.html"]} |
| 14b HOME-02: 2 колонки ≥900 px, 1 колонка и горизонтальная линия <900 px, текст виден, без переполнения | PASS | [{"cols":2,"op":[1,1],"sw":0,"bt":"0px"},{"cols":1,"op":[1,1],"sw":0,"bt":"1px"},{"cols":1,"op":[1,1],"sw":0,"bt":"1px"}] |
| 14c HOME-02: появление повторяется при каждом возвращении | PASS | до 0, показ 1, ушли 0, снова 1 |
| 14d HOME-02: ссылки | PASS | owner.html, member.html |
| 14e HOME-02: reduced-motion и без JS — всё видно сразу | PASS | reduced 1,1; no-js 1,1 |
