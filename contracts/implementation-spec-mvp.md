# Travel Planner — API и требования к реализации frontend и backend

**Версия 1.0.0-mvp.1 · 16 декабря 2026 · Проект контракта**

Основа — Travel_Planner_Requirements.md и implementation-spec.md от 13 декабря. Для первой версии применяется приведённый ниже объём. Старая спецификация остаётся источником идей для следующих релизов. Этот документ описывает целевое поведение. Реализация и машинный контракт OpenAPI требуют отдельной работы.

| Раздел | Содержание |
|---|---|
| [1. Общие правила](#rules) | Границы MVP, доступ, форматы и события |
| [2. Каталог API](#api) | 43 HTTP-операции, включая две технические |
| [3. Поля запросов и ответов](#dto) | 55 схем и примеры JSON |
| [4. Задание для frontend](#fe) | Экраны, состояния, интеграция |
| [5. Задание для backend](#be) | Модули, обработка заданий, эксплуатация и приёмка |

<a id="rules"></a>

## 1. Общие правила контракта

### 1.1. Границы первой версии

Пользователь регистрируется, создаёт путешествие и приглашает друзей. Вместе они составляют программу по дням, отмечают места на карте, устанавливают общий бюджет, записывают расходы и видят остаток. В центре уведомлений доступны приглашения, изменения программы и напоминания.

**Предлагаемые упрощения для согласования.** Две роли, приглашения по email зарегистрированного пользователя внутри приложения, фиксированные даты, валюта и часовой пояс после создания поездки, пять предустановленных категорий расходов. Уведомления видны внутри приложения. Отправки писем, push и WebSocket в MVP нет. Предлагаемые решения уже отражены в API ниже.

**Отложено.** Передача организаторства, наблюдатели, архив, массовый перенос дат и ручная сортировка, аватары и файлы, самостоятельное удаление аккаунта и восстановление пароля, бронирования, чек-листы, голосования, банк идей, расчёт долгов, обмен валют, лимиты категорий, отдельная аналитика, PDF и настройки уведомлений. Перед публичным запуском согласовать порядок обработки запросов на удаление аккаунта и восстановления доступа.

### 1.2. Матрица доступа

| Действие | Организатор | Участник |
|---|---|---|
| Просмотреть поездку, участников, программу, карту и бюджет | Да | Да |
| Менять параметры поездки, удалять поездку | Да | Нет |
| Приглашать, отзывать приглашения, исключать участников | Да | Нет |
| Создавать и изменять мероприятия и места | Да | Да |
| Устанавливать общий лимит и добавлять расходы | Да | Да |
| Изменять или удалять расходы | Любые | Только созданные собой |
| Читать уведомления, принимать приглашения | Только свои | Только свои |

Организатор ровно один. Права определяет сервер по активному членству. Плательщик и автор расхода могут различаться. Входящее приглашение доступно адресату до вступления, но не открывает данные поездки. Для чужого ресурса вернуть 404, для запрещённого действия в доступной поездке — 403. Вложенные ID должны принадлежать тому же родителю.

### 1.3. HTTP и форматы

- Базовый путь `/api/v1`. JSON в UTF-8. Все параметры пути обязательны и имеют формат UUID. Неизвестные поля отклоняются. PATCH требует хотя бы одно изменяемое поле. Пропущенное поле сохраняет значение, явный null очищает его только там, где разрешён.
- Объект возвращается в `{data,warnings}`, страница — в `{items,nextCursor}`. Ответ 204 без тела. Пустая страница содержит пустой массив и null. Предупреждение не отменяет успешную запись.
- Для списков `limit` от 1 до 100, по умолчанию 20. Курсор непрозрачный и связан с сортировкой и фильтрами. Последний ключ сортировки — ID. По умолчанию новые записи первыми. Неверный курсор даёт 422.
- Фильтры ID имеют формат UUID. Даты — YYYY-MM-DD, границы включены. Логические значения — true или false. Фильтры status, state, role и activityCategory соответствуют перечислениям Trip, Member и Activity. При отсутствии фильтра выдаются все доступные записи.
- Время события задаётся по IANA-зоне поездки. Моменты времени сервер возвращает в UTC. Суммы передаются строками целых минимальных единиц валюты. Для RUB значение `"125050"` означает 1 250,50 ₽.
- Каждая операция возвращает `X-Request-Id`. Персональные ответы используют `Cache-Control: no-store`. Ошибки имеют схему Error. 400 — некорректный JSON, 401 — нет сессии, 403 — права или CSRF, 404 — ресурс недоступен, 409 — конфликт, 422 — валидация, 429 — лимит с Retry-After, 500/503 — ошибка или недоступность сервиса.

### 1.4. Сессии и повторные запросы

Получить `GET /auth/csrf` до входа. На каждый POST, PUT, PATCH и DELETE передавать `X-CSRF-Token`. После регистрации или входа использовать новый токен из Session. При перезагрузке восстановить сессию через `GET /me` и обновить CSRF. Cookie в production имеет Secure, HttpOnly и SameSite=Lax. Сервер проверяет Origin.

Где указан `X-Expected-Version`, клиент передаёт текущую положительную версию объекта. Несовпадение даёт 409 VERSION_CONFLICT. Где указан `Idempotency-Key`, клиент создаёт UUID на одно намерение и сохраняет его при сетевом повторе. Другой запрос с тем же ключом даёт 409. Перед повторной выдачей сервер проверяет текущий доступ.

### 1.5. Правила уведомлений

| Тип | Когда возникает | Кому | Куда ведёт |
|---|---|---|---|
| `invitation` | Создано приглашение сроком на 72 часа | Только адресату | Входящее приглашение |
| `itinerary_changed` | Мероприятие добавлено, удалено, отменено, перенесено либо изменилось его время или место | Всем активным участникам, кроме автора изменения | Карточка события, при удалении — нейтральная запись без ссылки |
| `activity_reminder` | За 60 минут до начала запланированного события | Всем активным участникам, включая организатора | Карточка события |

Приглашение и уведомление о нём создаются атомарно. Изменение только описания не создаёт уведомления. Одна правка нескольких полей создаёт одно уведомление на адресата. Напоминание требует даты и времени начала. Если до начала меньше часа, доставить сразу. Для прошедшего, отменённого, завершённого или удалённого события новое напоминание не создавать. При переносе отменить прежнее задание и вычислить новое.

История видна только владельцу. После потери доступа скрыть название, текст с деталями, tripId, resourceType и resourceId, вернуть нейтральное сообщение и resourceAvailable=false. Для приглашения до вступления проверять адресата и статус. Прочтение не означает принятие приглашения. Счётчик равен числу записей владельца с readAt=null.

<a id="api"></a>

## 2. Полный каталог эндпоинтов

Все пути относительно `/api/v1`. Общие правила раздела 1 действуют для каждой операции. В заголовках групп приведено количество операций.

### Identity (6)

#### GET /auth/csrf

Получить CSRF-токен.

Доступ: Без входа: pre-auth cookie; после входа: токен текущей сессии.

Успех: **200**, `CsrfResponse`: data и warnings.

Не меняет аккаунт или членство. Проверять same-origin и Origin на последующих изменениях. После login/register токен ротируется.

#### POST /auth/register

Зарегистрироваться и войти.

Доступ: Без входа; pre-auth CSRF обязателен.

Тело: `RegisterRequest` (JSON).

Параметры:

- header: `X-CSRF-Token` — обязательный. Получить через GET /auth/csrf; после входа использовать новый csrfToken из Session.

Успех: **201**, `SessionResponse`: data и warnings.

Email нормализуется, уникален. Предложенная политика пароля: 12–128 символов. 409 EMAIL_ALREADY_REGISTERED.

#### POST /auth/login

Войти.

Доступ: Без входа; pre-auth CSRF обязателен.

Тело: `LoginRequest` (JSON).

Параметры:

- header: `X-CSRF-Token` — обязательный. Получить через GET /auth/csrf; после входа использовать новый csrfToken из Session.

Успех: **200**, `SessionResponse`: data и warnings.

401 INVALID_CREDENTIALS без раскрытия существования email; 429 с Retry-After.

#### POST /auth/logout

Выйти.

Доступ: Только владелец текущей сессии.

Параметры:

- header: `X-CSRF-Token` — обязательный. Получить через GET /auth/csrf; после входа использовать новый csrfToken из Session.

Успех: **204**, без тела.

#### GET /me

Получить профиль.

Доступ: Только владелец текущей сессии.

Успех: **200**, `UserResponse`: data и warnings.

#### PATCH /me

Изменить профиль.

Доступ: Только владелец текущей сессии.

Тело: `UserPatch` (JSON).

Параметры:

- header: `X-CSRF-Token` — обязательный. Получить через GET /auth/csrf; после входа использовать новый csrfToken из Session.
- header: `X-Expected-Version` — обязательный. Ожидаемая версия объекта, например 7; конфликт возвращает 409.

Успех: **200**, `UserResponse`: data и warnings.

### Reference (1)

#### GET /reference-data

Получить валюты, часовые пояса и справочники.

Доступ: Только владелец текущей сессии.

Успех: **200**, `ReferenceDataResponse`: data и warnings.

Выдаёт поддерживаемое сервером множество значений; timezone — IANA. preferredCurrency по умолчанию RUB — проектное решение.

### Trips (5)

#### GET /trips

Список доступных поездок.

Доступ: Только владелец текущей сессии.

Параметры:

- query: `cursor` — необязательный. Непрозрачный курсор; не смешивать с другим набором фильтров.
- query: `limit` — необязательный. 
- query: `status` — необязательный. 

Успех: **200**, `TripPage`: items и nextCursor.

#### POST /trips

Создать поездку.

Доступ: Только владелец текущей сессии.

Тело: `TripCreate` (JSON).

Параметры:

- header: `X-CSRF-Token` — обязательный. Получить через GET /auth/csrf; после входа использовать новый csrfToken из Session.
- header: `Idempotency-Key` — обязательный. Один ключ на логическую операцию; при сетевом повторе сохранить ключ и payload.

Успех: **201**, `TripResponse`: data и warnings.

Создать организатора, пустой бюджет version=1 и категории по умолчанию транспорт/жильё/еда/развлечения/прочее одной транзакцией. startDate ≤ endDate.

#### GET /trips/{tripId}

Карточка поездки.

Доступ: Активное членство в поездке: организатор или участник.

Успех: **200**, `TripResponse`: data и warnings.

#### PATCH /trips/{tripId}

Изменить параметры или статус.

Доступ: Только текущий организатор.

Тело: `TripPatch` (JSON).

Параметры:

- header: `X-CSRF-Token` — обязательный. Получить через GET /auth/csrf; после входа использовать новый csrfToken из Session.
- header: `X-Expected-Version` — обязательный. Ожидаемая версия объекта, например 7; конфликт возвращает 409.

Успех: **200**, `TripResponse`: data и warnings.

Можно изменить название, направление и статус. Даты, часовой пояс и валюта фиксируются при создании.

#### DELETE /trips/{tripId}

Удалить поездку.

Доступ: Только текущий организатор.

Параметры:

- header: `X-CSRF-Token` — обязательный. Получить через GET /auth/csrf; после входа использовать новый csrfToken из Session.
- header: `X-Expected-Version` — обязательный. Ожидаемая версия объекта, например 7; конфликт возвращает 409.

Успех: **204**, без тела.

Подтверждение в UI обязательно. Удаляются зависимости; оставшиеся сообщения BullMQ безопасно пропускаются.

### Membership (7)

#### GET /trips/{tripId}/members

Список участников, включая исторических.

Доступ: Активное членство в поездке: организатор или участник.

Параметры:

- query: `cursor` — необязательный. Непрозрачный курсор; не смешивать с другим набором фильтров.
- query: `limit` — необязательный. 
- query: `state` — необязательный. 
- query: `role` — необязательный. 

Успех: **200**, `MemberPage`: items и nextCursor.

#### DELETE /trips/{tripId}/members/{memberId}

Исключить участника.

Доступ: Только текущий организатор.

Параметры:

- header: `X-CSRF-Token` — обязательный. Получить через GET /auth/csrf; после входа использовать новый csrfToken из Session.
- header: `X-Expected-Version` — обязательный. Ожидаемая версия объекта, например 7; конфликт возвращает 409.

Успех: **204**, без тела.

История расходов не удаляется. Нельзя исключить организатора. Отменить доставку будущих напоминаний исключённому пользователю.

#### GET /trips/{tripId}/invitations

Список отправленных приглашений без токенов.

Доступ: Только текущий организатор.

Параметры:

- query: `cursor` — необязательный. Непрозрачный курсор; не смешивать с другим набором фильтров.
- query: `limit` — необязательный. 

Успех: **200**, `InvitationPage`: items и nextCursor.

#### POST /trips/{tripId}/invitations

Пригласить зарегистрированного пользователя.

Доступ: Только текущий организатор.

Тело: `InvitationCreate` (JSON).

Параметры:

- header: `X-CSRF-Token` — обязательный. Получить через GET /auth/csrf; после входа использовать новый csrfToken из Session.

Успех: **201**, `InvitationResponse`: data и warnings.

TTL 72 часа. 422 RECIPIENT_NOT_FOUND, 409 ALREADY_MEMBER или INVITATION_ALREADY_PENDING. Общего поиска пользователей нет. Одно действующее приглашение на пару поездка/адресат. При потере ответа проверить список отправленных.

#### DELETE /trips/{tripId}/invitations/{invitationId}

Отозвать приглашение.

Доступ: Только текущий организатор.

Параметры:

- header: `X-CSRF-Token` — обязательный. Получить через GET /auth/csrf; после входа использовать новый csrfToken из Session.
- header: `X-Expected-Version` — обязательный. Ожидаемая версия объекта, например 7; конфликт возвращает 409.

Успех: **204**, без тела.

Отзыв не исключает уже вступившего участника.

#### GET /invitations

Входящие приглашения текущему пользователю.

Доступ: Только владелец текущей сессии.

Параметры:

- query: `cursor` — необязательный. Непрозрачный курсор; не смешивать с другим набором фильтров.
- query: `limit` — необязательный. 

Успех: **200**, `InvitationPage`: items и nextCursor.

#### POST /invitations/{invitationId}/accept

Принять входящее приглашение из центра уведомлений.

Доступ: Только адресат приглашения.

Параметры:

- header: `X-CSRF-Token` — обязательный. Получить через GET /auth/csrf; после входа использовать новый csrfToken из Session.

Успех: **200**, `MemberResponse`: data и warnings.

Проверить адресата по сессии, срок и отзыв. Повтор принятого приглашения возвращает прежнее активное членство. После исключения нужно новое приглашение.

### Itinerary (6)

#### GET /trips/{tripId}/schedule

Получить дни, счётчики и версию программы.

Доступ: Активное членство в поездке: организатор или участник.

Успех: **200**, `ScheduleResponse`: data и warnings.

#### GET /trips/{tripId}/activities

Список мероприятий.

Доступ: Активное членство в поездке: организатор или участник.

Параметры:

- query: `cursor` — необязательный. Непрозрачный курсор; не смешивать с другим набором фильтров.
- query: `limit` — необязательный. 
- query: `date` — необязательный. Конкретный день; несовместим с unscheduled=true.
- query: `unscheduled` — необязательный. 
- query: `locationId` — необязательный. 

Успех: **200**, `ActivityPage`: items и nextCursor.

Порядок: дата (NULL последними), position, id. Фильтры категории/статуса — расширение FR-21, пока не входят.

#### POST /trips/{tripId}/activities

Добавить мероприятие.

Доступ: Организатор или активный участник.

Тело: `ActivityCreate` (JSON).

Параметры:

- header: `X-CSRF-Token` — обязательный. Получить через GET /auth/csrf; после входа использовать новый csrfToken из Session.
- header: `Idempotency-Key` — обязательный. Один ключ на логическую операцию; при сетевом повторе сохранить ключ и payload.

Успех: **201**, `ActivityResponse`: data и warnings.

Дата должна попадать в поездку; время может отсутствовать. Пересечение — warnings.SCHEDULE_OVERLAP при успехе. position назначает сервер при добавлении или переносе в конец дня. Изменение программы увеличивает scheduleVersion. Создание добавляет объект в конец дня/неназначенного списка.

#### GET /trips/{tripId}/activities/{activityId}

Карточка мероприятия.

Доступ: Активное членство в поездке: организатор или участник.

Успех: **200**, `ActivityResponse`: data и warnings.

Дата должна попадать в поездку; время может отсутствовать. Пересечение — warnings.SCHEDULE_OVERLAP при успехе. position назначает сервер при добавлении или переносе в конец дня. Изменение программы увеличивает scheduleVersion. Создание добавляет объект в конец дня/неназначенного списка.

#### PATCH /trips/{tripId}/activities/{activityId}

Изменить мероприятие.

Доступ: Организатор или активный участник.

Тело: `ActivityPatch` (JSON).

Параметры:

- header: `X-CSRF-Token` — обязательный. Получить через GET /auth/csrf; после входа использовать новый csrfToken из Session.
- header: `X-Expected-Version` — обязательный. Ожидаемая версия объекта, например 7; конфликт возвращает 409.

Успех: **200**, `ActivityResponse`: data и warnings.

Дата должна попадать в поездку; время может отсутствовать. Пересечение — warnings.SCHEDULE_OVERLAP при успехе. position назначает сервер при добавлении или переносе в конец дня. Изменение программы увеличивает scheduleVersion. Создание добавляет объект в конец дня/неназначенного списка.

#### DELETE /trips/{tripId}/activities/{activityId}

Удалить мероприятие.

Доступ: Организатор или активный участник.

Параметры:

- header: `X-CSRF-Token` — обязательный. Получить через GET /auth/csrf; после входа использовать новый csrfToken из Session.
- header: `X-Expected-Version` — обязательный. Ожидаемая версия объекта, например 7; конфликт возвращает 409.

Успех: **204**, без тела.

Дата должна попадать в поездку; время может отсутствовать. Пересечение — warnings.SCHEDULE_OVERLAP при успехе. position назначает сервер при добавлении или переносе в конец дня. Изменение программы увеличивает scheduleVersion. Создание добавляет объект в конец дня/неназначенного списка.

### Locations (5)

#### GET /trips/{tripId}/locations

Список локаций и точек карты.

Доступ: Активное членство в поездке: организатор или участник.

Параметры:

- query: `cursor` — необязательный. Непрозрачный курсор; не смешивать с другим набором фильтров.
- query: `limit` — необязательный. 
- query: `day` — необязательный. 
- query: `activityCategory` — необязательный. 

Успех: **200**, `LocationPage`: items и nextCursor.

Без фильтров включаются точки без мероприятий. С фильтрами точка попадает по связанному мероприятию, удовлетворяющему всем фильтрам. Для маркера запросить activities?locationId=...; обходить страницы до nextCursor=null.

#### POST /trips/{tripId}/locations

Сохранить локацию.

Доступ: Организатор или активный участник.

Тело: `LocationCreate` (JSON).

Параметры:

- header: `X-CSRF-Token` — обязательный. Получить через GET /auth/csrf; после входа использовать новый csrfToken из Session.
- header: `Idempotency-Key` — обязательный. Один ключ на логическую операцию; при сетевом повторе сохранить ключ и payload.

Успех: **201**, `LocationResponse`: data и warnings.

Название/координаты — пользовательские данные; геокодирование не вызывается.

#### GET /trips/{tripId}/locations/{locationId}

Карточка локации и число связей.

Доступ: Активное членство в поездке: организатор или участник.

Успех: **200**, `LocationResponse`: data и warnings.

Название/координаты — пользовательские данные; геокодирование не вызывается.

#### PATCH /trips/{tripId}/locations/{locationId}

Изменить локацию.

Доступ: Организатор или активный участник.

Тело: `LocationPatch` (JSON).

Параметры:

- header: `X-CSRF-Token` — обязательный. Получить через GET /auth/csrf; после входа использовать новый csrfToken из Session.
- header: `X-Expected-Version` — обязательный. Ожидаемая версия объекта, например 7; конфликт возвращает 409.

Успех: **200**, `LocationResponse`: data и warnings.

Название/координаты — пользовательские данные; геокодирование не вызывается.

#### DELETE /trips/{tripId}/locations/{locationId}

Удалить локацию, сохранив мероприятия.

Доступ: Организатор или активный участник.

Параметры:

- header: `X-CSRF-Token` — обязательный. Получить через GET /auth/csrf; после входа использовать новый csrfToken из Session.
- header: `X-Expected-Version` — обязательный. Ожидаемая версия объекта, например 7; конфликт возвращает 409.
- query: `detachActivities` — необязательный. true после предупреждения о связанных мероприятиях.
- query: `expectedReferencesVersion` — обязательный. Из Location; меняется при изменении набора связей.

Успех: **204**, без тела.

409 LOCATION_IN_USE без detachActivities=true при наличии связей; 409 RELATED_DATA_CHANGED при устаревшей referencesVersion. После подтверждения обнулить привязки и обновить версии мероприятий/расписания транзакционно.

### Finance (8)

#### GET /trips/{tripId}/budget

Общий бюджет и категории.

Доступ: Активное членство в поездке: организатор или участник.

Успех: **200**, `BudgetResponse`: data и warnings.

#### PUT /trips/{tripId}/budget

Установить или убрать общий лимит.

Доступ: Организатор или активный участник.

Тело: `BudgetPut` (JSON).

Параметры:

- header: `X-CSRF-Token` — обязательный. Получить через GET /auth/csrf; после входа использовать новый csrfToken из Session.
- header: `X-Expected-Version` — обязательный. Ожидаемая версия объекта, например 7; конфликт возвращает 409.

Успех: **200**, `BudgetResponse`: data и warnings.

Версия относится к настройке лимита, не растёт при новом расходе. NULL = лимит не задан, 0 = нулевой лимит. Факт серверный.

#### GET /trips/{tripId}/budget/categories

Список бюджетных категорий.

Доступ: Активное членство в поездке: организатор или участник.

Параметры:

- query: `cursor` — необязательный. Непрозрачный курсор; не смешивать с другим набором фильтров.
- query: `limit` — необязательный. 

Успех: **200**, `BudgetCategoryPage`: items и nextCursor.

#### GET /trips/{tripId}/expenses

Список расходов с фильтрами.

Доступ: Активное членство в поездке: организатор или участник.

Параметры:

- query: `cursor` — необязательный. Непрозрачный курсор; не смешивать с другим набором фильтров.
- query: `limit` — необязательный. 
- query: `dateFrom` — необязательный. 
- query: `dateTo` — необязательный. 
- query: `categoryId` — необязательный. 
- query: `payerMemberId` — необязательный. 

Успех: **200**, `ExpensePage`: items и nextCursor.

Даты включительно; порядок spentOn DESC, id DESC. Возвращаются и расходы исторических участников.

#### POST /trips/{tripId}/expenses

Добавить расход.

Доступ: Организатор или активный участник.

Тело: `ExpenseCreate` (JSON).

Параметры:

- header: `X-CSRF-Token` — обязательный. Получить через GET /auth/csrf; после входа использовать новый csrfToken из Session.
- header: `Idempotency-Key` — обязательный. Один ключ на логическую операцию; при сетевом повторе сохранить ключ и payload.

Успех: **201**, `ExpenseResponse`: data и warnings.

Только валюта поездки. Никаких split, share, debt или settlement. Дата расхода может быть вне поездки (билеты покупают заранее). Новые назначения плательщика — активный organizer/participant; неизменённого исторического плательщика можно сохранить. Превышение лимита возвращает warnings, не ошибку.

#### GET /trips/{tripId}/expenses/{expenseId}

Карточка расхода.

Доступ: Активное членство в поездке: организатор или участник.

Успех: **200**, `ExpenseResponse`: data и warnings.

Только валюта поездки. Никаких split, share, debt или settlement. Дата расхода может быть вне поездки (билеты покупают заранее). Новые назначения плательщика — активный organizer/participant; неизменённого исторического плательщика можно сохранить. Превышение лимита возвращает warnings, не ошибку.

#### PATCH /trips/{tripId}/expenses/{expenseId}

Изменить расход.

Доступ: Автор расхода или организатор.

Тело: `ExpensePatch` (JSON).

Параметры:

- header: `X-CSRF-Token` — обязательный. Получить через GET /auth/csrf; после входа использовать новый csrfToken из Session.
- header: `X-Expected-Version` — обязательный. Ожидаемая версия объекта, например 7; конфликт возвращает 409.
- header: `Idempotency-Key` — обязательный. Один ключ на логическую операцию; при сетевом повторе сохранить ключ и payload.

Успех: **200**, `ExpenseResponse`: data и warnings.

Только валюта поездки. Никаких split, share, debt или settlement. Дата расхода может быть вне поездки (билеты покупают заранее). Новые назначения плательщика — активный organizer/participant; неизменённого исторического плательщика можно сохранить. Превышение лимита возвращает warnings, не ошибку.

#### DELETE /trips/{tripId}/expenses/{expenseId}

Удалить расход.

Доступ: Автор расхода или организатор.

Параметры:

- header: `X-CSRF-Token` — обязательный. Получить через GET /auth/csrf; после входа использовать новый csrfToken из Session.
- header: `X-Expected-Version` — обязательный. Ожидаемая версия объекта, например 7; конфликт возвращает 409.
- header: `Idempotency-Key` — обязательный. Один ключ на логическую операцию; при сетевом повторе сохранить ключ и payload.

Успех: **204**, без тела.

Только валюта поездки. Никаких split, share, debt или settlement. Дата расхода может быть вне поездки (билеты покупают заранее). Новые назначения плательщика — активный organizer/participant; неизменённого исторического плательщика можно сохранить. Превышение лимита возвращает warnings, не ошибку.

### Notifications (3)

#### GET /notifications

Центр уведомлений.

Доступ: Только владелец текущей сессии.

Параметры:

- query: `cursor` — необязательный. Непрозрачный курсор; не смешивать с другим набором фильтров.
- query: `limit` — необязательный. 
- query: `unreadOnly` — необязательный. 

Успех: **200**, `NotificationPage`: items и nextCursor.

createdAt DESC,id DESC. При потере доступа к поездке текст редактируется до нейтрального сообщения, resourceAvailable=false; секретные снимки не возвращаются.

#### GET /notifications/unread-count

Число непрочитанных.

Доступ: Только владелец текущей сессии.

Успех: **200**, `UnreadCountResponse`: data и warnings.

#### PATCH /notifications/{notificationId}

Отметить уведомление прочитанным.

Доступ: Только владелец текущей сессии.

Тело: `NotificationPatch` (JSON).

Параметры:

- header: `X-CSRF-Token` — обязательный. Получить через GET /auth/csrf; после входа использовать новый csrfToken из Session.

Успех: **200**, `NotificationResponse`: data и warnings.

read=true, повтор безопасен и не изменяет первый readAt. Настройки категорий FR-79 не входят. Эта часть FR-79 включена как уточнение дизайна.

### Operations (2)

#### GET /health/live

Проверить процесс.

Доступ: Технический маршрут без персональных данных.

Успех: **200**, `HealthResponse`: data и warnings.

Только здоровье процесса, не состояние БД. backgroundJobs может быть unavailable.

#### GET /health/ready

Проверить готовность API.

Доступ: Технический маршрут без персональных данных.

Успех: **200**, `HealthResponse`: data и warnings.

503 при недоступности PostgreSQL/миграций. Redis unavailable → 200 со status=degraded; outbox сохраняется. Внешний доступ может ограничиваться proxy.

<a id="dto"></a>

## 3. Поля запросов и ответов

Обязательность указана для конкретной схемы. Обязательное nullable-поле передаётся даже при значении null. Для PATCH действуют правила раздела 1.3.

### Warning

- `code` — string, enum `SCHEDULE_OVERLAP`, `BUDGET_EXCEEDED`. Обязательное.
- `message`: string; minLength=1; maxLength=1000; обязательное.
- `resourceIds`: `array<string (uuid)>`; обязательное.

### Error

- `error`: object; обязательное.
- `error.code`: string; minLength=1; maxLength=100; обязательное.
- `error.message`: string; minLength=1; maxLength=1000; обязательное.
- `error.details`: object; обязательное.
- `requestId`: string; minLength=1; maxLength=100; обязательное.

### Csrf

- `csrfToken`: string; minLength=1; maxLength=256; обязательное.

### User

- `id`: string (uuid); обязательное.
- `version`: integer; minimum=1; обязательное.
- `createdAt`: string (date-time); обязательное. RFC3339 с обязательным Z или смещением; сервер возвращает UTC.
- `updatedAt`: string (date-time); обязательное. RFC3339 с обязательным Z или смещением; сервер возвращает UTC.
- `email`: string (email); maxLength=254; обязательное.
- `name`: string; minLength=1; maxLength=100; обязательное.
- `preferredCurrency`: string; pattern=`^[A-Z]{3}$`; обязательное.

### Session

- `user`: User; обязательное.
- `csrfToken`: string; minLength=1; maxLength=256; обязательное.
- `expiresAt`: string (date-time); обязательное. RFC3339 с обязательным Z или смещением; сервер возвращает UTC.

### RegisterRequest

- `email`: string (email); maxLength=254; обязательное.
- `password`: string; minLength=12; maxLength=128; обязательное.
- `name`: string; minLength=1; maxLength=100; обязательное.
- `preferredCurrency`: string; default: "RUB"; pattern=`^[A-Z]{3}$`; необязательное.

### LoginRequest

- `email`: string (email); maxLength=254; обязательное.
- `password`: string; minLength=1; maxLength=128; обязательное.

### UserPatch

- `name`: string; minLength=1; maxLength=100; необязательное.
- `preferredCurrency`: string; pattern=`^[A-Z]{3}$`; необязательное.

### ReferenceData

- `currencies`: `array<object>`; обязательное.
- `currencies[].code`: string; pattern=`^[A-Z]{3}$`; обязательное.
- `currencies[].label`: string; minLength=1; maxLength=100; обязательное.
- `currencies[].minorUnitDigits`: integer; minimum=0; maximum=3; обязательное.
- `timezones`: `array<string; minLength=1; maxLength=100>`; обязательное.
- `activityCategories`: `array<object>`; обязательное.
- `activityCategories[].code`: string; enum: "transport", "accommodation", "food", "sightseeing", "entertainment", "shopping", "other"; обязательное.
- `activityCategories[].label`: string; minLength=1; maxLength=100; обязательное.

### Trip

- `id`: string (uuid); обязательное.
- `version`: integer; minimum=1; обязательное.
- `createdAt`: string (date-time); обязательное. RFC3339 с обязательным Z или смещением; сервер возвращает UTC.
- `updatedAt`: string (date-time); обязательное. RFC3339 с обязательным Z или смещением; сервер возвращает UTC.
- `title`: string; minLength=1; maxLength=200; обязательное.
- `destination`: string; minLength=1; maxLength=300; обязательное.
- `startDate`: string (date); обязательное.
- `endDate`: string (date); обязательное.
- `currencyCode`: string; pattern=`^[A-Z]{3}$`; обязательное.
- `timezone`: string; minLength=1; maxLength=100; обязательное.
- `status`: string; enum: "draft", "planning", "in_progress", "completed"; обязательное.
- `organizerMemberId`: string (uuid); обязательное.
- `myMemberId`: string (uuid); обязательное.
- `myRole`: string; enum: "organizer", "participant"; обязательное.
- `scheduleVersion`: integer; minimum=1; обязательное.
- `permissions`: object; обязательное.
- `permissions.manageTrip`: boolean; обязательное.
- `permissions.manageMembers`: boolean; обязательное.
- `permissions.editSharedData`: boolean; обязательное.
- `permissions.addExpense`: boolean; обязательное.

### TripCreate

- `title`: string; minLength=1; maxLength=200; обязательное.
- `destination`: string; minLength=1; maxLength=300; обязательное.
- `startDate`: string (date); обязательное.
- `endDate`: string (date); обязательное.
- `currencyCode`: string; pattern=`^[A-Z]{3}$`; обязательное.
- `timezone`: string; minLength=1; maxLength=100; обязательное.

### TripPatch

- `title`: string; minLength=1; maxLength=200; необязательное.
- `destination`: string; minLength=1; maxLength=300; необязательное.
- `status`: string; enum: "draft", "planning", "in_progress", "completed"; необязательное.

### Member

- `id`: string (uuid); обязательное.
- `version`: integer; minimum=1; обязательное.
- `createdAt`: string (date-time); обязательное. RFC3339 с обязательным Z или смещением; сервер возвращает UTC.
- `updatedAt`: string (date-time); обязательное. RFC3339 с обязательным Z или смещением; сервер возвращает UTC.
- `tripId`: string (uuid); обязательное.
- `displayName`: string; minLength=1; maxLength=100; обязательное.
- `role`: string; enum: "organizer", "participant"; обязательное.
- `state`: string; enum: "active", "removed"; обязательное.
- `isMe`: boolean; обязательное.

### Invitation

- `id`: string (uuid); обязательное.
- `version`: integer; minimum=1; обязательное.
- `createdAt`: string (date-time); обязательное. RFC3339 с обязательным Z или смещением; сервер возвращает UTC.
- `updatedAt`: string (date-time); обязательное. RFC3339 с обязательным Z или смещением; сервер возвращает UTC.
- `tripId`: string (uuid); обязательное.
- `tripTitle`: string; minLength=1; maxLength=200; обязательное.
- `role`: string; enum: "participant"; обязательное.
- `status`: string; enum: "pending", "accepted", "revoked", "expired"; обязательное.
- `expiresAt`: string (date-time); обязательное. RFC3339 с обязательным Z или смещением; сервер возвращает UTC.
- `isRecipient`: boolean; обязательное.

### InvitationCreate

- `recipientEmail`: string (email); maxLength=254; обязательное.
- `role`: string; enum: "participant"; обязательное.

### Activity

- `id`: string (uuid); обязательное.
- `version`: integer; minimum=1; обязательное.
- `createdAt`: string (date-time); обязательное. RFC3339 с обязательным Z или смещением; сервер возвращает UTC.
- `updatedAt`: string (date-time); обязательное. RFC3339 с обязательным Z или смещением; сервер возвращает UTC.
- `tripId`: string (uuid); обязательное.
- `title`: string; minLength=1; maxLength=200; обязательное.
- `category`: string; enum: "transport", "accommodation", "food", "sightseeing", "entertainment", "shopping", "other"; обязательное.
- `scheduledDate`: string (date) | null; обязательное.
- `startLocalTime`: string | null; pattern=`^([01][0-9]|2[0-3]):[0-5][0-9]$`; обязательное.
- `endLocalTime`: string | null; pattern=`^([01][0-9]|2[0-3]):[0-5][0-9]$`; обязательное.
- `startOffsetMinutes`: integer | null; minimum=-840; maximum=840; обязательное.
- `endOffsetMinutes`: integer | null; minimum=-840; maximum=840; обязательное.
- `locationId`: string (uuid) | null; обязательное.
- `plannedAmountMinor`: string | null; pattern=`^(0|[1-9][0-9]{0,17})$`; обязательное. Неотрицательная сумма в минимальных единицах валюты, до 18 цифр. Не float.
- `description`: string | null; maxLength=5000; обязательное.
- `url`: string | null; maxLength=2048; pattern=`^https?://[^\s]+$`; обязательное.
- `status`: string; enum: "planned", "completed", "cancelled"; обязательное.
- `position`: integer; minimum=0; обязательное.
- `startsAt`: string (date-time) | null; обязательное. RFC3339 с обязательным Z или смещением; сервер возвращает UTC.
- `endsAt`: string (date-time) | null; обязательное. RFC3339 с обязательным Z или смещением; сервер возвращает UTC.
- `permissions`: object; обязательное.
- `permissions.canEdit`: boolean; обязательное.
- `permissions.canDelete`: boolean; обязательное.

### ActivityCreate

- `title`: string; minLength=1; maxLength=200; обязательное.
- `category`: string; enum: "transport", "accommodation", "food", "sightseeing", "entertainment", "shopping", "other"; обязательное.
- `scheduledDate`: string (date) | null; default: null; необязательное.
- `startLocalTime`: string | null; default: null; pattern=`^([01][0-9]|2[0-3]):[0-5][0-9]$`; необязательное.
- `endLocalTime`: string | null; default: null; pattern=`^([01][0-9]|2[0-3]):[0-5][0-9]$`; необязательное.
- `startOffsetMinutes`: integer | null; default: null; minimum=-840; maximum=840; необязательное.
- `endOffsetMinutes`: integer | null; default: null; minimum=-840; maximum=840; необязательное.
- `locationId`: string (uuid) | null; default: null; необязательное.
- `plannedAmountMinor`: string | null; default: null; pattern=`^(0|[1-9][0-9]{0,17})$`; необязательное. Неотрицательная сумма в минимальных единицах валюты, до 18 цифр. Не float.
- `description`: string | null; default: null; maxLength=5000; необязательное.
- `url`: string | null; default: null; maxLength=2048; pattern=`^https?://[^\s]+$`; необязательное.
- `status`: string; enum: "planned", "completed", "cancelled"; default: "planned"; необязательное.

### ActivityPatch

- `title`: string; minLength=1; maxLength=200; необязательное.
- `category`: string; enum: "transport", "accommodation", "food", "sightseeing", "entertainment", "shopping", "other"; необязательное.
- `scheduledDate`: string (date) | null; default: null; необязательное.
- `startLocalTime`: string | null; default: null; pattern=`^([01][0-9]|2[0-3]):[0-5][0-9]$`; необязательное.
- `endLocalTime`: string | null; default: null; pattern=`^([01][0-9]|2[0-3]):[0-5][0-9]$`; необязательное.
- `startOffsetMinutes`: integer | null; default: null; minimum=-840; maximum=840; необязательное.
- `endOffsetMinutes`: integer | null; default: null; minimum=-840; maximum=840; необязательное.
- `locationId`: string (uuid) | null; default: null; необязательное.
- `plannedAmountMinor`: string | null; default: null; pattern=`^(0|[1-9][0-9]{0,17})$`; необязательное. Неотрицательная сумма в минимальных единицах валюты, до 18 цифр. Не float.
- `description`: string | null; default: null; maxLength=5000; необязательное.
- `url`: string | null; default: null; maxLength=2048; pattern=`^https?://[^\s]+$`; необязательное.
- `status`: string; enum: "planned", "completed", "cancelled"; default: "planned"; необязательное.

### Schedule

- `tripId`: string (uuid); обязательное.
- `scheduleVersion`: integer; minimum=1; обязательное.
- `days`: `array<object>`; обязательное.
- `days[].date`: string (date); обязательное.
- `days[].activityCount`: integer; minimum=0; обязательное.
- `unscheduledCount`: integer; minimum=0; обязательное.

### Location

- `id`: string (uuid); обязательное.
- `version`: integer; minimum=1; обязательное.
- `createdAt`: string (date-time); обязательное. RFC3339 с обязательным Z или смещением; сервер возвращает UTC.
- `updatedAt`: string (date-time); обязательное. RFC3339 с обязательным Z или смещением; сервер возвращает UTC.
- `tripId`: string (uuid); обязательное.
- `name`: string; minLength=1; maxLength=200; обязательное.
- `latitude`: number; minimum=-90; maximum=90; обязательное.
- `longitude`: number; minimum=-180; maximum=180; обязательное.
- `address`: string | null; minLength=1; maxLength=500; обязательное.
- `description`: string | null; maxLength=5000; обязательное.
- `linkedActivityCount`: integer; minimum=0; обязательное.
- `referencesVersion`: integer; minimum=1; обязательное.
- `permissions`: object; обязательное.
- `permissions.canEdit`: boolean; обязательное.
- `permissions.canDelete`: boolean; обязательное.

### LocationCreate

- `name`: string; minLength=1; maxLength=200; обязательное.
- `latitude`: number; minimum=-90; maximum=90; обязательное.
- `longitude`: number; minimum=-180; maximum=180; обязательное.
- `address`: string | null; default: null; minLength=1; maxLength=500; необязательное.
- `description`: string | null; default: null; maxLength=5000; необязательное.

### LocationPatch

- `name`: string; minLength=1; maxLength=200; необязательное.
- `latitude`: number; minimum=-90; maximum=90; необязательное.
- `longitude`: number; minimum=-180; maximum=180; необязательное.
- `address`: string | null; default: null; minLength=1; maxLength=500; необязательное.
- `description`: string | null; default: null; maxLength=5000; необязательное.

### BudgetCategory

- `id`: string (uuid); обязательное.
- `version`: integer; minimum=1; обязательное.
- `createdAt`: string (date-time); обязательное. RFC3339 с обязательным Z или смещением; сервер возвращает UTC.
- `updatedAt`: string (date-time); обязательное. RFC3339 с обязательным Z или смещением; сервер возвращает UTC.
- `tripId`: string (uuid); обязательное.
- `name`: string; minLength=1; maxLength=100; обязательное.
- `actualMinor`: string; maxLength=64; pattern=`^(0|[1-9][0-9]*)$`; обязательное. Агрегированная сумма: точная строка целых минимальных единиц, до 64 цифр.

### Budget

- `tripId`: string (uuid); обязательное.
- `version`: integer; minimum=1; обязательное.
- `currencyCode`: string; pattern=`^[A-Z]{3}$`; обязательное.
- `totalLimitMinor`: string | null; pattern=`^(0|[1-9][0-9]{0,17})$`; обязательное. Неотрицательная сумма в минимальных единицах валюты, до 18 цифр. Не float.
- `actualMinor`: string; maxLength=64; pattern=`^(0|[1-9][0-9]*)$`; обязательное. Агрегированная сумма: точная строка целых минимальных единиц, до 64 цифр.
- `remainingMinor`: string | null; maxLength=64; pattern=`^(0|-?[1-9][0-9]*)$`; обязательное. Агрегированная сумма: точная строка целых минимальных единиц, до 64 цифр.
- `overrunMinor`: string; maxLength=64; pattern=`^(0|[1-9][0-9]*)$`; обязательное. Агрегированная сумма: точная строка целых минимальных единиц, до 64 цифр.
- `usagePercent`: number | null; minimum=0; обязательное.
- `categories`: `array<BudgetCategory>`; обязательное.

### BudgetPut

- `totalLimitMinor`: string | null; pattern=`^(0|[1-9][0-9]{0,17})$`; обязательное. Неотрицательная сумма в минимальных единицах валюты, до 18 цифр. Не float.

### Expense

- `id`: string (uuid); обязательное.
- `version`: integer; minimum=1; обязательное.
- `createdAt`: string (date-time); обязательное. RFC3339 с обязательным Z или смещением; сервер возвращает UTC.
- `updatedAt`: string (date-time); обязательное. RFC3339 с обязательным Z или смещением; сервер возвращает UTC.
- `tripId`: string (uuid); обязательное.
- `amountMinor`: string; pattern=`^[1-9][0-9]{0,17}$`; обязательное. Положительная сумма в минимальных единицах валюты, до 18 цифр. Не float.
- `currencyCode`: string; pattern=`^[A-Z]{3}$`; обязательное.
- `spentOn`: string (date); обязательное.
- `categoryId`: string (uuid); обязательное.
- `payerMemberId`: string (uuid); обязательное.
- `description`: string; maxLength=2000; обязательное.
- `createdByMemberId`: string (uuid); обязательное.
- `permissions`: object; обязательное.
- `permissions.canEdit`: boolean; обязательное.
- `permissions.canDelete`: boolean; обязательное.

### ExpenseCreate

- `amountMinor`: string; pattern=`^[1-9][0-9]{0,17}$`; обязательное. Положительная сумма в минимальных единицах валюты, до 18 цифр. Не float.
- `currencyCode`: string; pattern=`^[A-Z]{3}$`; обязательное.
- `spentOn`: string (date); обязательное.
- `categoryId`: string (uuid); обязательное.
- `payerMemberId`: string (uuid); обязательное.
- `description`: string; maxLength=2000; обязательное.

### ExpensePatch

- `amountMinor`: string; pattern=`^[1-9][0-9]{0,17}$`; необязательное. Положительная сумма в минимальных единицах валюты, до 18 цифр. Не float.
- `currencyCode`: string; pattern=`^[A-Z]{3}$`; необязательное.
- `spentOn`: string (date); необязательное.
- `categoryId`: string (uuid); необязательное.
- `payerMemberId`: string (uuid); необязательное.
- `description`: string; maxLength=2000; необязательное.

### Notification

- `id`: string (uuid); обязательное.
- `type` — string, enum `invitation`, `itinerary_changed`, `activity_reminder`. Обязательное.
- `tripId`: string (uuid) | null; обязательное.
- `title`: string; minLength=1; maxLength=200; обязательное.
- `message`: string; minLength=1; maxLength=1000; обязательное.
- `resourceType` — `invitation`, `activity` или null. Обязательное.
- `resourceId`: string (uuid) | null; обязательное.
- `resourceAvailable`: boolean; обязательное.
- `createdAt`: string (date-time); обязательное. RFC3339 с обязательным Z или смещением; сервер возвращает UTC.
- `readAt`: string (date-time) | null; обязательное. RFC3339 с обязательным Z или смещением; сервер возвращает UTC.

### NotificationPatch

- `read`: boolean; enum: true; обязательное.

### UnreadCount

- `count`: integer; minimum=0; обязательное.

### Health

- `status`: string; enum: "ok", "degraded"; обязательное.
- `backgroundJobs`: string; enum: "available", "unavailable"; обязательное.

### CsrfResponse

- `data`: Csrf; обязательное.
- `warnings`: `array<Warning>`; обязательное.

### SessionResponse

- `data`: Session; обязательное.
- `warnings`: `array<Warning>`; обязательное.

### UserResponse

- `data`: User; обязательное.
- `warnings`: `array<Warning>`; обязательное.

### ReferenceDataResponse

- `data`: ReferenceData; обязательное.
- `warnings`: `array<Warning>`; обязательное.

### TripPage

- `items`: `array<Trip>`; maxItems=100; обязательное.
- `nextCursor`: string | null; minLength=1; maxLength=2048; обязательное.

### TripResponse

- `data`: Trip; обязательное.
- `warnings`: `array<Warning>`; обязательное.

### MemberPage

- `items`: `array<Member>`; maxItems=100; обязательное.
- `nextCursor`: string | null; minLength=1; maxLength=2048; обязательное.

### MemberResponse

- `data`: Member; обязательное.
- `warnings`: `array<Warning>`; обязательное.

### InvitationPage

- `items`: `array<Invitation>`; maxItems=100; обязательное.
- `nextCursor`: string | null; minLength=1; maxLength=2048; обязательное.

### InvitationResponse

- `data`: Invitation; обязательное.
- `warnings`: `array<Warning>`; обязательное.

### ScheduleResponse

- `data`: Schedule; обязательное.
- `warnings`: `array<Warning>`; обязательное.

### ActivityPage

- `items`: `array<Activity>`; maxItems=100; обязательное.
- `nextCursor`: string | null; minLength=1; maxLength=2048; обязательное.

### ActivityResponse

- `data`: Activity; обязательное.
- `warnings`: `array<Warning>`; обязательное.

### LocationPage

- `items`: `array<Location>`; maxItems=100; обязательное.
- `nextCursor`: string | null; minLength=1; maxLength=2048; обязательное.

### LocationResponse

- `data`: Location; обязательное.
- `warnings`: `array<Warning>`; обязательное.

### BudgetResponse

- `data`: Budget; обязательное.
- `warnings`: `array<Warning>`; обязательное.

### BudgetCategoryPage

- `items`: `array<BudgetCategory>`; maxItems=100; обязательное.
- `nextCursor`: string | null; minLength=1; maxLength=2048; обязательное.

### ExpensePage

- `items`: `array<Expense>`; maxItems=100; обязательное.
- `nextCursor`: string | null; minLength=1; maxLength=2048; обязательное.

### ExpenseResponse

- `data`: Expense; обязательное.
- `warnings`: `array<Warning>`; обязательное.

### NotificationPage

- `items`: `array<Notification>`; maxItems=100; обязательное.
- `nextCursor`: string | null; minLength=1; maxLength=2048; обязательное.

### UnreadCountResponse

- `data`: UnreadCount; обязательное.
- `warnings`: `array<Warning>`; обязательное.

### NotificationResponse

- `data`: Notification; обязательное.
- `warnings`: `array<Warning>`; обязательное.

### HealthResponse

- `data`: Health; обязательное.
- `warnings`: `array<Warning>`; обязательное.

### Примеры обмена данными

Создание поездки, тело `POST /trips`

```json
{
  "title": "Майские выходные",
  "destination": "Казань",
  "startDate": "2027-05-01",
  "endDate": "2027-05-03",
  "currencyCode": "RUB",
  "timezone": "Europe/Moscow"
}
```

Приглашение, тело `POST /trips/{tripId}/invitations`

```json
{"recipientEmail":"friend@example.com","role":"participant"}
```

Расход, тело `POST /trips/{tripId}/expenses`

```json
{
  "amountMinor": "125050",
  "currencyCode": "RUB",
  "spentOn": "2027-05-01",
  "categoryId": "f044c532-1957-4f82-9354-6ea66a5e5b61",
  "payerMemberId": "7278cbb1-4792-4c44-82cd-a8b15f677ab7",
  "description": "Обед"
}
```

Ответ `GET /notifications?unreadOnly=true` за час до начала экскурсии в 11:00 по Москве

```json
{
  "items": [{
    "id": "fe01035b-d413-4120-ad6c-a17938d4b8c5",
    "type": "activity_reminder",
    "tripId": "82917f7f-7d32-4279-ba0a-5db5d975490d",
    "title": "Скоро экскурсия",
    "message": "Экскурсия по Кремлю начнётся в 11:00 по времени поездки.",
    "resourceType": "activity",
    "resourceId": "039456b6-7202-44e1-ba56-3cda67b139ad",
    "resourceAvailable": true,
    "createdAt": "2027-05-01T07:00:00Z",
    "readAt": null
  }],
  "nextCursor": null
}
```

Ответ при конфликте версий, HTTP 409

```json
{
  "error": {
    "code": "VERSION_CONFLICT",
    "message": "Другой участник изменил запись. Загрузите актуальную версию.",
    "details": {"currentVersion": 8}
  },
  "requestId": "request-example-001"
}
```

<a id="fe"></a>

## 4. Задание для frontend

### 4.1. Каркас и общие правила

Собрать типизированный API-клиент по актуальному контракту MVP. До готовности сервера использовать моки с теми же схемами. Централизовать передачу cookie, CSRF, версий и ключей повторной отправки. Не хранить секрет сессии в localStorage. Доступность действий определять по permissions.

Для каждого экрана предусмотреть загрузку, пустое состояние, ошибку и повтор. При 401 предложить вход, при 403/404 обновить доступные поездки. При 409 сохранить введённые данные и показать актуальную версию до повторного сохранения. При 422 связать ошибки с полями. Предупреждения отображать после успешной записи.

### 4.2. Экраны и необходимые сценарии

| Экран | Действия пользователя | Что проверить |
|---|---|---|
| Вход и профиль | Регистрация, вход, выход, изменение имени и валюты по умолчанию | После выхода персональные данные удалены из клиентского кеша |
| Мои поездки | Создать, открыть, изменить название, направление или статус, удалить с подтверждением | Фиксированные поля явно обозначены перед созданием |
| Участники | Пригласить по email, отозвать приглашение, принять входящее, исключить участника | После принятия поездка появляется в списке, после исключения доступ закрыт |
| Программа | Выбрать день, создать и отредактировать событие, перенести на другой день, отменить или удалить | Есть группа без даты, предупреждение о пересечении не блокирует сохранение |
| Карта и список мест | Поставить точку, ввести координаты, привязать место к событию, открыть события маркера | При удалении места показать число связей и запросить подтверждение |
| Бюджет | Установить или убрать лимит, просмотреть факт, остаток и превышение | При отсутствии лимита не показывать нулевой остаток |
| Расходы | Выбрать плательщика и категорию, внести сумму, фильтровать и изменять записи | После каждой записи обновить список и общие показатели с сервера |
| Уведомления | Просмотреть все или только непрочитанные, перейти к объекту, отметить прочитанным | Для недоступного объекта нет ссылки, для приглашения есть отдельная кнопка принятия |

### 4.3. Обновление данных и карта

Счётчик обновлять при входе, возврате фокуса и каждые 60 секунд в активной вкладке. В открытом центре также обновлять первую страницу. После PATCH с `{"read":true}` обновить список и счётчик. После принятия приглашения обновить поездки и входящие. При выходе прекратить опрос. Недоступность уведомлений не блокирует программу.

Google Maps JavaScript API загружать при открытии карты. Использовать Map ID и AdvancedMarkerElement. Показывать обязательную атрибуцию и информацию о передаче данных. Координаты вводятся вручную или кликом. Не запрашивать геолокацию устройства. Если карта недоступна, сохранить список мест, координаты и связь с мероприятиями. Проверить 100 точек и отсутствие повторной инициализации при каждом обновлении.

### 4.4. Приёмка интерфейса

Русский интерфейс, локальное время поездки и формат валюты по справочнику. Проверить 360, 768 и 1440 px, клавиатуру, видимый фокус, подписи полей, контраст 4,5:1 и актуальные Chrome, Firefox, Safari, Edge. Основные экраны интерактивны за 3 секунды при согласованном профиле сети, например 20 Мбит/с и RTT 50 мс. Карта измеряется отдельно.

<a id="be"></a>

## 5. Задание для backend

### 5.1. Каркас, контракт и данные

NestJS и TypeScript, PostgreSQL и Prisma, Redis и BullMQ, Pino. Один образ запускается как API, dispatcher или worker. Контроллеры обращаются к прикладным сценариям. Бизнес-правила отделены от репозиториев и сериализации. Подготовить OpenAPI 3.0.3 по разделам 1–3, сверять с реализацией в CI. Не подключать старый контракт на 87 операций без переработки.

| Модуль | Основные таблицы | Инвариант |
|---|---|---|
| Identity | users, sessions, auth_attempts | Уникальный нормализованный email, отзыв сессии при выходе |
| Trips | trips, trip_members, invitations | Один организатор и одно членство пользователя в поездке |
| Itinerary | activities, locations | Место и событие из одной поездки |
| Finance | budgets, budget_categories, expenses | Один бюджет и одна валюта на поездку |
| Notifications | notifications, background_tasks, outbox_events | Уникальная доставка на событие и адресата |
| Общие механизмы | idempotency_records | Повтор не создаёт вторую запись |

### 5.2. Общие механизмы

**BE-01. HTTP и безопасность.** Хешировать пароли Argon2id с солью. Нормализовать email через trim и нижний регистр. Сессия на 7 дней, в БД только хеш секрета. Лимит входа — 10 неудачных попыток за 15 минут на аккаунт и IP, состояние в PostgreSQL. Доверять заголовкам IP только от своего proxy. Проверять схемы, права, Origin и CSRF на сервере.

**BE-02. Конкурентность.** Начинать изменение поездки с блокировки строки trips FOR UPDATE, затем проверять членство и версии зависимых объектов. Условное изменение увеличивает version. Результат идемпотентной записи сохранять в той же транзакции. Область ключа включает пользователя, операцию и ресурс. Сравнивать метод, путь, параметры, нормализованное тело и ожидаемую версию. При повторе после проверки доступа вернуть сохранённый результат до повторной проверки версии. При rollback не сохранять успешный ответ. Запросы к Redis и сторонним сервисам выполнять за пределами транзакции.

### 5.3. Бизнес-модули

**BE-03. Поездки.** Проверить календарные даты, startDate ≤ endDate, часовой пояс и валюту из справочника. Атомарно создать поездку в статусе draft, активного организатора, бюджет без лимита и категории «Транспорт», «Жильё», «Еда», «Развлечения», «Прочее». Начальные версии равны 1. Статус completed не блокирует поздние расходы. При удалении очистить зависимости и отменить задания. Личные уведомления обезличить.

**BE-04. Участники.** Искать адресата только по точному нормализованному email. Проверять срок приглашения на чтении и при принятии по серверному времени. Отзыв и принятие сериализовать транзакцией. Повторное вступление по новому приглашению реактивирует прежний memberId. Исключение сохраняет расходы и немедленно закрывает доступ. Не показывать email в общем списке.

**BE-05. Программа и места.** Дни формировать включительно. Без даты время не задаётся. Конец требует начала и должен быть позже него в тот же день. При неоднозначном местном времени запросить смещение, при невозможном вернуть 422. У активных полных интервалов проверять `a.start < b.end && b.start < a.end`. Соприкасающиеся интервалы разрешены. При изменении программы повышать scheduleVersion. При изменении связей обновлять referencesVersion затронутых мест. Удаление точки с подтверждением сохраняет мероприятия. Отдавать каждое место один раз, даже если с ним связано несколько событий.

**BE-06. Финансы.** Хранить отдельные суммы в BIGINT, суммировать с точной арифметикой по всей поездке. Положительные расходы учитываются ровно один раз. Плановая стоимость мероприятия не увеличивает факт. Лимит меняет только версию настроек бюджета. Факт по категории считается по categoryId. Возвращать согласованный снимок бюджета и категорий.

| Лимит | Факт | Остаток | Превышение | Использование |
|---|---:|---:|---:|---:|
| null | 500 | null | 0 | null |
| 0 | 500 | −500 | 500 | null |
| 2 000 | 500 | 1 500 | 0 | 25% |
| 2 000 | 2 500 | −500 | 500 | 125% |

В таблице суммы указаны в минимальных единицах. Остаток равен лимиту минус факт. Превышение равно максимуму из нуля и отрицательного остатка. При положительном лимите процент равен факту, делённому на лимит и умноженному на 100. Округление half-up до двух десятичных знаков. При превышении вернуть BUDGET_EXCEEDED.

### 5.4. BE-07. Уведомления и фоновые задания

1. В одной транзакции с изменением программы создать уведомления об изменении и записать отложенное задание и outbox, если требуется напоминание. При изменении времени отменить старое поколение задания. Для правки описания не пересоздавать напоминание.
2. Dispatcher выбирает записи с lease и SKIP LOCKED. В BullMQ передаёт taskId и generation. PostgreSQL хранит исходные сроки и состояние. Redis работает в приватной сети с AOF everysec и noeviction.
3. Worker проверяет поколение, время, статус события и членство адресатов. В одной транзакции записывает уведомления с уникальным ключом задания и получателя и завершает задачу. Повтор после сбоя не создаёт дубликатов.
4. При недоступности Redis API сохраняет программу, readiness показывает degraded. Раз в 30 секунд сверять pending с очередью. После восстановления доставить напоминание, если событие ещё впереди. Просроченное закрыть без доставки.
5. До пяти попыток с растущими интервалами и случайной задержкой. Затем failed и оповещение оператору. Ручной повтор создаёт новое поколение. Завершение процессов по SIGTERM не должно терять работу.

### 5.5. BE-08. Эксплуатация, CI/CD и документация

- **Локальный запуск.** Docker Compose поднимает proxy, API, dispatcher, worker, PostgreSQL и Redis. Предусмотреть .env.example, фиксированные версии, отдельную команду миграций, seed и инструкцию запуска из чистого клона.
- **CI.** На каждый PR запускать lint, typecheck, unit, интеграции с PostgreSQL и Redis, миграции на чистой БД, сверку OpenAPI, сборку приложения и образа. Цель покрытия строк бизнес-логики ≥70%.
- **CD.** После main публиковать образ в GHCR и разворачивать на staging. Одна задача миграции, затем запуск процессов, readiness и сквозной тест. На production по тегу продвигать тот же digest. При сбое откатывать образ. Миграции и форматы заданий сохраняют совместимость соседних версий.
- **Безопасность.** HTTPS, секреты раздельно по окружениям вне Git, БД и Redis без публичных портов. Ограничить браузерный ключ Google разрешёнными доменами и API. До запуска проверить биллинг, квоты и уведомления о расходах.
- **Наблюдаемость.** Pino JSON с requestId, временем, маршрутом, статусом и длительностью. Не писать пароли, cookie, токены и персональные данные. Закрыть /metrics от внешнего доступа. Оповещать о росте 5xx и задержек, остановке worker, просроченных и failed задачах, заполнении Redis и пропущенных копиях.
- **Восстановление.** Ежедневный backup PostgreSQL вне сервера, минимум семь успешных копий. Проверить восстановление на чистой инфраструктуре с RPO ≤24 часов и RTO ≤2 часов. Очередь восстановить из PostgreSQL. Подготовить инструкции по релизу, откату, восстановлению и ручному повтору заданий.

### 5.6. Порядок реализации и приёмка

| Итерация | Поставка | Проверяемый результат |
|---|---|---|
| 1 | OpenAPI MVP, Compose, миграции, CI, staging | Чистый клон запускается, обе проверки здоровья проходят по HTTPS |
| 2 | Сессии, профиль, поездки, общие механизмы | После повторного входа пользователь видит свою поездку, чужая возвращает 404 |
| 3 | Участники, приглашения, центр уведомлений | Второй пользователь принимает приглашение один раз, счётчик корректен |
| 4 | Программа, места, карта | Оба участника видят изменения, отключение карты не мешает редактированию |
| 5 | Бюджет и расходы | Повтор запроса создаёт один расход, остаток совпадает у обоих пользователей |
| 6 | Напоминания и устойчивость очереди | Перенос отменяет прежнюю задачу, сбой Redis не теряет запись и не дублирует доставку |
| 7 | Интеграция, нагрузка, восстановление и релиз | Проверены 43 операции, staging, откат, восстановление и production smoke |

**Сквозной тест.** Анна создаёт поездку в Казань и приглашает Ивана. Иван открывает уведомление и принимает приглашение. Анна ставит точку на карте и добавляет экскурсию на 11:00. Иван видит изменение программы. В 10:00 по времени поездки каждый получает одно напоминание. При лимите 10 000 ₽ Иван дважды отправляет один и тот же запрос на 1 250,50 ₽ с тем же ключом. У обоих остаток 8 749,50 ₽. После исключения Иван не может прочитать поездку или повторно получить расход, а сумма остаётся в бюджете.

**Обязательные отрицательные тесты.** Чужое приглашение, истечение 72 часов, отзыв до принятия, подмена ID другой поездки, два изменения одной версии, rollback в середине записи, повторное прочтение уведомления, перенос и отмена события, удалённая локация, остановка worker после commit, очистка Redis и восстановление pending. Время в тестах напоминаний контролируется тестовыми часами.

**Нагрузка.** Для стандартных запросов p95 ≤500 мс при 50 активных пользователях. При 100 виртуальных пользователях за 10 минут доля 5xx ниже 1%. Отдельно проверить пагинацию на 1 000 записей. Сохранить отчёт с конфигурацией стенда и составом операций. Внешнюю карту измерять отдельно.
