# HOME-01 scroll hero и HOME-02 — результаты проверок

Дата: 2026-12-18 · Инструмент: `06_WEBSITE/tools/qa_home_hero.mjs` (Node + Edge headless через CDP)

| Проверка | Статус | Детали |
|---|---|---|
| 1 Структура | PASS | {"cls":"chapter hero hero-scroll dark","sec":"HOME-01","pos":"sticky","h":900,"ih":900,"len":5.6,"v":true,"src":"http://127.0.0.1:60857/assets/video/home/home-01-hero-scroll-mobile.mp4","ov":"visible","hint":"true","media":"home-01-hero-scroll"} |
| 2 Видео листается (вперёд и назад) | PASS | p=0: 0/8s; p=0.3: 2.81/8s; p=0.6: 6.18/8s; p=0.9: 7.99/8s; p=0.6: 6.2/8s; p=0.3: 2.82/8s; p=0: 0/8s |
| 3 Текст по прогрессу, подсказка, шапка прозрачна внутри экрана | PASS | p=0: h1 1.00 body 0.00 hint 1.00 solid false; p=0.04: h1 1.00 body 0.00 hint 1.00 solid false; p=0.06: h1 1.00 body 0.00 hint 0.00 solid false; p=0.12: h1 0.50 body 0.00 hint 0.00 solid false; p=0.5: h1 0.00 body 0.00 hint 0.00 solid false; p=0.76: h1 0.00 body 0.50 hint 0.00 solid false; p=0.9: h1 0.00 body 1.00 hint 0.00 solid false; p=1: h1 0.00 body 1.00 hint 0.00 solid false |
| 3b Подсказка возвращается при p=0 | PASS | opacity=1 |
| 3c Шапка сплошная после выхода из секции | PASS |  |
| 3d Шапка прозрачна до конца секции (p=1, низ секции ниже шапки) | PASS |  |
| 4 Клавиатура: фокус на скрытой ссылке прокручивает к p≈0.8 | PASS | p=0.8 |
| 5 Скриншоты | PASS | 14 файлов → 07_QA/screenshots/home-hero/ |
| 6 Контраст H1 и абзацев/кнопок на кадре (≥4.5:1, самые светлые 2% пикселей) | FAIL | 320px: h1 2.41, подсказка 3.29, nav 4.63, абзацы 1.85, кнопка 5.25 / 375px: h1 2.52, подсказка 3.34, nav 4.72, абзацы 1.78, кнопка 3.92 / 768px: h1 3.42, подсказка 3.50, nav 3.17, абзацы 4.57, кнопка 4.69 / 1024px: h1 3.28, подсказка 3.49, nav 2.91, абзацы 6.61, кнопка 6.60 / 1440px: h1 3.15, подсказка 7.11, nav 2.86, абзацы 3.93, кнопка 4.56 / 1920px: h1 2.73, подсказка 1.81, nav 2.92, абзацы 3.94, кнопка 4.18 |
| 6b Шапка/подсказка (cream на кадре, ≥4.5:1) | FAIL | 320px: nav 4.63, подсказка 3.29 / 375px: nav 4.72, подсказка 3.34 / 768px: nav 3.17, подсказка 3.50 / 1024px: nav 2.91, подсказка 3.49 / 1440px: nav 2.86, подсказка 7.11 / 1920px: nav 2.92, подсказка 1.81 |
| 7 Горизонтальное переполнение | PASS | 320px: 0, 375px: 0, 768px: 0, 1024px: 0, 1440px: 0, 1920px: 0 |
| 8 Консоль и сеть | PASS | 0 ошибок |
| 9 Телефон: mobile-видео и mobile-постер, object-position 57% 50% | PASS | {"src":"http://127.0.0.1:60857/assets/video/home/home-01-hero-scroll-mobile.mp4","poster":"http://127.0.0.1:60857/assets/img/home/home-01-scroll-poster-mobile.jpg","fit":"57% 50%","w":1280} |
| 9b Компьютер: основное видео | PASS | {"src":"http://127.0.0.1:60857/assets/video/home/home-01-hero-scroll.mp4","w":1920} |
| 10 reduced-motion: обычный экран, постер, весь текст, без подсказки | PASS | {"pos":"relative","h":900,"ih":900,"h1":1,"body":1,"hint":"none","vid":"none","src":null} |
| 11 Без JS: обычный экран, весь текст, без подсказки | PASS | {"js":false,"pos":"relative","h":900,"h1":1,"body":1,"hint":"none"} |
| 12 Видео не загрузилось: статичная секция с постером и всем текстом | PASS | {"off":true,"pos":"relative","h":900,"h1":1,"body":1} |
| 13 estate-management.html: базовый .hero без изменений | PASS | {"cls":"chapter hero dark","overflow":"hidden","display":"flex","align":"center","h":900} |
| 14 HOME-02: только текст, две колонки, воздух над заголовком | PASS | {"id":"HOME-02","cls":"chapter bg-white","pin":false,"n":2,"x":[170,770],"w":[500,500],"pt":"200px","pb":"160px","gap":200,"ta":"center","fs":"22px","ln":"1px","links":["owner.html","member.html"]} |
| 14b HOME-02: 2 колонки ≥900 px, 1 колонка и горизонтальная линия <900 px, текст виден, без переполнения | PASS | [{"cols":2,"op":[1,1],"sw":0,"bt":"0px"},{"cols":1,"op":[1,1],"sw":0,"bt":"1px"},{"cols":1,"op":[1,1],"sw":0,"bt":"1px"}] |
| 14c HOME-02: появление повторяется при каждом возвращении | PASS | до 0, показ 1, ушли 0, снова 1 |
| 14d HOME-02: ссылки | PASS | owner.html, member.html |
| 14e HOME-02: reduced-motion и без JS — всё видно сразу | PASS | reduced 1,1; no-js 1,1 |
