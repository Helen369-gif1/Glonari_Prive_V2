# Glonari Privé V2 — PAGE_DESIGN_BRIEFS
Версия 0.1 | 15 декабря 2026 | Рабочий проект, до утверждения скриншотов

## 1. Назначение и обязательные правила
Постраничная композиционная карта по `specification/page-content.json`, `sitemap.json`, `master-blueprint.md`, дизайн-системе v0.2 и таблице `Prive_V2_References.docx`. Все 90 исходных секций перечислены по ID; английские заголовки ниже служат идентификаторами, полный текст брать из MD/JSON заказчика, не отсюда. Референсы — ранее выбранные ссылки, не подтверждение актуальности их экранов. Новые скриншоты Claude еще не предоставлены: точные композиции предварительные.

Единые правила: Georgia Regular для заголовков, Arial Regular для текста, 18 px / 1.65 для основного текста; H2 clamp(33px, 3.9vw, 53px), line-height 1.08, отступ 24 px после заголовка и 18 px после абзаца. Остальные токены — строго v0.2. Контентная сетка до 1240 px, общие отступы и компоненты. Не менять типографику по референсу. Светлая тема — рабочее отклонение от Blueprint, до согласования только локально. Не менять порядок секций, CTA и содержание. При конфликте записать ID и согласовать. На мобильном сохранять порядок DOM, полную читаемость, фото и подпись вместе.

Для каждой секции перед реализацией записать имя конкретного файла скриншота, выбранный прием и статус согласования. Не копировать чужие фото, логотипы или тексты. Пропорции колонок ориентировочные; не сжимать текст ради фото. Проверять desktop/mobile и content audit. Коды L01–L13 соответствуют разделу 6 дизайн-системы.

## 2. Постраничные задания

### 01. Home
**Маршрут:** `/` | **Доступ:** Public | **CTA:** Request a Private Consultation

