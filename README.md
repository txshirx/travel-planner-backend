# Travel Planner · Backend

## TF-1 · Модульная архитектура NestJS

Входная точка API — `src/main.ts`. Корневой `AppModule` связывает модули auth, trips и health. В каждом модуле контроллер принимает HTTP-запрос и вызывает сервис. Входные модели auth и trips проверяет SchemaPipe. DatabaseModule предоставляет общий экземпляр Prisma в пределах процесса.

В `src/common` находятся глобальные SessionGuard, CsrfGuard и ApiFilter. Декоратор @Public() отключает только проверку сессии. CSRF остаётся обязательным для операций записи.

WorkerModule и DispatcherModule запускаются отдельно как Nest application contexts. В `src/modules/maintenance` планировщик регистрирует задачу через @InjectQueue, обработчик наследует WorkerHost.

[Правила разработки и формат коммитов](AGENTS.md)

NestJS, PostgreSQL 17 / Prisma, Redis и BullMQ. Node.js 24. [Целевая спецификация](contracts/implementation-spec-mvp.md).

## Запуск

Для запуска всего проекта см. [travel-planner-infra](https://github.com/txshirx/travel-planner-infra). Для отдельного процесса задайте DATABASE_URL, REDIS_HOST, REDIS_PORT, APP_ORIGIN (точный origin без завершающего слеша) и случайный CSRF_SECRET длиной от 32 символов. NODE_ENV=production требует HTTPS. TRUST_PROXY=1 разрешён только за одним доверенным прокси при закрытом порте API.

```sh
npm ci --ignore-scripts
npm run build
npm run migrate
npm start
```

В отдельных терминалах запустить `npm run dispatcher` и `npm run worker`. В изолированной тестовой БД и Redis после сборки и миграций выполнить `npm test`. Тесты создают записи и запускают обработку очереди.

## Первая итерация

Префикс /api/v1. GET auth/csrf выдаёт cookie и data.csrfToken. Передавайте credentials, Origin и X-CSRF-Token на запись. После входа используйте новый токен.

- GET health/live, health/ready
- GET auth/csrf, POST auth/register, auth/login, auth/logout
- GET и PATCH me (X-Expected-Version)
- GET и POST trips (на POST требуется Idempotency-Key UUID), GET trips/:tripId

Поездка, организатор, бюджет и пять категорий создаются атомарно. Очередь maintenance очищает истёкшие сессии и старые попытки входа. Уведомления, outbox, приглашения, программа, финансовые операции и остальные API пока в плане. Проверка готовности оценивает подключение к таблицам и Redis, без контроля heartbeat worker. Не разворачивать как готовый production.
