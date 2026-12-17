// Generated from openapi.json. Type declarations only.
type AtLeastOne<T> = {
  [K in keyof T]-?: Required<Pick<T, K>> & Partial<Omit<T, K>>;
}[keyof T];
export type Warning = components["schemas"]["Warning"];
export type ApiError = components["schemas"]["Error"];
export type Csrf = components["schemas"]["Csrf"];
export type User = components["schemas"]["User"];
export type Session = components["schemas"]["Session"];
export type RegisterRequest = components["schemas"]["RegisterRequest"];
export type LoginRequest = components["schemas"]["LoginRequest"];
export type UserPatch = AtLeastOne<components["schemas"]["UserPatch"]>;
export type ReferenceData = components["schemas"]["ReferenceData"];
export type Trip = components["schemas"]["Trip"];
export type TripCreate = components["schemas"]["TripCreate"];
export type TripPatch = AtLeastOne<components["schemas"]["TripPatch"]>;
export type Member = components["schemas"]["Member"];
export type Invitation = components["schemas"]["Invitation"];
export type InvitationCreate = components["schemas"]["InvitationCreate"];
export type Activity = components["schemas"]["Activity"];
export type ActivityCreate = components["schemas"]["ActivityCreate"];
export type ActivityPatch = AtLeastOne<components["schemas"]["ActivityPatch"]>;
export type Schedule = components["schemas"]["Schedule"];
export type Location = components["schemas"]["Location"];
export type LocationCreate = components["schemas"]["LocationCreate"];
export type LocationPatch = AtLeastOne<components["schemas"]["LocationPatch"]>;
export type BudgetCategory = components["schemas"]["BudgetCategory"];
export type Budget = components["schemas"]["Budget"];
export type BudgetPut = components["schemas"]["BudgetPut"];
export type Expense = components["schemas"]["Expense"];
export type ExpenseCreate = components["schemas"]["ExpenseCreate"];
export type ExpensePatch = AtLeastOne<components["schemas"]["ExpensePatch"]>;
export type Notification = components["schemas"]["Notification"];
export type NotificationPatch = components["schemas"]["NotificationPatch"];
export type UnreadCount = components["schemas"]["UnreadCount"];
export type Health = components["schemas"]["Health"];
export type CsrfResponse = components["schemas"]["CsrfResponse"];
export type SessionResponse = components["schemas"]["SessionResponse"];
export type UserResponse = components["schemas"]["UserResponse"];
export type ReferenceDataResponse =
  components["schemas"]["ReferenceDataResponse"];
export type TripPage = components["schemas"]["TripPage"];
export type TripResponse = components["schemas"]["TripResponse"];
export type MemberPage = components["schemas"]["MemberPage"];
export type MemberResponse = components["schemas"]["MemberResponse"];
export type InvitationPage = components["schemas"]["InvitationPage"];
export type InvitationResponse = components["schemas"]["InvitationResponse"];
export type ScheduleResponse = components["schemas"]["ScheduleResponse"];
export type ActivityPage = components["schemas"]["ActivityPage"];
export type ActivityResponse = components["schemas"]["ActivityResponse"];
export type LocationPage = components["schemas"]["LocationPage"];
export type LocationResponse = components["schemas"]["LocationResponse"];
export type BudgetResponse = components["schemas"]["BudgetResponse"];
export type BudgetCategoryPage = components["schemas"]["BudgetCategoryPage"];
export type ExpensePage = components["schemas"]["ExpensePage"];
export type ExpenseResponse = components["schemas"]["ExpenseResponse"];
export type NotificationPage = components["schemas"]["NotificationPage"];
export type UnreadCountResponse = components["schemas"]["UnreadCountResponse"];
export type NotificationResponse =
  components["schemas"]["NotificationResponse"];
