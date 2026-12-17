import type {
  CreateExpenseParams,
  UpdateTripParams,
  DeleteLocationParams,
  ParamsOf,
  ResultOf,
  ApiError,
  NotificationPatch,
  TripPatch,
  ExpenseCreate,
  Member,
  Trip,
  paths,
  operations,
} from "../contracts/travel-planner";
declare const uid: string;
const headers = { "X-CSRF-Token": uid, "Idempotency-Key": uid };
const body: ExpenseCreate = {
  amountMinor: "125050",
  currencyCode: "RUB",
  categoryId: uid,
  payerMemberId: uid,
  spentOn: "2027-01-21",
  description: "Ужин",
};
const added: CreateExpenseParams = { path: { tripId: uid }, headers, body };
const edit: UpdateTripParams = {
  path: { tripId: uid },
  headers: { ...headers, "X-Expected-Version": 3 },
  body: { status: "planning" },
};
const deleted: ResultOf<"deleteExpense"> = undefined;
const metadata: ParamsOf<"listMembers"> = {
  path: { tripId: uid },
  query: { role: "participant", state: "active" },
};
declare const result: ResultOf<"listTrips">;
const items: Trip[] = result.items;
const cursor: string | null = result.nextCursor;
declare const error: ApiError;
const field: string | undefined = error.error.details.fields?.[0]?.path;
// @ts-expect-error Numeric amounts lose precision
const badAmount: ExpenseCreate = { ...body, amountMinor: 200 };
// @ts-expect-error Expected version is required
const badVersion: UpdateTripParams = { ...edit, headers };
const noKey: CreateExpenseParams = {
  ...added,
  // @ts-expect-error Missing idempotency key
  headers: { "X-CSRF-Token": uid },
};
// @ts-expect-error Empty changes are forbidden
const patch: TripPatch = {};
// @ts-expect-error Unsupported role
const role: Member["role"] = "observer";
// @ts-expect-error One cannot mark a notification as unread
const mark: NotificationPatch = { read: false };
const days: ParamsOf<"listActivities"> = {
  path: { tripId: uid },
  // @ts-expect-error Dates and unscheduled=true are mutually exclusive
  query: { date: "2027-01-01", unscheduled: true },
};
// @ts-expect-error Location references version required even if no activities
const detach: DeleteLocationParams = {
  path: { tripId: uid, locationId: uid },
  headers: edit.headers,
};
// @ts-expect-error Nonexistent endpoint
type UnknownRoute = paths["/bookings"];
type TripOperation = operations["postTrips"];
