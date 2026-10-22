const test = require("node:test");
const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");
const { build } = require("../dist/main");
const { Db, connection } = require("../dist/infrastructure/db");
const { Queue } = require("bullmq");
const { spawn } = require("node:child_process");
test("session, concurrent trip creation, isolation and logout", async (t) => {
  const app = await build();
  await app.listen(0, "127.0.0.1");
  t.after(() => app.close());
  const url = (await app.getUrl()) + "/api/v1";
  let cookie = "",
    csrf = "";
  async function call(
    path,
    status,
    body,
    headers = {},
    method = body ? "POST" : "GET",
  ) {
    const r = await fetch(url + path, {
      method,
      headers: {
        cookie,
        origin: process.env.APP_ORIGIN,
        "content-type": "application/json",
        "x-csrf-token": csrf,
        ...headers,
      },
      body: JSON.stringify(body),
    });
    const value = await r.text();
    assert.equal(r.status, status, value);
    assert.ok(r.headers.get("x-request-id"));
    if (status === 204) return;
    const json = JSON.parse(value);
    if (json.data?.csrfToken) {
      csrf = json.data.csrfToken;
      cookie = r.headers.getSetCookie().at(-1).split(";")[0];
    }
    return json;
  }
  await call("/health/live", 200);
  await call("/health/ready", 200);
  await call("/me", 401);
  await call("/trips", 401);
  await call("/auth/register", 403, {});
  await call("/auth/csrf", 200);
  const denied = await call(
    "/auth/register",
    403,
    {},
    { origin: "https://other.example" },
  );
  assert.equal(denied.error.code, "CSRF_INVALID");
  const invalid = await call("/auth/register", 422, { unknown: true });
  assert.equal(invalid.error.code, "VALIDATION_ERROR");
  assert.ok(invalid.error.details.fields.length);
  const login = {
    email: randomUUID() + "@example.com",
    password: randomUUID(),
  };
  const first = await call("/auth/register", 201, { ...login, name: "Анна" });
  assert.equal(first.data.user.passwordHash, undefined);
  await call(
    "/me",
    200,
    { name: "Анна А." },
    { "X-Expected-Version": "1" },
    "PATCH",
  );
  await call(
    "/me",
    409,
    { name: "Старое" },
    { "X-Expected-Version": "1" },
    "PATCH",
  );
  const data = {
    title: "Казань",
    destination: "Казань",
    startDate: "2027-05-01",
    endDate: "2027-05-03",
    currencyCode: "RUB",
    timezone: "Europe/Moscow",
  };
  const key = { "Idempotency-Key": randomUUID() };
  const [a, b] = await Promise.all([
    call("/trips", 201, data, key),
    call("/trips", 201, data, key),
  ]);
  assert.deepEqual(a, b);
  await call("/trips", 409, { ...data, title: "Другой" }, key);
  assert.equal((await call("/trips", 200)).items.length, 1);
  const path = "/trips/" + a.data.id;
  await call(path, 200);
  assert.equal(
    await app.get(Db).category.count({ where: { tripId: a.data.id } }),
    5,
  );
  await call("/auth/logout", 204, {});
  await call("/me", 401);
  cookie = "";
  await call("/auth/csrf", 200);
  await call("/auth/login", 200, login);
  await call(path, 200);
  cookie = "";
  await call("/auth/csrf", 200);
  await call("/auth/register", 201, {
    ...login,
    email: randomUUID() + "@example.com",
    name: "Иван",
  });
  await call(path, 404);
});
test(
  "dispatcher schedules maintenance and worker processes it",
  { timeout: 20000 },
  async (t) => {
    const q = new Queue("maintenance", { connection });
    const db = new Db();
    const hash = randomUUID();
    await db.attempt.create({
      data: { subject: hash, createdAt: new Date(0) },
    });
    const children = ["worker", "dispatcher"].map((n) =>
      spawn(process.execPath, ["dist/" + n + ".js"], { stdio: "inherit" }),
    );
    t.after(async () => {
      for (const child of children) child.kill();
      await q.close();
      await db.$disconnect();
    });
    for (let i = 0; i < 60; i++) {
      if (await q.getJobScheduler("expire-sessions")) {
        if (i % 10 === 0) await q.add("expire-sessions", {});
        if (!(await db.attempt.count({ where: { subject: hash } }))) return;
      }
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
    assert.fail("Job did not run");
  },
);
