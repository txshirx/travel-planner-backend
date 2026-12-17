# Travel Planner · Контракт для фронтенда

Версия API v1. Пакет содержит только описание протокола и декларации типов. Не зависит от React, Vue, Axios или другого HTTP-клиента.

| Файл | Как использовать |
|---|---|
| [methods.md](methods.md) | Выбрать операцию по экрану, сверить HTTP-метод, путь, параметры, заголовки и код успеха |
| [travel-planner.d.ts](travel-planner.d.ts) | Скопировать файл в проект и использовать import type. Включить strictNullChecks, желательно strict. Дополнительные пакеты не нужны |
| [openapi.json](openapi.json) | OpenAPI 3.0.3 для генераторов, редакторов и импорта в Postman |

## Как читать типы

Ключ `createExpense` в справочнике обозначает POST /trips/{tripId}/expenses. Это ключ типа, готовой функции в комплекте нет. Тип Params описывает части HTTP-запроса. Только `body` сериализуется в JSON. В `path` лежат значения для подстановки в URL, в `query` — фильтры, в `headers` — обязательные заголовки. Числа и логические значения заголовков и query сериализуются строками. Тип Result описывает JSON целиком, включая обёртку.

```ts
import type {
  ApiError, ApiMethods, ParamsOf, ResultOf, Trip,
  CreateExpenseParams, CreateExpenseResult
} from './travel-planner';

type TripsFilter = ParamsOf<'listTrips'>['query'];
type TripsPage = ResultOf<'listTrips'>;
type UpdateExpenseHeaders = ParamsOf<'updateExpense'>['headers'];
type DeleteStatus = ApiMethods['deleteExpense']['status']; // 204
type Expense = CreateExpenseResult['data'];
type TripRole = Trip['myRole']; // organizer | participant
type ValidationFields = ApiError['error']['details']['fields'];
```

Доступны и стандартные декларации openapi-typescript — `paths`, `components`, `operations`. Например, `components['schemas']['Trip']` и `Trip` соответствуют одной схеме. Расширенные типы Params запрещают пустой PATCH и сочетание date с unscheduled=true. UUID, даты и суммы представлены строками. Формат и межполевые ограничения проверяет сервер.

### Пример данных для создания расхода

```ts
import type { CreateExpenseParams } from './travel-planner';

const example: CreateExpenseParams = {
  path: { tripId: '82917f7f-7d32-4279-ba0a-5db5d975490d' },
  headers: {
    'X-CSRF-Token': '<токен текущей сессии>',
    'Idempotency-Key': '2d6c580b-29ee-4907-9e44-e6604bfb86cf'
  },
  body: {
    amountMinor: '125050',
    currencyCode: 'RUB',
    spentOn: '2027-05-01',
    categoryId: 'f044c532-1957-4f82-9354-6ea66a5e5b61',
    payerMemberId: '7278cbb1-4792-4c44-82cd-a8b15f677ab7',
    description: 'Обед'
  }
};
```

Значения примера замените данными выбранной поездки. Получите categoryId из listBudgetCategories, payerMemberId из listMembers. Для плательщика нужен Member.id, а не User.id. При успехе статус 201, ответ содержит data и warnings. После записи обновите список расходов и бюджет.

## Подключение и авторизация

Базовый путь — `/api/v1`. При совместном локальном запуске через Nginx адрес приложения — `http://localhost:8080`, документация — `/api/docs`, JSON — `/api/openapi.json`. Для этого нужна версия бэкенда с TF-3 или новее. Постоянного публичного адреса пока нет. Используйте один origin через reverse proxy, включая локальную разработку. Бэкенд сверяет Origin с APP_ORIGIN. Не передавайте секреты сервера в браузер.

1. До регистрации или входа выполните getCsrf. Браузер должен сохранить cookie pre. Берите токен из data.csrfToken.
2. Передавайте X-CSRF-Token для каждого POST, PUT, PATCH и DELETE, включая login, register, logout и запросы без JSON.
3. После register или login браузер сохранит HttpOnly cookie sid. Замените токен значением из ответа SessionResponse. Bearer-токен не используется. При перезагрузке получите getCsrf и getMe.
4. После logout очистите кеш пользователя и токен. Для нового входа снова выполните getCsrf. Health-проверки открыты на уровне API. На staging возможна дополнительная авторизация шлюза.

## Общие правила

- Объект — `{data, warnings}`. Предупреждение не отменяет запись. Список — `{items, nextCursor}`. HTTP 204 — пустой ответ, тип void, JSON не разбирать.
- Первая страница без cursor. Передавайте nextCursor с теми же фильтрами, пока он не станет null. По умолчанию 20 записей, максимум 100.
- X-Expected-Version берётся из version редактируемой сущности. При удалении локации дополнительно нужен query expectedReferencesVersion из referencesVersion. При LOCATION_IN_USE покажите подтверждение и только после согласия передайте detachActivities=true.
- Idempotency-Key — новый UUID для одного действия пользователя. При потере ответа повторяйте исходную операцию с тем же UUID, телом и версией. Для нового действия нужен новый UUID. Приглашения защищены от дублей по адресату и поездке.
- В PATCH передавайте только изменившиеся поля. Пропущенное поле сохраняет значение. Явный null очищает только nullable-поля.
- Денежные значения *Minor — точные десятичные строки целых единиц. Не переводите в JS Number. Число знаков валюты берите из getReferenceData. Для RUB "125050" означает 1 250,50 ₽. Лимит null означает отсутствие ограничения, "0" — нулевой бюджет.
- Даты — YYYY-MM-DD. Время мероприятия — HH:mm в зоне Trip.timezone. При неоднозначном времени передайте startOffsetMinutes или endOffsetMinutes. Моменты времени сервер возвращает в UTC. Список дней getSchedule содержит счётчики, карточки дня загружайте через listActivities.
- Приглашения живут 72 часа. Для уведомлений доступны listNotifications, getUnreadCount и markRead с телом `{"read":true}`. При resourceAvailable=false не показывайте переход. Кнопки редактирования определяйте по permissions.

## Ошибки

Ответ API описан типом ApiError. Сохраняйте requestId для диагностики, не записывайте в логи cookie, токены и пароли. Ответы шлюза и сетевые ошибки могут не иметь JSON.

| HTTP | Действие интерфейса |
|---|---|
| 400 | Проверить формат JSON |
| 401 | INVALID_CREDENTIALS при входе или UNAUTHORIZED при отсутствии сессии |
| 403 | При CSRF_INVALID обновить токен. При FORBIDDEN действие недоступно |
| 404 | Ресурс отсутствует либо доступ к нему закрыт. Убрать устаревшие данные |
| 409 | VERSION_CONFLICT или RELATED_DATA_CHANGED требуют перечитать объект. Сохранить черновик. При IDEMPOTENCY_CONFLICT проверить ключ и исходное тело |
| 422 | При VALIDATION_ERROR взять error.details.fields с path и message. Возможны бизнес-коды, например OUTSIDE_TRIP, AMBIGUOUS_TIME и CURRENCY_MISMATCH |
| 429 | Соблюдать паузу в секундах из Retry-After |
| 500, 503 | Показать ошибку с requestId. Не повторять запись с новым ключом автоматически |

## Обновление комплекта

В репозитории бэкенда источником служит contracts/openapi.json. После изменения контракта выполните `npm run contract:generate` и `npm run contract:check`. Для фронтенда достаточно получить обновлённые файлы из одной версии комплекта.
