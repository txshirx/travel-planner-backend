# Travel Planner · 43 HTTP-операции

Базовый путь `/api/v1`. Ключи первой колонки используются в `ParamsOf` и `ResultOf`. В query знаком ? отмечены необязательные параметры. Все заголовки из таблицы обязательны. Для тела с JSON нужен также Content-Type application/json. Для защищённых запросов браузер отправляет cookie sid.

| Ключ | HTTP | Query | Заголовки | JSON запроса | Успех |
|---|---|---|---|---|---|
| `getCsrf` | `GET /auth/csrf` | — | — | — | 200 CsrfResponse |
| `register` | `POST /auth/register` | — | X-CSRF-Token | RegisterRequest | 201 SessionResponse |
| `login` | `POST /auth/login` | — | X-CSRF-Token | LoginRequest | 200 SessionResponse |
| `logout` | `POST /auth/logout` | — | X-CSRF-Token | — | 204 void |
| `getMe` | `GET /me` | — | — | — | 200 UserResponse |
| `updateMe` | `PATCH /me` | — | X-CSRF-Token, X-Expected-Version | UserPatch | 200 UserResponse |
| `getReferenceData` | `GET /reference-data` | — | — | — | 200 ReferenceDataResponse |
| `listTrips` | `GET /trips` | cursor?, limit?, status? | — | — | 200 TripPage |
| `createTrip` | `POST /trips` | — | X-CSRF-Token, Idempotency-Key | TripCreate | 201 TripResponse |
| `getTrip` | `GET /trips/{tripId}` | — | — | — | 200 TripResponse |
| `updateTrip` | `PATCH /trips/{tripId}` | — | X-CSRF-Token, X-Expected-Version | TripPatch | 200 TripResponse |
| `deleteTrip` | `DELETE /trips/{tripId}` | — | X-CSRF-Token, X-Expected-Version | — | 204 void |
| `listMembers` | `GET /trips/{tripId}/members` | cursor?, limit?, state?, role? | — | — | 200 MemberPage |
| `removeMember` | `DELETE /trips/{tripId}/members/{memberId}` | — | X-CSRF-Token, X-Expected-Version | — | 204 void |
| `listSentInvitations` | `GET /trips/{tripId}/invitations` | cursor?, limit? | — | — | 200 InvitationPage |
| `invite` | `POST /trips/{tripId}/invitations` | — | X-CSRF-Token | InvitationCreate | 201 InvitationResponse |
| `revokeInvitation` | `DELETE /trips/{tripId}/invitations/{invitationId}` | — | X-CSRF-Token, X-Expected-Version | — | 204 void |
| `listInvitations` | `GET /invitations` | cursor?, limit? | — | — | 200 InvitationPage |
| `acceptInvitation` | `POST /invitations/{invitationId}/accept` | — | X-CSRF-Token | — | 200 MemberResponse |
| `getSchedule` | `GET /trips/{tripId}/schedule` | — | — | — | 200 ScheduleResponse |
| `listActivities` | `GET /trips/{tripId}/activities` | cursor?, limit?, date?, unscheduled?, locationId? | — | — | 200 ActivityPage |
| `createActivity` | `POST /trips/{tripId}/activities` | — | X-CSRF-Token, Idempotency-Key | ActivityCreate | 201 ActivityResponse |
| `getActivity` | `GET /trips/{tripId}/activities/{activityId}` | — | — | — | 200 ActivityResponse |
| `updateActivity` | `PATCH /trips/{tripId}/activities/{activityId}` | — | X-CSRF-Token, X-Expected-Version | ActivityPatch | 200 ActivityResponse |
| `deleteActivity` | `DELETE /trips/{tripId}/activities/{activityId}` | — | X-CSRF-Token, X-Expected-Version | — | 204 void |
| `listLocations` | `GET /trips/{tripId}/locations` | cursor?, limit?, day?, activityCategory? | — | — | 200 LocationPage |
| `createLocation` | `POST /trips/{tripId}/locations` | — | X-CSRF-Token, Idempotency-Key | LocationCreate | 201 LocationResponse |
| `getLocation` | `GET /trips/{tripId}/locations/{locationId}` | — | — | — | 200 LocationResponse |
| `updateLocation` | `PATCH /trips/{tripId}/locations/{locationId}` | — | X-CSRF-Token, X-Expected-Version | LocationPatch | 200 LocationResponse |
| `deleteLocation` | `DELETE /trips/{tripId}/locations/{locationId}` | detachActivities?, expectedReferencesVersion | X-CSRF-Token, X-Expected-Version | — | 204 void |
| `getBudget` | `GET /trips/{tripId}/budget` | — | — | — | 200 BudgetResponse |
| `setBudget` | `PUT /trips/{tripId}/budget` | — | X-CSRF-Token, X-Expected-Version | BudgetPut | 200 BudgetResponse |
| `listBudgetCategories` | `GET /trips/{tripId}/budget/categories` | cursor?, limit? | — | — | 200 BudgetCategoryPage |
| `listExpenses` | `GET /trips/{tripId}/expenses` | cursor?, limit?, dateFrom?, dateTo?, categoryId?, payerMemberId? | — | — | 200 ExpensePage |
| `createExpense` | `POST /trips/{tripId}/expenses` | — | X-CSRF-Token, Idempotency-Key | ExpenseCreate | 201 ExpenseResponse |
| `getExpense` | `GET /trips/{tripId}/expenses/{expenseId}` | — | — | — | 200 ExpenseResponse |
| `updateExpense` | `PATCH /trips/{tripId}/expenses/{expenseId}` | — | X-CSRF-Token, X-Expected-Version, Idempotency-Key | ExpensePatch | 200 ExpenseResponse |
| `deleteExpense` | `DELETE /trips/{tripId}/expenses/{expenseId}` | — | X-CSRF-Token, X-Expected-Version, Idempotency-Key | — | 204 void |
| `listNotifications` | `GET /notifications` | cursor?, limit?, unreadOnly? | — | — | 200 NotificationPage |
| `getUnreadCount` | `GET /notifications/unread-count` | — | — | — | 200 UnreadCountResponse |
| `markRead` | `PATCH /notifications/{notificationId}` | — | X-CSRF-Token | NotificationPatch | 200 NotificationResponse |
| `live` | `GET /health/live` | — | — | — | 200 HealthResponse |
| `ready` | `GET /health/ready` | — | — | — | 200 HealthResponse |