**Референсы (основной первым):** [Still Here](https://stillhere.hdfund.org/) · [Mercury](https://mercury.com/) · [Pacaso](https://www.pacaso.com/)

Редакционная главная: знакомство с программой, затем доказательная часть, Gia и недвижимость. Не рекламная цепочка полноэкранных фото.

| ID / исходный заголовок | Композиционное решение |
|---|---|
| HOME-01 — Exceptional Living. Intelligent Wealth. | L01: текст 5/12, светлая фотография дома 7/12; два исходных пути, без текста поверх фото. |
| HOME-02 — One Program. Two Distinct Opportunities. | L05: две равные текстовые колонки; эталон Georgia/Arial, полные абзацы, ссылки под ними. Не помещать текст в тесные карточки. |
| HOME-03 — Why Commit Everything to One Address? | L06: две сопоставимые полосы капитала; крупные числа без наклеек; условия непосредственно рядом. |
| HOME-04 — The Property May Not Be the Problem. The Financial Commitment May Be. | L06: пояснение слева, вложенные контуры аудиторий справа, без вымышленных масштабов. |
| HOME-05 — A More Intelligent Financial Experience. | L11: светлая зона быстрого расчета: поля слева, результаты справа, все условия рядом; полный расчет только по разрешению. |
| HOME-06 — Assets Generate Income. Income Acquires Assets. | L07: шесть стадий с подписями и стрелками, не создавать иллюзию гарантии роста. |
| HOME-07 — Your Home. Your Subscription. | L07: нумерованный горизонтальный процесс, на телефоне вертикальный. |
| HOME-08 — Your Wealth, In View. | L09: текст и светлый концепт интерфейса с указанными полями; отклонение от темной карточки — на согласование. |
| HOME-09 — Enjoy Your Estate. Leave the Management to Us. | L03: утвержденная Gia слева, полный текст и действие справа; не обещать действующий сервис без интеграции. |
| HOME-10 — The Private Estates Collection | L04: четыре фото 7/5 и 4/8 с подписями; отличать концепты от доступных объектов. |
| HOME-11 — The Intelligence Behind Your Home. | L02: сгруппированные подразделы с полным текстом и условиями; не повторять еще один портрет Gia без нужды. |
| HOME-12 — Your Next Chapter Begins With a Conversation. | L12: компактное светлое завершение, оригинальный CTA; замена темного фона требует согласования. |

**Приемка:** все исходные ID, абзацы, CTA, условия и доступ проверены; скриншоты desktop/mobile; никаких новых текстов или неподтвержденных функций.

### 02. Discover Privé
**Маршрут:** `/discover` | **Доступ:** Public | **CTA:** Request a Private Consultation

**Референсы (основной первым):** [Pacaso — How It Works](https://www.pacaso.com/how-it-works) · [Still Here](https://stillhere.hdfund.org/) · [Wealthsimple](https://www.wealthsimple.com/en-ca/)

Понятная глава о механизме программы, без превращения в финансовый отчет.

| ID / исходный заголовок | Композиционное решение |
|---|---|
| DISCOVER-01 — Where You Live. Where You Invest. | L01: текст и фото жилого пространства 6/6. |
| DISCOVER-02 — Two Ways to Participate. | L05: два равноправных пути с полными текстами. |
| DISCOVER-03 — From Your Home to Your Experience. | L07: исходная последовательность шагов, номера на общей оси. |
| DISCOVER-04 — The Business Behind the Home. | L02: длинные объяснения с заголовками и разделителями; фотография только при смысловой связи. |
| DISCOVER-05 — Better Operations. A Broader Economic Foundation. | L07: схема шести стадий с исходными подписями. |
| DISCOVER-06 — Discover the Relationship That Fits You. | L12: светлый компактный переход к консультации. |

**Приемка:** все исходные ID, абзацы, CTA, условия и доступ проверены; скриншоты desktop/mobile; никаких новых текстов или неподтвержденных функций.

### 03. Property Owners
**Маршрут:** `/owner` | **Доступ:** Public | **CTA:** Request a Confidential Property Evaluation

**Референсы (основной первым):** [Knight Frank Private Office](https://www.knightfrank.com/private-office) · [Arch](https://arch.com/) · [Pacaso — How It Works](https://www.pacaso.com/how-it-works)

Деловая страница для владельца; акцент на аргументах и прозрачности, не на рекламе продажи.

| ID / исходный заголовок | Композиционное решение |
|---|---|
| OWNER-01 — Reposition Your Wealth. | L01: фото резиденции 5/12 и текст 7/12. |
| OWNER-02 — The Cost of Waiting. | L06: финансовый пример на ivory, исходные затраты и условия вместе. |
| OWNER-03 — An Exceptional Property Deserves a Larger Audience. | L06: концептуальные вложенные контуры аудиторий, без статистики. |
| OWNER-04 — From One Title to Divisible Equity. | L08: сопоставление титула и позиции GPA/NAV+ с пояснениями. |
| OWNER-05 — How Your Wealth May Grow. | L07: шесть стадий цикла, условный характер роста. |
| OWNER-06 — Access Portions Rather Than Sell Everything. | L02: последовательные блоки объяснений, без одинаковых карточек. |
| OWNER-07 — See Your Complete Financial Picture. | L08: полный финансовый контекст, закрытые прогнозы не выдавать публично. |
| OWNER-08 — Your Owner Journey. | L07: шаги владельца по исходному порядку. |
| OWNER-09 — A Different Way to Move Forward. | L12: CTA оценки недвижимости в компактном светлом блоке. |

**Приемка:** все исходные ID, абзацы, CTA, условия и доступ проверены; скриншоты desktop/mobile; никаких новых текстов или неподтвержденных функций.

### 04. Members
**Маршрут:** `/member` | **Доступ:** Public | **CTA:** Request a Private Member Consultation

**Референсы (основной первым):** [Still Here](https://stillhere.hdfund.org/) · [Pacaso — How It Works](https://www.pacaso.com/how-it-works) · [Wealthsimple](https://www.wealthsimple.com/en-ca/)

Редакционная история участника: экономика, управление, жизненные сценарии, инвестиционная позиция.

| ID / исходный заголовок | Композиционное решение |
|---|---|
| MEMBER-01 — Own Your Wealth. Experience Your Home. | L01: текст и естественная фотография жизни дома. |
| MEMBER-02 — The Home You Want. A Different Capital Decision. | L06: сопоставимые полосы капитала и условия. |
| MEMBER-03 — Two Relationships. One Experience. | L05: два самостоятельных отношения, равные колонки. |
| MEMBER-04 — Know What You Pay. Know What You Own. | L11: быстрая оценка, отдельно плата и инвестиция; все условия рядом. |
| MEMBER-05 — A Home of This Caliber Deserves More Than a Concierge. | L03: утвержденный портрет Gia и содержательное объяснение. |
| MEMBER-06 — One Intelligent Point of Coordination. | L02: сгруппированные функции координации, допустимы небольшие фото деталей. |
| MEMBER-07 — Imagine a Week Without the Administrative Burden. | L04: сценарий недели как редакционный разворот с фото разного масштаба и явной маркировкой примера. |
| MEMBER-08 — A Management Experience Built Around Your Preferences. | L02: предпочтения и управление, чередовать текст с релевантными изображениями. |
| MEMBER-09 — Your Home Fee Reflects a Higher Level of Care. | L05: два полных текста о плате и уровне ухода. |
| MEMBER-10 — Your Global Reserve. Your Investment Position. | L09: светлый подписанный концепт Global Reserve; не реальные данные. |
| MEMBER-11 — Choose How You Fund Your Lifestyle. | L08: сопоставление способов финансирования с условиями доступа. |
| MEMBER-12 — Your Privé Member Journey. | L07: исходные шаги участника. |
| MEMBER-13 — Enjoy the Home. Keep the Bigger Picture in View. | L12: компактное завершение с исходным CTA. |

**Приемка:** все исходные ID, абзацы, CTA, условия и доступ проверены; скриншоты desktop/mobile; никаких новых текстов или неподтвержденных функций.

### 05. Your Wealth
**Маршрут:** `/wealth` | **Доступ:** Public | **CTA:** Explore the Financial Experience

**Референсы (основной первым):** [Wealthsimple](https://www.wealthsimple.com/en-ca/) · [Lombard Odier](https://www.lombardodier.com/) · [Arch](https://arch.com/)

Светлая информационная страница: определения и графики важнее фотографий.

| ID / исходный заголовок | Композиционное решение |
|---|---|
| WEALTH-01 — More Than Property Appreciation. | L01/L02: компактный текстовый hero, максимум одно спокойное фото. |
| WEALTH-02 — The Investment You Actually Own. | L05: равные колонки двух отношений с полным текстом. |
| WEALTH-03 — Assets Generate Income. Income Acquires Assets. | L07: шесть стадий, без обещания роста. |
| WEALTH-04 — Understanding NAV+. | L06: структурная схема NAV+ и пояснения, без выдуманных значений. |
| WEALTH-05 — Three Values. Three Different Meanings. | L02: три определения в последовательности, различия выделять типографикой. |
| WEALTH-06 — A View of Your Investment. | L09: подписанный концепт позиции, дата и условия. |
| WEALTH-07 — Make the Financial Picture Personal. | L12: переход к финансовому опыту. |

**Приемка:** все исходные ID, абзацы, CTA, условия и доступ проверены; скриншоты desktop/mobile; никаких новых текстов или неподтвержденных функций.

### 06. Digital Banker & Global Reserve
**Маршрут:** `/digital-banker` | **Доступ:** Public | **CTA:** Explore the Member Experience

**Референсы (основной первым):** [Mercury](https://mercury.com/) · [Addepar](https://addepar.com/) · [Origin](https://useorigin.com/)

Продуктовая страница: один интерфейс и пояснения вместо повторяющихся рекламных баннеров.

| ID / исходный заголовок | Композиционное решение |
|---|---|
| DIGITAL-BANKER-01 — Your Wealth, Organized Around Your Life. | L01/L09: текст и демонстрационный интерфейс, маркированный как концепт. |
| DIGITAL-BANKER-02 — See What You Hold. | L09: крупный обзор позиции с датой, долгом и net equity; светлая вариация на согласование. |
| DIGITAL-BANKER-03 — Understand Your Available Options. | L02: доступные варианты последовательно, без ложных действий. |
| DIGITAL-BANKER-04 — Your Residence Is a Separate Relationship. | L05: отдельные отношения проживания и инвестиций, исходные тексты. |
| DIGITAL-BANKER-05 — Ask Gia to Help You Understand. | L03: Gia и объяснение роли; действие доступно только при реализации. |

**Приемка:** все исходные ID, абзацы, CTA, условия и доступ проверены; скриншоты desktop/mobile; никаких новых текстов или неподтвержденных функций.

### 07. Estate Management
**Маршрут:** `/estate-management` | **Доступ:** Public | **CTA:** Request a Private Estate Consultation

**Референсы (основной первым):** [Still Here](https://stillhere.hdfund.org/) · [Quintessentially](https://quintessentially.com/) · [Knight Frank Private Office](https://www.knightfrank.com/private-office)

Основной образец редакционной фотокомпозиции; дом и персонал поддерживают текст, а не заменяют его.

| ID / исходный заголовок | Композиционное решение |
|---|---|
| ESTATE-MANAGEMENT-01 — Enjoy Your Estate. Leave the Management to Us. | L01: светлый интерьер или подготовка дома 7/12, текст 5/12. |
| ESTATE-MANAGEMENT-02 — Meet Your AI-Powered Home and Estate Manager. | L03: портрет утвержденной Gia и полный текст. |
| ESTATE-MANAGEMENT-03 — The Work Behind Exceptional Living. | L04: тематические фото персонала, сада и обслуживания 7/5 и 4/8; группы услуг сохранить по порядку, не добавлять услуг. |
| ESTATE-MANAGEMENT-04 — One Request. A Coordinated Response. | L04/L07: подписанный сценарий запроса и схема передачи человеку; фото лишь иллюстрирует. |
| ESTATE-MANAGEMENT-05 — A Human Team When It Matters. | L07: последовательность человеческого контроля, без выдуманных специалистов. |
| ESTATE-MANAGEMENT-06 — A Fee That Reflects the Estate. | L05: два равноправных блока о плате, условия рядом. |
| ESTATE-MANAGEMENT-07 — More Time to Enjoy What You Have Built. | L12: спокойное завершение с исходным приглашением. |

**Приемка:** все исходные ID, абзацы, CTA, условия и доступ проверены; скриншоты desktop/mobile; никаких новых текстов или неподтвержденных функций.

### 08. The Private Estates Collection
**Маршрут:** `/collection` | **Доступ:** Public | **CTA:** Introduce a Home

**Референсы (основной первым):** [Still Here](https://stillhere.hdfund.org/) · [Pacaso](https://www.pacaso.com/) · [Knight Frank Private Office](https://www.knightfrank.com/private-office)

Архитектурная редакционная галерея, а не набор одинаковых продающих карточек.

| ID / исходный заголовок | Композиционное решение |
|---|---|
| COLLECTION-01 — Exceptional Places. Exceptional Possibilities. | L01: компактное вступление и одно фото. |
| COLLECTION-02 — A Collection of Possibilities. | L04: четыре исходных категории, 7/5 и 4/8, разные пропорции; маркировка концептов, фильтры только при подтвержденных данных. |
| COLLECTION-03 — The Home You Want May Not Be Here Yet. | L05: два полных абзаца, одинаковый вес. |
| COLLECTION-04 — Begin With the Residence You Want. | L12: исходный CTA знакомства с домом; не подразумевать наличие объекта. |

**Приемка:** все исходные ID, абзацы, CTA, условия и доступ проверены; скриншоты desktop/mobile; никаких новых текстов или неподтвержденных функций.

### 09. Individual Estate
**Маршрут:** `/collection/estate` | **Доступ:** Conditional | **CTA:** Request a Private Viewing

**Референсы (основной первым):** [Pacaso](https://www.pacaso.com/) · [Knight Frank Private Office](https://www.knightfrank.com/private-office) · [Still Here](https://stillhere.hdfund.org/)

Условно доступная страница конкретного проверенного объекта.

| ID / исходный заголовок | Композиционное решение |
|---|---|
| ESTATE-01 — An Exceptional Residence, Presented Individually. | L01: проверенное фото и сведения, без вымышленных адресов. |
| ESTATE-02 — Discover the Residence. | L04: четыре кадра/вида по утвержденному объекту, подписи и доступность. |
| ESTATE-03 — Your Property-Specific Financial Experience. | L11: объектный расчет только при разрешении, условия рядом. |
| ESTATE-04 — A Home and Estate Management Experience Tailored to the Property. | L03: Gia и описание управления конкретным объектом. |

**Приемка:** все исходные ID, абзацы, CTA, условия и доступ проверены; скриншоты desktop/mobile; никаких новых текстов или неподтвержденных функций.

### 10. Meet Gia
**Маршрут:** `/gia` | **Доступ:** Public | **CTA:** Start a Conversation with Gia

**Референсы (основной первым):** [Origin](https://useorigin.com/) · [Still Here](https://stillhere.hdfund.org/) · [Quintessentially](https://quintessentially.com/)

Человеческое представление технологий, не обещание автономного управления.

| ID / исходный заголовок | Композиционное решение |
|---|---|
| GIA-01 — A Personal Guide to Glonari Privé. | L01: утвержденный портрет Gia, полный исходный текст. |
| GIA-02 — Ask. Explore. Understand. | L09/L02: примеры функций в сгруппированных подразделах; сценарии лишь из утвержденных материалов. |
| GIA-03 — Your Assistant, Wherever You Are. | L05: два полных блока о способах доступа. |
| GIA-04 — Let Gia Help You Find the Right Next Step. | L12: исходный CTA, реальный запуск только после интеграции. |

**Приемка:** все исходные ID, абзацы, CTA, условия и доступ проверены; скриншоты desktop/mobile; никаких новых текстов или неподтвержденных функций.

### 11. Partner Network
**Маршрут:** `/partner` | **Доступ:** Public | **CTA:** Request Consideration for the Partner Network

**Референсы (основной первым):** [Juniper Square](https://www.junipersquare.com/) · [Knight Frank Private Office](https://www.knightfrank.com/private-office) · [Arch](https://arch.com/)

Деловая редакционная страница для партнеров, без закрытых коммерческих условий.

| ID / исходный заголовок | Композиционное решение |
|---|---|
| PARTNER-01 — Exceptional Properties. Exceptional Clients. New Opportunities. | L01: компактное вступление, деловое фото при наличии. |
| PARTNER-02 — One Partnership. Two Distinct Opportunities. | L05: два равноценных пути, полный текст. |
| PARTNER-03 — Expand the Opportunity Within Your Client Portfolio. | L06: концептуальная аудитория, не статистика. |
| PARTNER-04 — Client Success Builds Your Business. | L02: группы преимуществ с исходными условиями. |
| PARTNER-05 — Your Relationships. Our Capabilities. | L07: последовательность сотрудничества. |
| PARTNER-06 — An Invitation to a Select Few. | L12: форма/переход по исходному CTA; закрытый процесс отдельно. |

**Приемка:** все исходные ID, абзацы, CTA, условия и доступ проверены; скриншоты desktop/mobile; никаких новых текстов или неподтвержденных функций.

### 12. Experience Guide
**Маршрут:** `/guide` | **Доступ:** Public | **CTA:** Ask Gia About Privé

**Референсы (основной первым):** [Wealthsimple Help Centre](https://help.wealthsimple.com/) · [Wealthsimple](https://www.wealthsimple.com/en-ca/) · [Betterment](https://www.betterment.com/)

Удобная база знаний, без декоративных галерей.

| ID / исходный заголовок | Композиционное решение |
|---|---|
| GUIDE-01 — The Privé Experience Guide. | L02: компактный текстовый hero. |
| GUIDE-02 — Find the Answer You Need. | L10: поиск, категории, полный ответ, версии и связанные ссылки; роль-фильтрация до выдачи. |
| GUIDE-03 — Understand Before You Decide. | L12: исходный CTA обращения к Gia. |

**Приемка:** все исходные ID, абзацы, CTA, условия и доступ проверены; скриншоты desktop/mobile; никаких новых текстов или неподтвержденных функций.

### 13. Financial Experience
**Маршрут:** `/finance` | **Доступ:** Controlled | **CTA:** Request a Private Financial Review

**Референсы (основной первым):** [Wealthsimple](https://www.wealthsimple.com/en-ca/) · [Betterment](https://www.betterment.com/) · [Addepar](https://addepar.com/)

Контролируемый инструмент, а не рекламная страница с прогнозами.

| ID / исходный заголовок | Композиционное решение |
|---|---|
| FINANCE-01 — Explore Your Financial Experience. | L02: компактное вступление, без крупной фотографии. |
| FINANCE-02 — Your Home. Your Numbers. | L11/L08: вкладки, поля, результаты, полные таблицы и допущения; мобильный локальный скролл таблиц. |
| FINANCE-03 — Read the Results Correctly. | L02: пояснения результатов и риски рядом с данными; полный текст. |
| FINANCE-04 — Explore an Individual Illustration. | L12: исходный CTA индивидуальной иллюстрации. |

**Приемка:** все исходные ID, абзацы, CTA, условия и доступ проверены; скриншоты desktop/mobile; никаких новых текстов или неподтвержденных функций.

### 14. Private Access
**Маршрут:** `/access` | **Доступ:** Public gateway | **CTA:** Request Access Assistance

**Референсы (основной первым):** [Mercury](https://mercury.com/) · [Juniper Square](https://www.junipersquare.com/)

Публичный шлюз; не симулировать авторизацию.

| ID / исходный заголовок | Композиционное решение |
|---|---|
| ACCESS-01 — Your Private Privé Experience. | L12: компактный вход/приглашение, если интегрировано; иначе локальный макет. |
| ACCESS-02 — A Discreet, Permission-Based Experience. | L02: объяснение прав доступа и разрешений, без закрытых данных. |
| ACCESS-03 — Need Assistance With Your Invitation? | L12: помощь по приглашению, исходный CTA. |

**Приемка:** все исходные ID, абзацы, CTA, условия и доступ проверены; скриншоты desktop/mobile; никаких новых текстов или неподтвержденных функций.

### 15. Private Consultation
**Маршрут:** `/consultation` | **Доступ:** Public | **CTA:** Request a Private Consultation

**Референсы (основной первым):** [Knight Frank Private Office](https://www.knightfrank.com/private-office) · [Quintessentially](https://quintessentially.com/)

Короткая содержательная страница с формой, без рекламного hero.

| ID / исходный заголовок | Композиционное решение |
|---|---|
| CONSULTATION-01 — Your Next Chapter Begins With a Conversation. | L01/L02: заголовок и вступление, необязательное спокойное фото. |
| CONSULTATION-02 — Request a Confidential Discussion. | L12: подписанные поля, согласие, доступные ошибки и состояние отправки; только реальная интеграция. |
| CONSULTATION-03 — A Personal Approach. | L02: полное объяснение личного подхода, без новых обещаний. |

**Приемка:** все исходные ID, абзацы, CTA, условия и доступ проверены; скриншоты desktop/mobile; никаких новых текстов или неподтвержденных функций.

## 3. Закрытые кабинеты — отдельный этап
В page-content.json нет посекционного контракта для этих трех маршрутов. Ниже только предварительные функциональные композиции L13 на основе Blueprint и карты сайта; не считать их утвержденными экранами или текстами.

### 16. Member Workspace
`/private/member` — Verified member plus case grant.
Референсы: [Mercury](https://mercury.com/) · [Origin](https://useorigin.com/) · [Addepar](https://addepar.com/)

Обзор проживания, разрешенной финансовой позиции и запросов; боковая навигация, статусы и история; документы и сервисы по правам. Не создавать реальные данные из примеров.

### 17. Founding Owner Workspace
`/private/founding` — Verified founding role and case grant.
Референсы: [Addepar](https://addepar.com/) · [Arch](https://arch.com/) · [Mercury](https://mercury.com/)

Приглашение, разрешенный объект/кейс, договоры, GPA consideration, применимые условия ликвидности, этапы и escrow/LLC records; документы по правам. Никаких публичных preferential terms.

### 18. Partner Workspace
`/private/partner` — Approved partner and case grant.
Референсы: [Juniper Square](https://www.junipersquare.com/) · [Arch](https://arch.com/) · [Mercury](https://mercury.com/)

Список разрешенных кейсов, этапы, документы и действия по роли; разделять клиентов, права и конфиденциальные данные. Точные поля сверить с Blueprint и серверным контрактом.

Администрирование: отдельное задание после утверждения ролей и API; не придумывать маршрут или права.

## 4. Контрольные точки
Сначала Design Preview, затем Home, Estate Management и Financial Experience (последняя только локально/в разрешенной среде). После их утверждения остальные страницы по IMPLEMENTATION_PLAN.md. Каждый brief уточняется после просмотра реальных скриншотов. Все изменения фиксировать в DECISIONS.md.