export type HealthResponse = components["schemas"]["HealthResponse"];
/** GET /auth/csrf — Получить CSRF-токен. */
export type GetCsrfParams = void;
export type GetCsrfResult = CsrfResponse;
/** POST /auth/register — Зарегистрироваться и войти. */
export type RegisterParams = {
  headers: NonNullable<operations["postAuthRegister"]["parameters"]["header"]>;
  body: RegisterRequest;
};
export type RegisterResult = SessionResponse;
/** POST /auth/login — Войти. */
export type LoginParams = {
  headers: NonNullable<operations["postAuthLogin"]["parameters"]["header"]>;
  body: LoginRequest;
};
export type LoginResult = SessionResponse;
/** POST /auth/logout — Выйти. */
export type LogoutParams = {
  headers: NonNullable<operations["postAuthLogout"]["parameters"]["header"]>;
};
export type LogoutResult = void;
/** GET /me — Получить профиль. */
export type GetMeParams = void;
export type GetMeResult = UserResponse;
/** PATCH /me — Изменить профиль. */
export type UpdateMeParams = {
  headers: NonNullable<operations["patchMe"]["parameters"]["header"]>;
  body: UserPatch;
};
export type UpdateMeResult = UserResponse;
/** GET /reference-data — Получить валюты, часовые пояса и справочники. */
export type GetReferenceDataParams = void;
export type GetReferenceDataResult = ReferenceDataResponse;
/** GET /trips — Список доступных поездок. */
export type ListTripsParams = {
  query?: NonNullable<operations["getTrips"]["parameters"]["query"]>;
};
export type ListTripsResult = TripPage;
/** POST /trips — Создать поездку. */
export type CreateTripParams = {
  headers: NonNullable<operations["postTrips"]["parameters"]["header"]>;
  body: TripCreate;
};
export type CreateTripResult = TripResponse;
/** GET /trips/{tripId} — Карточка поездки. */
export type GetTripParams = {
  path: NonNullable<operations["getTripsTripId"]["parameters"]["path"]>;
};
export type GetTripResult = TripResponse;
/** PATCH /trips/{tripId} — Изменить параметры или статус. */
export type UpdateTripParams = {
  path: NonNullable<operations["patchTripsTripId"]["parameters"]["path"]>;
  headers: NonNullable<operations["patchTripsTripId"]["parameters"]["header"]>;
  body: TripPatch;
};
export type UpdateTripResult = TripResponse;
/** DELETE /trips/{tripId} — Удалить поездку. */
export type DeleteTripParams = {
  path: NonNullable<operations["deleteTripsTripId"]["parameters"]["path"]>;
  headers: NonNullable<operations["deleteTripsTripId"]["parameters"]["header"]>;
};
export type DeleteTripResult = void;
/** GET /trips/{tripId}/members — Список участников, включая исторических. */
export type ListMembersParams = {
  path: NonNullable<operations["getTripsTripIdMembers"]["parameters"]["path"]>;
  query?: NonNullable<
    operations["getTripsTripIdMembers"]["parameters"]["query"]
  >;
};
export type ListMembersResult = MemberPage;
/** DELETE /trips/{tripId}/members/{memberId} — Исключить участника. */
export type RemoveMemberParams = {
  path: NonNullable<
    operations["deleteTripsTripIdMembersMemberId"]["parameters"]["path"]
  >;
  headers: NonNullable<
    operations["deleteTripsTripIdMembersMemberId"]["parameters"]["header"]
  >;
};
export type RemoveMemberResult = void;
/** GET /trips/{tripId}/invitations — Список отправленных приглашений без токенов. */
export type ListSentInvitationsParams = {
  path: NonNullable<
    operations["getTripsTripIdInvitations"]["parameters"]["path"]
  >;
  query?: NonNullable<
    operations["getTripsTripIdInvitations"]["parameters"]["query"]
  >;
};
export type ListSentInvitationsResult = InvitationPage;
/** POST /trips/{tripId}/invitations — Пригласить зарегистрированного пользователя. */
export type InviteParams = {
  path: NonNullable<
    operations["postTripsTripIdInvitations"]["parameters"]["path"]
  >;
  headers: NonNullable<
    operations["postTripsTripIdInvitations"]["parameters"]["header"]
  >;
  body: InvitationCreate;
};
export type InviteResult = InvitationResponse;
/** DELETE /trips/{tripId}/invitations/{invitationId} — Отозвать приглашение. */
export type RevokeInvitationParams = {
  path: NonNullable<
    operations["deleteTripsTripIdInvitationsInvitationId"]["parameters"]["path"]
  >;
  headers: NonNullable<
    operations["deleteTripsTripIdInvitationsInvitationId"]["parameters"]["header"]
  >;
};
export type RevokeInvitationResult = void;
/** GET /invitations — Входящие приглашения текущему пользователю. */
export type ListInvitationsParams = {
  query?: NonNullable<operations["getInvitations"]["parameters"]["query"]>;
};
export type ListInvitationsResult = InvitationPage;
/** POST /invitations/{invitationId}/accept — Принять входящее приглашение из центра уведомлений. */
export type AcceptInvitationParams = {
  path: NonNullable<
    operations["postInvitationsInvitationIdAccept"]["parameters"]["path"]
  >;
  headers: NonNullable<
    operations["postInvitationsInvitationIdAccept"]["parameters"]["header"]
  >;
};
export type AcceptInvitationResult = MemberResponse;
/** GET /trips/{tripId}/schedule — Получить дни, счётчики и версию программы. */
export type GetScheduleParams = {
  path: NonNullable<operations["getTripsTripIdSchedule"]["parameters"]["path"]>;
};
export type GetScheduleResult = ScheduleResponse;
/** GET /trips/{tripId}/activities — Список мероприятий. */
export type ListActivitiesParams = {
  path: NonNullable<
    operations["getTripsTripIdActivities"]["parameters"]["path"]
  >;
  query?: NonNullable<
    operations["getTripsTripIdActivities"]["parameters"]["query"]
  > &
    (
      | { date?: string; unscheduled?: false }
      | { date?: never; unscheduled: true }
    );
};
export type ListActivitiesResult = ActivityPage;
/** POST /trips/{tripId}/activities — Добавить мероприятие. */
export type CreateActivityParams = {
  path: NonNullable<
    operations["postTripsTripIdActivities"]["parameters"]["path"]
  >;
  headers: NonNullable<
    operations["postTripsTripIdActivities"]["parameters"]["header"]
  >;
  body: ActivityCreate;
};
export type CreateActivityResult = ActivityResponse;
/** GET /trips/{tripId}/activities/{activityId} — Карточка мероприятия. */
export type GetActivityParams = {
  path: NonNullable<
    operations["getTripsTripIdActivitiesActivityId"]["parameters"]["path"]
  >;
};
export type GetActivityResult = ActivityResponse;
/** PATCH /trips/{tripId}/activities/{activityId} — Изменить мероприятие. */
export type UpdateActivityParams = {
  path: NonNullable<
    operations["patchTripsTripIdActivitiesActivityId"]["parameters"]["path"]
  >;
  headers: NonNullable<
    operations["patchTripsTripIdActivitiesActivityId"]["parameters"]["header"]
  >;
  body: ActivityPatch;
};
export type UpdateActivityResult = ActivityResponse;
/** DELETE /trips/{tripId}/activities/{activityId} — Удалить мероприятие. */
export type DeleteActivityParams = {
  path: NonNullable<
    operations["deleteTripsTripIdActivitiesActivityId"]["parameters"]["path"]
  >;
  headers: NonNullable<
    operations["deleteTripsTripIdActivitiesActivityId"]["parameters"]["header"]
  >;
};
export type DeleteActivityResult = void;
/** GET /trips/{tripId}/locations — Список локаций и точек карты. */
export type ListLocationsParams = {
  path: NonNullable<
    operations["getTripsTripIdLocations"]["parameters"]["path"]
  >;
  query?: NonNullable<
    operations["getTripsTripIdLocations"]["parameters"]["query"]
  >;
};
export type ListLocationsResult = LocationPage;
/** POST /trips/{tripId}/locations — Сохранить локацию. */
export type CreateLocationParams = {
  path: NonNullable<
    operations["postTripsTripIdLocations"]["parameters"]["path"]
  >;
  headers: NonNullable<
    operations["postTripsTripIdLocations"]["parameters"]["header"]
  >;
  body: LocationCreate;
};
export type CreateLocationResult = LocationResponse;
/** GET /trips/{tripId}/locations/{locationId} — Карточка локации и число связей. */
export type GetLocationParams = {
  path: NonNullable<
    operations["getTripsTripIdLocationsLocationId"]["parameters"]["path"]
  >;
};
export type GetLocationResult = LocationResponse;
/** PATCH /trips/{tripId}/locations/{locationId} — Изменить локацию. */
export type UpdateLocationParams = {
  path: NonNullable<
    operations["patchTripsTripIdLocationsLocationId"]["parameters"]["path"]
  >;
  headers: NonNullable<
    operations["patchTripsTripIdLocationsLocationId"]["parameters"]["header"]
  >;
  body: LocationPatch;
};
export type UpdateLocationResult = LocationResponse;
/** DELETE /trips/{tripId}/locations/{locationId} — Удалить локацию, сохранив мероприятия. */
export type DeleteLocationParams = {
  path: NonNullable<
    operations["deleteTripsTripIdLocationsLocationId"]["parameters"]["path"]
  >;
  query: NonNullable<
    operations["deleteTripsTripIdLocationsLocationId"]["parameters"]["query"]
  >;
  headers: NonNullable<
    operations["deleteTripsTripIdLocationsLocationId"]["parameters"]["header"]
  >;
};
export type DeleteLocationResult = void;
/** GET /trips/{tripId}/budget — Общий бюджет и категории. */
export type GetBudgetParams = {
  path: NonNullable<operations["getTripsTripIdBudget"]["parameters"]["path"]>;
};
export type GetBudgetResult = BudgetResponse;
/** PUT /trips/{tripId}/budget — Установить или убрать общий лимит. */
export type SetBudgetParams = {
  path: NonNullable<operations["putTripsTripIdBudget"]["parameters"]["path"]>;
  headers: NonNullable<
    operations["putTripsTripIdBudget"]["parameters"]["header"]
  >;
  body: BudgetPut;
};
export type SetBudgetResult = BudgetResponse;
/** GET /trips/{tripId}/budget/categories — Список бюджетных категорий. */
export type ListBudgetCategoriesParams = {
  path: NonNullable<
    operations["getTripsTripIdBudgetCategories"]["parameters"]["path"]
  >;
  query?: NonNullable<
    operations["getTripsTripIdBudgetCategories"]["parameters"]["query"]
  >;
};
export type ListBudgetCategoriesResult = BudgetCategoryPage;
/** GET /trips/{tripId}/expenses — Список расходов с фильтрами. */
export type ListExpensesParams = {
  path: NonNullable<operations["getTripsTripIdExpenses"]["parameters"]["path"]>;
  query?: NonNullable<
    operations["getTripsTripIdExpenses"]["parameters"]["query"]
  >;
};
export type ListExpensesResult = ExpensePage;
/** POST /trips/{tripId}/expenses — Добавить расход. */
export type CreateExpenseParams = {
  path: NonNullable<
    operations["postTripsTripIdExpenses"]["parameters"]["path"]
  >;
  headers: NonNullable<
    operations["postTripsTripIdExpenses"]["parameters"]["header"]
  >;
  body: ExpenseCreate;
};
export type CreateExpenseResult = ExpenseResponse;
/** GET /trips/{tripId}/expenses/{expenseId} — Карточка расхода. */
export type GetExpenseParams = {
  path: NonNullable<
    operations["getTripsTripIdExpensesExpenseId"]["parameters"]["path"]
  >;
};
export type GetExpenseResult = ExpenseResponse;
/** PATCH /trips/{tripId}/expenses/{expenseId} — Изменить расход. */
export type UpdateExpenseParams = {
  path: NonNullable<
    operations["patchTripsTripIdExpensesExpenseId"]["parameters"]["path"]
  >;
  headers: NonNullable<
    operations["patchTripsTripIdExpensesExpenseId"]["parameters"]["header"]
  >;
  body: ExpensePatch;
};
export type UpdateExpenseResult = ExpenseResponse;
/** DELETE /trips/{tripId}/expenses/{expenseId} — Удалить расход. */
export type DeleteExpenseParams = {
  path: NonNullable<
    operations["deleteTripsTripIdExpensesExpenseId"]["parameters"]["path"]
  >;
  headers: NonNullable<
    operations["deleteTripsTripIdExpensesExpenseId"]["parameters"]["header"]
  >;
};
export type DeleteExpenseResult = void;
/** GET /notifications — Центр уведомлений. */
export type ListNotificationsParams = {
  query?: NonNullable<operations["getNotifications"]["parameters"]["query"]>;
};
export type ListNotificationsResult = NotificationPage;
/** GET /notifications/unread-count — Число непрочитанных. */
export type GetUnreadCountParams = void;
export type GetUnreadCountResult = UnreadCountResponse;
/** PATCH /notifications/{notificationId} — Отметить уведомление прочитанным. */
export type MarkReadParams = {
  path: NonNullable<
    operations["patchNotificationsNotificationId"]["parameters"]["path"]
  >;
  headers: NonNullable<
    operations["patchNotificationsNotificationId"]["parameters"]["header"]
  >;
  body: NotificationPatch;
};
export type MarkReadResult = NotificationResponse;
/** GET /health/live — Проверить процесс. */
export type LiveParams = void;
export type LiveResult = HealthResponse;
/** GET /health/ready — Проверить готовность API. */
export type ReadyParams = void;
export type ReadyResult = HealthResponse;
export interface ApiMethods {
  getCsrf: {
    method: "GET";
    path: "/auth/csrf";
    params: GetCsrfParams;
    status: 200;
    result: GetCsrfResult;
    error: ApiError;
  };
  register: {
    method: "POST";
    path: "/auth/register";
    params: RegisterParams;
    status: 201;
    result: RegisterResult;
    error: ApiError;
  };
  login: {
    method: "POST";
    path: "/auth/login";
    params: LoginParams;
    status: 200;
    result: LoginResult;
    error: ApiError;
  };
  logout: {
    method: "POST";
    path: "/auth/logout";
    params: LogoutParams;
    status: 204;
    result: LogoutResult;
    error: ApiError;
  };
  getMe: {
    method: "GET";
    path: "/me";
    params: GetMeParams;
    status: 200;
    result: GetMeResult;
    error: ApiError;
  };
  updateMe: {
    method: "PATCH";
    path: "/me";
    params: UpdateMeParams;
    status: 200;
    result: UpdateMeResult;
    error: ApiError;
  };
  getReferenceData: {
    method: "GET";
    path: "/reference-data";
    params: GetReferenceDataParams;
    status: 200;
    result: GetReferenceDataResult;
    error: ApiError;
  };
  listTrips: {
    method: "GET";
    path: "/trips";
    params: ListTripsParams;
    status: 200;
    result: ListTripsResult;
    error: ApiError;
  };
  createTrip: {
    method: "POST";
    path: "/trips";
    params: CreateTripParams;
    status: 201;
    result: CreateTripResult;
    error: ApiError;
  };
  getTrip: {
    method: "GET";
    path: "/trips/{tripId}";
    params: GetTripParams;
    status: 200;
    result: GetTripResult;
    error: ApiError;
  };
  updateTrip: {
    method: "PATCH";
    path: "/trips/{tripId}";
    params: UpdateTripParams;
    status: 200;
    result: UpdateTripResult;
    error: ApiError;
  };
  deleteTrip: {
    method: "DELETE";
    path: "/trips/{tripId}";
    params: DeleteTripParams;
    status: 204;
    result: DeleteTripResult;
    error: ApiError;
  };
  listMembers: {
    method: "GET";
    path: "/trips/{tripId}/members";
    params: ListMembersParams;
    status: 200;
    result: ListMembersResult;
    error: ApiError;
  };
  removeMember: {
    method: "DELETE";
    path: "/trips/{tripId}/members/{memberId}";
    params: RemoveMemberParams;
    status: 204;
    result: RemoveMemberResult;
    error: ApiError;
  };
  listSentInvitations: {
    method: "GET";
    path: "/trips/{tripId}/invitations";
    params: ListSentInvitationsParams;
    status: 200;
    result: ListSentInvitationsResult;
    error: ApiError;
  };
  invite: {
    method: "POST";
    path: "/trips/{tripId}/invitations";
    params: InviteParams;
    status: 201;
    result: InviteResult;
    error: ApiError;
  };
  revokeInvitation: {
    method: "DELETE";
    path: "/trips/{tripId}/invitations/{invitationId}";
    params: RevokeInvitationParams;
    status: 204;
    result: RevokeInvitationResult;
    error: ApiError;
  };
  listInvitations: {
    method: "GET";
    path: "/invitations";
    params: ListInvitationsParams;
    status: 200;
    result: ListInvitationsResult;
    error: ApiError;
  };
  acceptInvitation: {
    method: "POST";
    path: "/invitations/{invitationId}/accept";
    params: AcceptInvitationParams;
    status: 200;
    result: AcceptInvitationResult;
    error: ApiError;
  };
  getSchedule: {
    method: "GET";
    path: "/trips/{tripId}/schedule";
    params: GetScheduleParams;
    status: 200;
    result: GetScheduleResult;
    error: ApiError;
  };
  listActivities: {
    method: "GET";
    path: "/trips/{tripId}/activities";
    params: ListActivitiesParams;
    status: 200;
    result: ListActivitiesResult;
    error: ApiError;
  };
  createActivity: {
    method: "POST";
    path: "/trips/{tripId}/activities";
    params: CreateActivityParams;
    status: 201;
    result: CreateActivityResult;
    error: ApiError;
  };
  getActivity: {
    method: "GET";
    path: "/trips/{tripId}/activities/{activityId}";
    params: GetActivityParams;
    status: 200;
    result: GetActivityResult;
    error: ApiError;
  };
  updateActivity: {
    method: "PATCH";
    path: "/trips/{tripId}/activities/{activityId}";
    params: UpdateActivityParams;
    status: 200;
    result: UpdateActivityResult;
    error: ApiError;
  };
  deleteActivity: {
    method: "DELETE";
    path: "/trips/{tripId}/activities/{activityId}";
    params: DeleteActivityParams;
    status: 204;
    result: DeleteActivityResult;
    error: ApiError;
  };
  listLocations: {
    method: "GET";
    path: "/trips/{tripId}/locations";
    params: ListLocationsParams;
    status: 200;
    result: ListLocationsResult;
    error: ApiError;
  };
  createLocation: {
    method: "POST";
    path: "/trips/{tripId}/locations";
    params: CreateLocationParams;
    status: 201;
    result: CreateLocationResult;
    error: ApiError;
  };
  getLocation: {
    method: "GET";
    path: "/trips/{tripId}/locations/{locationId}";
    params: GetLocationParams;
    status: 200;
    result: GetLocationResult;
    error: ApiError;
  };
  updateLocation: {
    method: "PATCH";
    path: "/trips/{tripId}/locations/{locationId}";
    params: UpdateLocationParams;
    status: 200;
    result: UpdateLocationResult;
    error: ApiError;
  };
  deleteLocation: {
    method: "DELETE";
    path: "/trips/{tripId}/locations/{locationId}";
    params: DeleteLocationParams;
    status: 204;
    result: DeleteLocationResult;
    error: ApiError;
  };
  getBudget: {
    method: "GET";
    path: "/trips/{tripId}/budget";
    params: GetBudgetParams;
    status: 200;
    result: GetBudgetResult;
    error: ApiError;
  };
  setBudget: {
    method: "PUT";
    path: "/trips/{tripId}/budget";
    params: SetBudgetParams;
    status: 200;
    result: SetBudgetResult;
    error: ApiError;
  };
  listBudgetCategories: {
    method: "GET";
    path: "/trips/{tripId}/budget/categories";
    params: ListBudgetCategoriesParams;
    status: 200;
    result: ListBudgetCategoriesResult;
    error: ApiError;
  };
  listExpenses: {
    method: "GET";
    path: "/trips/{tripId}/expenses";
    params: ListExpensesParams;
    status: 200;
    result: ListExpensesResult;
    error: ApiError;
  };
  createExpense: {
    method: "POST";
    path: "/trips/{tripId}/expenses";
    params: CreateExpenseParams;
    status: 201;
    result: CreateExpenseResult;
    error: ApiError;
  };
  getExpense: {
    method: "GET";
    path: "/trips/{tripId}/expenses/{expenseId}";
    params: GetExpenseParams;
    status: 200;
    result: GetExpenseResult;
    error: ApiError;
  };
  updateExpense: {
    method: "PATCH";
    path: "/trips/{tripId}/expenses/{expenseId}";
    params: UpdateExpenseParams;
    status: 200;
    result: UpdateExpenseResult;
    error: ApiError;
  };
  deleteExpense: {
    method: "DELETE";
    path: "/trips/{tripId}/expenses/{expenseId}";
    params: DeleteExpenseParams;
    status: 204;
    result: DeleteExpenseResult;
    error: ApiError;
  };
  listNotifications: {
    method: "GET";
    path: "/notifications";
    params: ListNotificationsParams;
    status: 200;
    result: ListNotificationsResult;
    error: ApiError;
  };
  getUnreadCount: {
    method: "GET";
    path: "/notifications/unread-count";
    params: GetUnreadCountParams;
    status: 200;
    result: GetUnreadCountResult;
    error: ApiError;
  };
  markRead: {
    method: "PATCH";
    path: "/notifications/{notificationId}";
    params: MarkReadParams;
    status: 200;
    result: MarkReadResult;
    error: ApiError;
  };
  live: {
    method: "GET";
    path: "/health/live";
    params: LiveParams;
    status: 200;
    result: LiveResult;
    error: ApiError;
  };
  ready: {
    method: "GET";
    path: "/health/ready";
    params: ReadyParams;
    status: 200;
    result: ReadyResult;
    error: ApiError;
  };
}
export type MethodName = keyof ApiMethods;
export type ParamsOf<M extends MethodName> = ApiMethods[M]["params"];
export type ResultOf<M extends MethodName> = ApiMethods[M]["result"];

export interface paths {
    "/auth/csrf": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Получить CSRF-токен. */
        get: operations["getAuthCsrf"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/register": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Зарегистрироваться и войти. */
        post: operations["postAuthRegister"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/login": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Войти. */
        post: operations["postAuthLogin"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/logout": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Выйти. */
        post: operations["postAuthLogout"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Получить профиль. */
        get: operations["getMe"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Изменить профиль. */
        patch: operations["patchMe"];
        trace?: never;
    };
    "/reference-data": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Получить валюты, часовые пояса и справочники. */
        get: operations["getReferenceData"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/trips": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Список доступных поездок. */
        get: operations["getTrips"];
        put?: never;
        /** Создать поездку. */
        post: operations["postTrips"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/trips/{tripId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Карточка поездки. */
        get: operations["getTripsTripId"];
        put?: never;
        post?: never;
        /** Удалить поездку. */
        delete: operations["deleteTripsTripId"];
        options?: never;
        head?: never;
        /** Изменить параметры или статус. */
        patch: operations["patchTripsTripId"];
        trace?: never;
    };
    "/trips/{tripId}/members": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Список участников, включая исторических. */
        get: operations["getTripsTripIdMembers"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/trips/{tripId}/members/{memberId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Исключить участника. */
        delete: operations["deleteTripsTripIdMembersMemberId"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/trips/{tripId}/invitations": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Список отправленных приглашений без токенов. */
        get: operations["getTripsTripIdInvitations"];
        put?: never;
        /** Пригласить зарегистрированного пользователя. */
        post: operations["postTripsTripIdInvitations"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/trips/{tripId}/invitations/{invitationId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Отозвать приглашение. */
        delete: operations["deleteTripsTripIdInvitationsInvitationId"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/invitations": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Входящие приглашения текущему пользователю. */
        get: operations["getInvitations"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/invitations/{invitationId}/accept": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Принять входящее приглашение из центра уведомлений. */
        post: operations["postInvitationsInvitationIdAccept"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/trips/{tripId}/schedule": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Получить дни, счётчики и версию программы. */
        get: operations["getTripsTripIdSchedule"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/trips/{tripId}/activities": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Список мероприятий. */
        get: operations["getTripsTripIdActivities"];
        put?: never;
        /** Добавить мероприятие. */
        post: operations["postTripsTripIdActivities"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/trips/{tripId}/activities/{activityId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Карточка мероприятия. */
        get: operations["getTripsTripIdActivitiesActivityId"];
        put?: never;
        post?: never;
        /** Удалить мероприятие. */
        delete: operations["deleteTripsTripIdActivitiesActivityId"];
        options?: never;
        head?: never;
        /** Изменить мероприятие. */
        patch: operations["patchTripsTripIdActivitiesActivityId"];
        trace?: never;
    };
    "/trips/{tripId}/locations": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Список локаций и точек карты. */
        get: operations["getTripsTripIdLocations"];
        put?: never;
        /** Сохранить локацию. */
        post: operations["postTripsTripIdLocations"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/trips/{tripId}/locations/{locationId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Карточка локации и число связей. */
        get: operations["getTripsTripIdLocationsLocationId"];
        put?: never;
        post?: never;
        /** Удалить локацию, сохранив мероприятия. */
        delete: operations["deleteTripsTripIdLocationsLocationId"];
        options?: never;
        head?: never;
        /** Изменить локацию. */
        patch: operations["patchTripsTripIdLocationsLocationId"];
        trace?: never;
    };
    "/trips/{tripId}/budget": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Общий бюджет и категории. */
        get: operations["getTripsTripIdBudget"];
        /** Установить или убрать общий лимит. */
        put: operations["putTripsTripIdBudget"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/trips/{tripId}/budget/categories": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Список бюджетных категорий. */
        get: operations["getTripsTripIdBudgetCategories"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/trips/{tripId}/expenses": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Список расходов с фильтрами. */
        get: operations["getTripsTripIdExpenses"];
        put?: never;
        /** Добавить расход. */
        post: operations["postTripsTripIdExpenses"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/trips/{tripId}/expenses/{expenseId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Карточка расхода. */
        get: operations["getTripsTripIdExpensesExpenseId"];
        put?: never;
        post?: never;
        /** Удалить расход. */
        delete: operations["deleteTripsTripIdExpensesExpenseId"];
        options?: never;
        head?: never;
        /** Изменить расход. */
        patch: operations["patchTripsTripIdExpensesExpenseId"];
        trace?: never;
    };
    "/notifications": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Центр уведомлений. */
        get: operations["getNotifications"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/notifications/unread-count": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Число непрочитанных. */
        get: operations["getNotificationsUnreadCount"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/notifications/{notificationId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Отметить уведомление прочитанным. */
        patch: operations["patchNotificationsNotificationId"];
        trace?: never;
    };
    "/health/live": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Проверить процесс. */
        get: operations["getHealthLive"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/health/ready": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Проверить готовность API. */
        get: operations["getHealthReady"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        Warning: {
            /** @enum {string} */
            code: "SCHEDULE_OVERLAP" | "BUDGET_EXCEEDED";
            message: string;
            resourceIds: string[];
        };
        Error: {
            error: {
                code: string;
                message: string;
                details: {
                    fields?: {
                        path: string;
                        message: string;
                    }[];
                } & {
                    [key: string]: unknown;
                };
            };
            requestId: string;
        };
        Csrf: {
            csrfToken: string;
        };
        User: {
            /** Format: uuid */
            id: string;
            version: number;
            /** Format: date-time */
            createdAt: string;
            /** Format: date-time */
            updatedAt: string;
            /** Format: email */
            email: string;
            name: string;
            preferredCurrency: string;
        };
        Session: {
            user: components["schemas"]["User"];
            csrfToken: string;
            /** Format: date-time */
            expiresAt: string;
        };
        RegisterRequest: {
            /** Format: email */
            email: string;
            password: string;
            name: string;
            preferredCurrency?: string;
        };
        LoginRequest: {
            /** Format: email */
            email: string;
            password: string;
        };
        UserPatch: {
            name?: string;
            preferredCurrency?: string;
        };
        ReferenceData: {
            currencies: {
                code: string;
                label: string;
                minorUnitDigits: number;
            }[];
            timezones: string[];
            activityCategories: {
                /** @enum {string} */
                code: "transport" | "accommodation" | "food" | "sightseeing" | "entertainment" | "shopping" | "other";
                label: string;
            }[];
        };
        Trip: {
            /** Format: uuid */
            id: string;
            version: number;
            /** Format: date-time */
            createdAt: string;
            /** Format: date-time */
            updatedAt: string;
            title: string;
            destination: string;
            /** Format: date */
            startDate: string;
            /** Format: date */
            endDate: string;
            currencyCode: string;
            timezone: string;
            /** @enum {string} */
            status: "draft" | "planning" | "in_progress" | "completed";
            /** Format: uuid */
            organizerMemberId: string;
            /** Format: uuid */
            myMemberId: string;
            /** @enum {string} */
            myRole: "organizer" | "participant";
            scheduleVersion: number;
            permissions: {
                manageTrip: boolean;
                manageMembers: boolean;
                editSharedData: boolean;
                addExpense: boolean;
            };
        };
        TripCreate: {
            title: string;
            destination: string;
            /** Format: date */
            startDate: string;
            /** Format: date */
            endDate: string;
            currencyCode: string;
            timezone: string;
        };
        TripPatch: {
            title?: string;
            destination?: string;
            /** @enum {string} */
            status?: "draft" | "planning" | "in_progress" | "completed";
        };
        Member: {
            /** Format: uuid */
            id: string;
            version: number;
            /** Format: date-time */
            createdAt: string;
            /** Format: date-time */
            updatedAt: string;
            /** Format: uuid */
            tripId: string;
            displayName: string;
            /** @enum {string} */
            role: "organizer" | "participant";
            /** @enum {string} */
            state: "active" | "removed";
            isMe: boolean;
        };
        Invitation: {
            /** Format: uuid */
            id: string;
            version: number;
            /** Format: date-time */
            createdAt: string;
            /** Format: date-time */
            updatedAt: string;
            /** Format: uuid */
            tripId: string;
            tripTitle: string;
            /** @enum {string} */
            role: "participant";
            /** @enum {string} */
            status: "pending" | "accepted" | "revoked" | "expired";
            /** Format: date-time */
            expiresAt: string;
            isRecipient: boolean;
        };
        InvitationCreate: {
            /** Format: email */
            recipientEmail: string;
            /** @enum {string} */
            role: "participant";
        };
        Activity: {
            /** Format: uuid */
            id: string;
            version: number;
            /** Format: date-time */
            createdAt: string;
            /** Format: date-time */
            updatedAt: string;
            /** Format: uuid */
            tripId: string;
            title: string;
            /** @enum {string} */
            category: "transport" | "accommodation" | "food" | "sightseeing" | "entertainment" | "shopping" | "other";
            /** Format: date */
            scheduledDate: string | null;
            /** @description HH:mm в часовом поясе поездки. */
            startLocalTime: string | null;
            /** @description HH:mm в часовом поясе поездки. */
            endLocalTime: string | null;
            /** @description Смещение от UTC в минутах. Для неоднозначного локального времени необходимо выбрать смещение. */
            startOffsetMinutes: number | null;
            /** @description Смещение от UTC в минутах. Для неоднозначного локального времени необходимо выбрать смещение. */
            endOffsetMinutes: number | null;
            /** Format: uuid */
            locationId: string | null;
            /** @description Точная строка в минимальных единицах валюты. Для RUB 125050 означает 1 250,50 ₽. */
            plannedAmountMinor: string | null;
            description: string | null;
            url: string | null;
            /** @enum {string} */
            status: "planned" | "completed" | "cancelled";
            position: number;
            /** Format: date-time */
            startsAt: string | null;
            /** Format: date-time */
            endsAt: string | null;
            permissions: {
                canEdit: boolean;
                canDelete: boolean;
            };
        };
        ActivityCreate: {
            title: string;
            /** @enum {string} */
            category: "transport" | "accommodation" | "food" | "sightseeing" | "entertainment" | "shopping" | "other";
            /** Format: date */
            scheduledDate?: string | null;
            /** @description HH:mm в часовом поясе поездки. */
            startLocalTime?: string | null;
            /** @description HH:mm в часовом поясе поездки. */
            endLocalTime?: string | null;
            /** @description Смещение от UTC в минутах. Для неоднозначного локального времени необходимо выбрать смещение. */
            startOffsetMinutes?: number | null;
            /** @description Смещение от UTC в минутах. Для неоднозначного локального времени необходимо выбрать смещение. */
            endOffsetMinutes?: number | null;
            /** Format: uuid */
            locationId?: string | null;
            /** @description Точная строка в минимальных единицах валюты. Для RUB 125050 означает 1 250,50 ₽. */
            plannedAmountMinor?: string | null;
            description?: string | null;
            url?: string | null;
            /** @enum {string} */
            status?: "planned" | "completed" | "cancelled";
        };
        ActivityPatch: {
            title?: string;
            /** @enum {string} */
            category?: "transport" | "accommodation" | "food" | "sightseeing" | "entertainment" | "shopping" | "other";
            /** Format: date */
            scheduledDate?: string | null;
            /** @description HH:mm в часовом поясе поездки. */
            startLocalTime?: string | null;
            /** @description HH:mm в часовом поясе поездки. */
            endLocalTime?: string | null;
            /** @description Смещение от UTC в минутах. Для неоднозначного локального времени необходимо выбрать смещение. */
            startOffsetMinutes?: number | null;
            /** @description Смещение от UTC в минутах. Для неоднозначного локального времени необходимо выбрать смещение. */
            endOffsetMinutes?: number | null;
            /** Format: uuid */
            locationId?: string | null;
            /** @description Точная строка в минимальных единицах валюты. Для RUB 125050 означает 1 250,50 ₽. */
            plannedAmountMinor?: string | null;
            description?: string | null;
            url?: string | null;
            /** @enum {string} */
            status?: "planned" | "completed" | "cancelled";
        };
        Schedule: {
            /** Format: uuid */
            tripId: string;
            scheduleVersion: number;
            days: {
                /** Format: date */
                date: string;
                activityCount: number;
            }[];
            unscheduledCount: number;
        };
        Location: {
            /** Format: uuid */
            id: string;
            version: number;
            /** Format: date-time */
            createdAt: string;
            /** Format: date-time */
            updatedAt: string;
            /** Format: uuid */
            tripId: string;
            name: string;
            latitude: number;
            longitude: number;
            address: string | null;
            description: string | null;
            linkedActivityCount: number;
            referencesVersion: number;
            permissions: {
                canEdit: boolean;
                canDelete: boolean;
            };
        };
        LocationCreate: {
            name: string;
            latitude: number;
            longitude: number;
            address?: string | null;
            description?: string | null;
        };
        LocationPatch: {
            name?: string;
            latitude?: number;
            longitude?: number;
            address?: string | null;
            description?: string | null;
        };
        BudgetCategory: {
            /** Format: uuid */
            id: string;
            version: number;
            /** Format: date-time */
            createdAt: string;
            /** Format: date-time */
            updatedAt: string;
            /** Format: uuid */
            tripId: string;
            name: string;
            /** @description Точная строка в минимальных единицах валюты. Для RUB 125050 означает 1 250,50 ₽. */
            actualMinor: string;
        };
        Budget: {
            /** Format: uuid */
            tripId: string;
            version: number;
            currencyCode: string;
            /** @description Точная строка в минимальных единицах валюты. Для RUB 125050 означает 1 250,50 ₽. */
            totalLimitMinor: string | null;
            /** @description Точная строка в минимальных единицах валюты. Для RUB 125050 означает 1 250,50 ₽. */
            actualMinor: string;
            /** @description Точная строка в минимальных единицах валюты. Для RUB 125050 означает 1 250,50 ₽. */
            remainingMinor: string | null;
            /** @description Точная строка в минимальных единицах валюты. Для RUB 125050 означает 1 250,50 ₽. */
            overrunMinor: string;
            usagePercent: number | null;
            categories: components["schemas"]["BudgetCategory"][];
        };
        BudgetPut: {
            /** @description Точная строка в минимальных единицах валюты. Для RUB 125050 означает 1 250,50 ₽. */
            totalLimitMinor: string | null;
        };
        Expense: {
            /** Format: uuid */
            id: string;
            version: number;
            /** Format: date-time */
            createdAt: string;
            /** Format: date-time */
            updatedAt: string;
            /** Format: uuid */
            tripId: string;
            /** @description Точная строка в минимальных единицах валюты. Для RUB 125050 означает 1 250,50 ₽. */
            amountMinor: string;
            currencyCode: string;
            /** Format: date */
            spentOn: string;
            /** Format: uuid */
            categoryId: string;
            /** Format: uuid */
            payerMemberId: string;
            description: string;
            /** Format: uuid */
            createdByMemberId: string;
            permissions: {
                canEdit: boolean;
                canDelete: boolean;
            };
        };
        ExpenseCreate: {
            /** @description Точная строка в минимальных единицах валюты. Для RUB 125050 означает 1 250,50 ₽. */
            amountMinor: string;
            currencyCode: string;
            /** Format: date */
            spentOn: string;
            /** Format: uuid */
            categoryId: string;
            /** Format: uuid */
            payerMemberId: string;
            description: string;
        };
        ExpensePatch: {
            /** @description Точная строка в минимальных единицах валюты. Для RUB 125050 означает 1 250,50 ₽. */
            amountMinor?: string;
            currencyCode?: string;
            /** Format: date */
            spentOn?: string;
            /** Format: uuid */
            categoryId?: string;
            /** Format: uuid */
            payerMemberId?: string;
            description?: string;
        };
        Notification: {
            /** Format: uuid */
            id: string;
            /** @enum {string} */
            type: "invitation" | "itinerary_changed" | "activity_reminder";
            /** Format: uuid */
            tripId: string | null;
            title: string;
            message: string;
            /** @enum {string|null} */
            resourceType: "invitation" | "activity" | null;
            /** Format: uuid */
            resourceId: string | null;
            resourceAvailable: boolean;
            /** Format: date-time */
            createdAt: string;
            /** Format: date-time */
            readAt: string | null;
        };
        NotificationPatch: {
            /** @enum {boolean} */
            read: true;
        };
        UnreadCount: {
            count: number;
        };
        Health: {
            /** @enum {string} */
            status: "ok" | "degraded";
            /** @enum {string} */
            backgroundJobs: "available" | "unavailable";
        };
        CsrfResponse: {
            data: components["schemas"]["Csrf"];
            warnings: components["schemas"]["Warning"][];
        };
        SessionResponse: {
            data: components["schemas"]["Session"];
            warnings: components["schemas"]["Warning"][];
        };
        UserResponse: {
            data: components["schemas"]["User"];
            warnings: components["schemas"]["Warning"][];
        };
        ReferenceDataResponse: {
            data: components["schemas"]["ReferenceData"];
            warnings: components["schemas"]["Warning"][];
        };
        TripPage: {
            items: components["schemas"]["Trip"][];
            nextCursor: string | null;
        };
        TripResponse: {
            data: components["schemas"]["Trip"];
            warnings: components["schemas"]["Warning"][];
        };
        MemberPage: {
            items: components["schemas"]["Member"][];
            nextCursor: string | null;
        };
        MemberResponse: {
            data: components["schemas"]["Member"];
            warnings: components["schemas"]["Warning"][];
        };
        InvitationPage: {
            items: components["schemas"]["Invitation"][];
            nextCursor: string | null;
        };
        InvitationResponse: {
            data: components["schemas"]["Invitation"];
            warnings: components["schemas"]["Warning"][];
        };
        ScheduleResponse: {
            data: components["schemas"]["Schedule"];
            warnings: components["schemas"]["Warning"][];
        };
        ActivityPage: {
            items: components["schemas"]["Activity"][];
            nextCursor: string | null;
        };
        ActivityResponse: {
            data: components["schemas"]["Activity"];
            warnings: components["schemas"]["Warning"][];
        };
        LocationPage: {
            items: components["schemas"]["Location"][];
            nextCursor: string | null;
        };
        LocationResponse: {
            data: components["schemas"]["Location"];
            warnings: components["schemas"]["Warning"][];
        };
        BudgetResponse: {
            data: components["schemas"]["Budget"];
            warnings: components["schemas"]["Warning"][];
        };
        BudgetCategoryPage: {
            items: components["schemas"]["BudgetCategory"][];
            nextCursor: string | null;
        };
        ExpensePage: {
            items: components["schemas"]["Expense"][];
            nextCursor: string | null;
        };
        ExpenseResponse: {
            data: components["schemas"]["Expense"];
            warnings: components["schemas"]["Warning"][];
        };
        NotificationPage: {
            items: components["schemas"]["Notification"][];
            nextCursor: string | null;
        };
        UnreadCountResponse: {
            data: components["schemas"]["UnreadCount"];
            warnings: components["schemas"]["Warning"][];
        };
        NotificationResponse: {
            data: components["schemas"]["Notification"];
            warnings: components["schemas"]["Warning"][];
        };
        HealthResponse: {
            data: components["schemas"]["Health"];
            warnings: components["schemas"]["Warning"][];
        };
    };
    responses: never;
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
    getAuthCsrf: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Успешно */
            200: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CsrfResponse"];
                };
            };
            /** @description Ошибка */
            default: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    /** @description При 429 — пауза в секундах. */
                    "Retry-After"?: number;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    postAuthRegister: {
        parameters: {
            query?: never;
            header: {
                /** @description Токен из data.csrfToken, полученный для текущей cookie. */
                "X-CSRF-Token": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RegisterRequest"];
            };
        };
        responses: {
            /** @description Успешно */
            201: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SessionResponse"];
                };
            };
            /** @description Ошибка */
            default: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    /** @description При 429 — пауза в секундах. */
                    "Retry-After"?: number;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    postAuthLogin: {
        parameters: {
            query?: never;
            header: {
                /** @description Токен из data.csrfToken, полученный для текущей cookie. */
                "X-CSRF-Token": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["LoginRequest"];
            };
        };
        responses: {
            /** @description Успешно */
            200: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SessionResponse"];
                };
            };
            /** @description Ошибка */
            default: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    /** @description При 429 — пауза в секундах. */
                    "Retry-After"?: number;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    postAuthLogout: {
        parameters: {
            query?: never;
            header: {
                /** @description Токен из data.csrfToken, полученный для текущей cookie. */
                "X-CSRF-Token": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Успешно */
            204: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Ошибка */
            default: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    /** @description При 429 — пауза в секундах. */
                    "Retry-After"?: number;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    getMe: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Успешно */
            200: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UserResponse"];
                };
            };
            /** @description Ошибка */
            default: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    /** @description При 429 — пауза в секундах. */
                    "Retry-After"?: number;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    patchMe: {
        parameters: {
            query?: never;
            header: {
                /** @description Токен из data.csrfToken, полученный для текущей cookie. */
                "X-CSRF-Token": string;
                /** @description Версия изменяемого объекта до записи. При конфликте сервер вернёт 409. */
                "X-Expected-Version": number;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UserPatch"];
            };
        };
        responses: {
            /** @description Успешно */
            200: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UserResponse"];
                };
            };
            /** @description Ошибка */
            default: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    /** @description При 429 — пауза в секундах. */
                    "Retry-After"?: number;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    getReferenceData: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Успешно */
            200: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ReferenceDataResponse"];
                };
            };
            /** @description Ошибка */
            default: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    /** @description При 429 — пауза в секундах. */
                    "Retry-After"?: number;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    getTrips: {
        parameters: {
            query?: {
                /** @description nextCursor предыдущей страницы с теми же фильтрами. На первой странице параметр пропускается. */
                cursor?: string;
                limit?: number;
                status?: "draft" | "planning" | "in_progress" | "completed";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Успешно */
            200: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TripPage"];
                };
            };
            /** @description Ошибка */
            default: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    /** @description При 429 — пауза в секундах. */
                    "Retry-After"?: number;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    postTrips: {
        parameters: {
            query?: never;
            header: {
                /** @description Токен из data.csrfToken, полученный для текущей cookie. */
                "X-CSRF-Token": string;
                /** @description UUID одного действия. При повторе запроса оставьте тот же ключ и исходное тело. */
                "Idempotency-Key": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["TripCreate"];
            };
        };
        responses: {
            /** @description Успешно */
            201: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TripResponse"];
                };
            };
            /** @description Ошибка */
            default: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    /** @description При 429 — пауза в секундах. */
                    "Retry-After"?: number;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    getTripsTripId: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                tripId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Успешно */
            200: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TripResponse"];
                };
            };
            /** @description Ошибка */
            default: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    /** @description При 429 — пауза в секундах. */
                    "Retry-After"?: number;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    deleteTripsTripId: {
        parameters: {
            query?: never;
            header: {
                /** @description Токен из data.csrfToken, полученный для текущей cookie. */
                "X-CSRF-Token": string;
                /** @description Версия изменяемого объекта до записи. При конфликте сервер вернёт 409. */
                "X-Expected-Version": number;
            };
            path: {
                tripId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Успешно */
            204: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Ошибка */
            default: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    /** @description При 429 — пауза в секундах. */
                    "Retry-After"?: number;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    patchTripsTripId: {
        parameters: {
            query?: never;
            header: {
                /** @description Токен из data.csrfToken, полученный для текущей cookie. */
                "X-CSRF-Token": string;
                /** @description Версия изменяемого объекта до записи. При конфликте сервер вернёт 409. */
                "X-Expected-Version": number;
            };
            path: {
                tripId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["TripPatch"];
            };
        };
        responses: {
            /** @description Успешно */
            200: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TripResponse"];
                };
            };
            /** @description Ошибка */
            default: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    /** @description При 429 — пауза в секундах. */
                    "Retry-After"?: number;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    getTripsTripIdMembers: {
        parameters: {
            query?: {
                /** @description nextCursor предыдущей страницы с теми же фильтрами. На первой странице параметр пропускается. */
                cursor?: string;
                limit?: number;
                state?: "active" | "removed";
                role?: "organizer" | "participant";
            };
            header?: never;
            path: {
                tripId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Успешно */
            200: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MemberPage"];
                };
            };
            /** @description Ошибка */
            default: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    /** @description При 429 — пауза в секундах. */
                    "Retry-After"?: number;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    deleteTripsTripIdMembersMemberId: {
        parameters: {
            query?: never;
            header: {
                /** @description Токен из data.csrfToken, полученный для текущей cookie. */
                "X-CSRF-Token": string;
                /** @description Версия изменяемого объекта до записи. При конфликте сервер вернёт 409. */
                "X-Expected-Version": number;
            };
            path: {
                tripId: string;
                memberId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Успешно */
            204: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Ошибка */
            default: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    /** @description При 429 — пауза в секундах. */
                    "Retry-After"?: number;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    getTripsTripIdInvitations: {
        parameters: {
            query?: {
                /** @description nextCursor предыдущей страницы с теми же фильтрами. На первой странице параметр пропускается. */
                cursor?: string;
                limit?: number;
            };
            header?: never;
            path: {
                tripId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Успешно */
            200: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["InvitationPage"];
                };
            };
            /** @description Ошибка */
            default: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    /** @description При 429 — пауза в секундах. */
                    "Retry-After"?: number;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    postTripsTripIdInvitations: {
        parameters: {
            query?: never;
            header: {
                /** @description Токен из data.csrfToken, полученный для текущей cookie. */
                "X-CSRF-Token": string;
            };
            path: {
                tripId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["InvitationCreate"];
            };
        };
        responses: {
            /** @description Успешно */
            201: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["InvitationResponse"];
                };
            };
            /** @description Ошибка */
            default: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    /** @description При 429 — пауза в секундах. */
                    "Retry-After"?: number;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    deleteTripsTripIdInvitationsInvitationId: {
        parameters: {
            query?: never;
            header: {
                /** @description Токен из data.csrfToken, полученный для текущей cookie. */
                "X-CSRF-Token": string;
                /** @description Версия изменяемого объекта до записи. При конфликте сервер вернёт 409. */
                "X-Expected-Version": number;
            };
            path: {
                tripId: string;
                invitationId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Успешно */
            204: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Ошибка */
            default: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    /** @description При 429 — пауза в секундах. */
                    "Retry-After"?: number;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    getInvitations: {
        parameters: {
            query?: {
                /** @description nextCursor предыдущей страницы с теми же фильтрами. На первой странице параметр пропускается. */
                cursor?: string;
                limit?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Успешно */
            200: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["InvitationPage"];
                };
            };
            /** @description Ошибка */
            default: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    /** @description При 429 — пауза в секундах. */
                    "Retry-After"?: number;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    postInvitationsInvitationIdAccept: {
        parameters: {
            query?: never;
            header: {
                /** @description Токен из data.csrfToken, полученный для текущей cookie. */
                "X-CSRF-Token": string;
            };
            path: {
                invitationId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Успешно */
            200: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MemberResponse"];
                };
            };
            /** @description Ошибка */
            default: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    /** @description При 429 — пауза в секундах. */
                    "Retry-After"?: number;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    getTripsTripIdSchedule: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                tripId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Успешно */
            200: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ScheduleResponse"];
                };
            };
            /** @description Ошибка */
            default: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    /** @description При 429 — пауза в секундах. */
                    "Retry-After"?: number;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    getTripsTripIdActivities: {
        parameters: {
            query?: {
                /** @description nextCursor предыдущей страницы с теми же фильтрами. На первой странице параметр пропускается. */
                cursor?: string;
                limit?: number;
                date?: string;
                /** @description true несовместимо с date. */
                unscheduled?: boolean;
                locationId?: string;
            };
            header?: never;
            path: {
                tripId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Успешно */
            200: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ActivityPage"];
                };
            };
            /** @description Ошибка */
            default: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    /** @description При 429 — пауза в секундах. */
                    "Retry-After"?: number;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    postTripsTripIdActivities: {
        parameters: {
            query?: never;
            header: {
                /** @description Токен из data.csrfToken, полученный для текущей cookie. */
                "X-CSRF-Token": string;
                /** @description UUID одного действия. При повторе запроса оставьте тот же ключ и исходное тело. */
                "Idempotency-Key": string;
            };
            path: {
                tripId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ActivityCreate"];
            };
        };
        responses: {
            /** @description Успешно */
            201: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ActivityResponse"];
                };
            };
            /** @description Ошибка */
            default: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    /** @description При 429 — пауза в секундах. */
                    "Retry-After"?: number;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    getTripsTripIdActivitiesActivityId: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                tripId: string;
                activityId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Успешно */
            200: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ActivityResponse"];
                };
            };
            /** @description Ошибка */
            default: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    /** @description При 429 — пауза в секундах. */
                    "Retry-After"?: number;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    deleteTripsTripIdActivitiesActivityId: {
        parameters: {
            query?: never;
            header: {
                /** @description Токен из data.csrfToken, полученный для текущей cookie. */
                "X-CSRF-Token": string;
                /** @description Версия изменяемого объекта до записи. При конфликте сервер вернёт 409. */
                "X-Expected-Version": number;
            };
            path: {
                tripId: string;
                activityId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Успешно */
            204: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Ошибка */
            default: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    /** @description При 429 — пауза в секундах. */
                    "Retry-After"?: number;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    patchTripsTripIdActivitiesActivityId: {
        parameters: {
            query?: never;
            header: {
                /** @description Токен из data.csrfToken, полученный для текущей cookie. */
                "X-CSRF-Token": string;
                /** @description Версия изменяемого объекта до записи. При конфликте сервер вернёт 409. */
                "X-Expected-Version": number;
            };
            path: {
                tripId: string;
                activityId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ActivityPatch"];
            };
        };
        responses: {
            /** @description Успешно */
            200: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ActivityResponse"];
                };
            };
            /** @description Ошибка */
            default: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    /** @description При 429 — пауза в секундах. */
                    "Retry-After"?: number;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    getTripsTripIdLocations: {
        parameters: {
            query?: {
                /** @description nextCursor предыдущей страницы с теми же фильтрами. На первой странице параметр пропускается. */
                cursor?: string;
                limit?: number;
                day?: string;
                activityCategory?: "transport" | "accommodation" | "food" | "sightseeing" | "entertainment" | "shopping" | "other";
            };
            header?: never;
            path: {
                tripId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Успешно */
            200: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LocationPage"];
                };
            };
            /** @description Ошибка */
            default: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    /** @description При 429 — пауза в секундах. */
                    "Retry-After"?: number;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    postTripsTripIdLocations: {
        parameters: {
            query?: never;
            header: {
                /** @description Токен из data.csrfToken, полученный для текущей cookie. */
                "X-CSRF-Token": string;
                /** @description UUID одного действия. При повторе запроса оставьте тот же ключ и исходное тело. */
                "Idempotency-Key": string;
            };
            path: {
                tripId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["LocationCreate"];
            };
        };
        responses: {
            /** @description Успешно */
            201: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LocationResponse"];
                };
            };
            /** @description Ошибка */
            default: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    /** @description При 429 — пауза в секундах. */
                    "Retry-After"?: number;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    getTripsTripIdLocationsLocationId: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                tripId: string;
                locationId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Успешно */
            200: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LocationResponse"];
                };
            };
            /** @description Ошибка */
            default: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    /** @description При 429 — пауза в секундах. */
                    "Retry-After"?: number;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    deleteTripsTripIdLocationsLocationId: {
        parameters: {
            query: {
                /** @description true только после подтверждения отвязки мероприятий. */
                detachActivities?: boolean;
                /** @description Текущее значение Location.referencesVersion. */
                expectedReferencesVersion: number;
            };
            header: {
                /** @description Токен из data.csrfToken, полученный для текущей cookie. */
                "X-CSRF-Token": string;
                /** @description Версия изменяемого объекта до записи. При конфликте сервер вернёт 409. */
                "X-Expected-Version": number;
            };
            path: {
                tripId: string;
                locationId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Успешно */
            204: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Ошибка */
            default: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    /** @description При 429 — пауза в секундах. */
                    "Retry-After"?: number;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    patchTripsTripIdLocationsLocationId: {
        parameters: {
            query?: never;
            header: {
                /** @description Токен из data.csrfToken, полученный для текущей cookie. */
                "X-CSRF-Token": string;
                /** @description Версия изменяемого объекта до записи. При конфликте сервер вернёт 409. */
                "X-Expected-Version": number;
            };
            path: {
                tripId: string;
                locationId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["LocationPatch"];
            };
        };
        responses: {
            /** @description Успешно */
            200: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LocationResponse"];
                };
            };
            /** @description Ошибка */
            default: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    /** @description При 429 — пауза в секундах. */
                    "Retry-After"?: number;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    getTripsTripIdBudget: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                tripId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Успешно */
            200: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BudgetResponse"];
                };
            };
            /** @description Ошибка */
            default: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    /** @description При 429 — пауза в секундах. */
                    "Retry-After"?: number;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    putTripsTripIdBudget: {
        parameters: {
            query?: never;
            header: {
                /** @description Токен из data.csrfToken, полученный для текущей cookie. */
                "X-CSRF-Token": string;
                /** @description Версия изменяемого объекта до записи. При конфликте сервер вернёт 409. */
                "X-Expected-Version": number;
            };
            path: {
                tripId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["BudgetPut"];
            };
        };
        responses: {
            /** @description Успешно */
            200: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BudgetResponse"];
                };
            };
            /** @description Ошибка */
            default: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    /** @description При 429 — пауза в секундах. */
                    "Retry-After"?: number;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    getTripsTripIdBudgetCategories: {
        parameters: {
            query?: {
                /** @description nextCursor предыдущей страницы с теми же фильтрами. На первой странице параметр пропускается. */
                cursor?: string;
                limit?: number;
            };
            header?: never;
            path: {
                tripId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Успешно */
            200: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BudgetCategoryPage"];
                };
            };
            /** @description Ошибка */
            default: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    /** @description При 429 — пауза в секундах. */
                    "Retry-After"?: number;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    getTripsTripIdExpenses: {
        parameters: {
            query?: {
                /** @description nextCursor предыдущей страницы с теми же фильтрами. На первой странице параметр пропускается. */
                cursor?: string;
                limit?: number;
                dateFrom?: string;
                dateTo?: string;
                categoryId?: string;
                payerMemberId?: string;
            };
            header?: never;
            path: {
                tripId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Успешно */
            200: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ExpensePage"];
                };
            };
            /** @description Ошибка */
            default: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    /** @description При 429 — пауза в секундах. */
                    "Retry-After"?: number;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    postTripsTripIdExpenses: {
        parameters: {
            query?: never;
            header: {
                /** @description Токен из data.csrfToken, полученный для текущей cookie. */
                "X-CSRF-Token": string;
                /** @description UUID одного действия. При повторе запроса оставьте тот же ключ и исходное тело. */
                "Idempotency-Key": string;
            };
            path: {
                tripId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ExpenseCreate"];
            };
        };
        responses: {
            /** @description Успешно */
            201: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ExpenseResponse"];
                };
            };
            /** @description Ошибка */
            default: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    /** @description При 429 — пауза в секундах. */
                    "Retry-After"?: number;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    getTripsTripIdExpensesExpenseId: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                tripId: string;
                expenseId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Успешно */
            200: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ExpenseResponse"];
                };
            };
            /** @description Ошибка */
            default: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    /** @description При 429 — пауза в секундах. */
                    "Retry-After"?: number;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    deleteTripsTripIdExpensesExpenseId: {
        parameters: {
            query?: never;
            header: {
                /** @description Токен из data.csrfToken, полученный для текущей cookie. */
                "X-CSRF-Token": string;
                /** @description Версия изменяемого объекта до записи. При конфликте сервер вернёт 409. */
                "X-Expected-Version": number;
                /** @description UUID одного действия. При повторе запроса оставьте тот же ключ и исходное тело. */
                "Idempotency-Key": string;
            };
            path: {
                tripId: string;
                expenseId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Успешно */
            204: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Ошибка */
            default: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    /** @description При 429 — пауза в секундах. */
                    "Retry-After"?: number;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    patchTripsTripIdExpensesExpenseId: {
        parameters: {
            query?: never;
            header: {
                /** @description Токен из data.csrfToken, полученный для текущей cookie. */
                "X-CSRF-Token": string;
                /** @description Версия изменяемого объекта до записи. При конфликте сервер вернёт 409. */
                "X-Expected-Version": number;
                /** @description UUID одного действия. При повторе запроса оставьте тот же ключ и исходное тело. */
                "Idempotency-Key": string;
            };
            path: {
                tripId: string;
                expenseId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ExpensePatch"];
            };
        };
        responses: {
            /** @description Успешно */
            200: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ExpenseResponse"];
                };
            };
            /** @description Ошибка */
            default: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    /** @description При 429 — пауза в секундах. */
                    "Retry-After"?: number;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    getNotifications: {
        parameters: {
            query?: {
                /** @description nextCursor предыдущей страницы с теми же фильтрами. На первой странице параметр пропускается. */
                cursor?: string;
                limit?: number;
                unreadOnly?: boolean;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Успешно */
            200: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NotificationPage"];
                };
            };
            /** @description Ошибка */
            default: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    /** @description При 429 — пауза в секундах. */
                    "Retry-After"?: number;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    getNotificationsUnreadCount: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Успешно */
            200: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UnreadCountResponse"];
                };
            };
            /** @description Ошибка */
            default: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    /** @description При 429 — пауза в секундах. */
                    "Retry-After"?: number;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    patchNotificationsNotificationId: {
        parameters: {
            query?: never;
            header: {
                /** @description Токен из data.csrfToken, полученный для текущей cookie. */
                "X-CSRF-Token": string;
            };
            path: {
                notificationId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["NotificationPatch"];
            };
        };
        responses: {
            /** @description Успешно */
            200: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NotificationResponse"];
                };
            };
            /** @description Ошибка */
            default: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    /** @description При 429 — пауза в секундах. */
                    "Retry-After"?: number;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    getHealthLive: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Успешно */
            200: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HealthResponse"];
                };
            };
            /** @description Ошибка */
            default: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    /** @description При 429 — пауза в секундах. */
                    "Retry-After"?: number;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    getHealthReady: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Успешно */
            200: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HealthResponse"];
                };
            };
            /** @description Ошибка */
            default: {
                headers: {
                    /** @description Идентификатор запроса для диагностики. */
                    "X-Request-Id"?: string;
                    /** @description При 429 — пауза в секундах. */
                    "Retry-After"?: number;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
}
