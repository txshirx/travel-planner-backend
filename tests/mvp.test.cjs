const { test } = require("node:test");
const assert = require("node:assert/strict");
const { randomUUID: uuid } = require("node:crypto");
const { readFileSync } = require("node:fs");
const { spawn } = require("node:child_process");
const { build } = require("../dist/main");
const { Db } = require("../dist/infrastructure/db");
const { instant } = require("../dist/modules/itinerary/itinerary.service");
test("DST gaps and ambiguous times", () => {
  assert.throws(
    () => instant("Europe/Berlin", "2027-03-28", "02:30"),
    /NONEXISTENT_TIME/,
  );
  assert.throws(
    () => instant("Europe/Berlin", "2027-10-31", "02:30"),
    /AMBIGUOUS_TIME/,
  );
  assert.equal(
    +instant("Europe/Berlin", "2027-10-31", "02:30", 60) -
      instant("Europe/Berlin", "2027-10-31", "02:30", 120),
    3600000,
  );
});
test(
  "MVP: every documented HTTP operation, isolation, retries and reminders",
  { timeout: 60000 },
  async (t) => {
    // The HTTP process deliberately has no Redis. Background processes use real Redis.
    const { connection } = require("../dist/infrastructure/db");
    const original = { ...connection };
    Object.assign(connection, { host: "127.0.0.1", port: 1 });
    const app = await build();
    Object.assign(connection, original);
    await app.listen(0, "127.0.0.1");
    t.after(() => app.close());
    const db = app.get(Db),
      url = (await app.getUrl()) + "/api/v1";
    const spec = readFileSync("contracts/implementation-spec-mvp.md", "utf8");
    const contract = require("../contracts/openapi.json");
    await require("@apidevtools/swagger-parser").validate(
      structuredClone(contract),
    );
    const ajv = new (require("ajv"))({ strict: false });
    require("ajv-formats")(ajv);
    ajv.addSchema(contract, "contract");
    const routes = new Map();
    for (const [path, methods] of Object.entries(contract.paths))
      for (const [method, op] of Object.entries(methods))
        routes.set(
          method.toUpperCase() + " " + path.replace(/\{\w+\}/g, ":id"),
          op,
        );
    const pending = new Set(
      [...spec.matchAll(/^#### (\w+ \/.*)$/gm)].map((m) =>
        m[1].trim().replace(/\{\w+\}/g, ":id"),
      ),
    );
    assert.equal(pending.size, 43);
    const key = () => ({ "Idempotency-Key": uuid() });
    const v = (n) => ({ "X-Expected-Version": String(n) });
    function client() {
      let cookie = "",
        csrf = "";
      return async (method, path, status = 200, body, headers = {}) => {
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
        const text = await r.text();
        assert.equal(
          r.status,
          status,
          method + " " + path + " " + text.slice(0, 400),
        );
        const route =
          method + " " + path.split("?")[0].replace(/[a-f0-9-]{36}/g, ":id");
        const op = routes.get(route);
        assert.ok(op, route);
        if (status < 300) {
          if (op.requestBody) {
            const input = op.requestBody.content["application/json"].schema;
            assert.ok(
              ajv.validate("contract" + input.$ref, body),
              route + " " + ajv.errorsText(),
            );
          }
          pending.delete(route);
          assert.ok(op.responses[status], route);
        }

        if (path === "/auth/logout") cookie = "";
        if (status === 204) {
          assert.equal(text, "");
          return;
        }
        const json = JSON.parse(text);
        const schema = (op.responses[status] ?? op.responses.default).content[
          "application/json"
        ].schema;
        assert.ok(
          ajv.validate("contract" + schema.$ref, json),
          route + " " + ajv.errorsText(),
        );
        if (status >= 400) {
          assert.ok(json.error.code);
          assert.equal(json.requestId, r.headers.get("x-request-id"));
        }
        if (json.data?.csrfToken) {
          csrf = json.data.csrfToken;
          cookie = r.headers.getSetCookie().at(-1).split(";")[0];
        }
        return json;
      };
    }
    const A = client(),
      B = client(),
      C = client();
    const accounts = [];
    for (const user of [A, B, C]) {
      const account = { email: uuid() + "@example.com", password: uuid() };
      accounts.push(account);
      await user("GET", "/auth/csrf");
      await user("POST", "/auth/register", 201, { ...account, name: "Тест" });
    }
    await A("GET", "/health/live");
    assert.equal((await A("GET", "/health/ready")).data.status, "degraded");
    await A("GET", "/me");
    await A("PATCH", "/me", 200, { name: "Анна" }, v(1));
    await A("POST", "/auth/logout", 204);
    await A("GET", "/auth/csrf");
    await A("POST", "/auth/login", 200, accounts[0]);
    assert.ok(
      (await A("GET", "/reference-data")).data.timezones.includes("UTC"),
    );
    const when = new Date(Date.now() + 1800000),
      day = when.toISOString().slice(0, 10);
    const createTrip = {
      title: "Поездка",
      destination: "Казань",
      startDate: day,
      endDate: day,
      timezone: "UTC",
      currencyCode: "RUB",
    };
    const trip = (await A("POST", "/trips", 201, createTrip, key())).data;
    const base = "/trips/" + trip.id;
    await A("GET", "/trips");
    await A("GET", base);
    await A("PATCH", base, 200, { status: "planning" }, v(1));
    await A("PATCH", base, 409, { title: "Новая" }, v(1));
    const invites = base + "/invitations",
      members = base + "/members";
    const invite = (i) => ({
      recipientEmail: accounts[i].email,
      role: "participant",
    });
    const expired = (await A("POST", invites, 201, invite(2))).data;
    await db.invitation.update({
      where: { id: expired.id },
      data: { expiresAt: new Date(0) },
    });
    await C("POST", "/invitations/" + expired.id + "/accept", 409);
    assert.equal((await C("GET", "/invitations")).items.length, 0);
    const first = (await A("POST", invites, 201, invite(1))).data;
    await A("POST", invites, 409, invite(1));
    await A("GET", invites);
    await C("POST", "/invitations/" + first.id + "/accept", 404);
    await A("DELETE", invites + "/" + first.id, 204, undefined, v(1));
    await B("POST", "/invitations/" + first.id + "/accept", 409);
    const second = (await A("POST", invites, 201, invite(1))).data;
    assert.equal((await B("GET", "/invitations")).items[0].id, second.id);
    const accept = "/invitations/" + second.id + "/accept";
    const m = (await B("POST", accept)).data;
    assert.equal((await B("POST", accept)).data.id, m.id);
    await B("PATCH", base, 403, { title: "Запрет" }, v(2));
    await B("GET", invites, 403);
    const page = await B("GET", members + "?limit=1");
    assert.equal(
      (await B("GET", members + "?limit=1&cursor=" + page.nextCursor)).items
        .length,
      1,
    );
    await B(
      "GET",
      members + "?role=participant&cursor=" + page.nextCursor,
      422,
    );
    const places = base + "/locations",
      acts = base + "/activities";
    const location = (
      await A(
        "POST",
        places,
        201,
        { name: "Центр", latitude: 55, longitude: 49 },
        key(),
      )
    ).data;
    const place = places + "/" + location.id;
    await A("PATCH", place, 200, { name: "Кремль" }, v(1));
    await A(
      "POST",
      places,
      422,
      { name: "Точка", latitude: 95, longitude: 0 },
      key(),
    );
    const activity = {
      title: "Экскурсия",
      category: "sightseeing",
      scheduledDate: day,
      startLocalTime: "10:00",
      endLocalTime: "11:00",
      locationId: location.id,
    };
    const a = (await A("POST", acts, 201, activity, key())).data;
    const activityPath = acts + "/" + a.id;
    assert.equal(
      (await A("POST", acts, 201, activity, key())).warnings[0].code,
      "SCHEDULE_OVERLAP",
    );
    await A("POST", acts, 422, { ...activity, endLocalTime: "09:00" }, key());
    assert.equal(
      (await B("GET", base + "/schedule")).data.days[0].activityCount,
      2,
    );
    assert.equal((await B("GET", places + "?day=" + day)).items.length, 1);
    assert.equal(
      (await B("GET", acts + "?locationId=" + location.id)).items.length,
      2,
    );
    await B("GET", activityPath);
    await B("PATCH", activityPath, 200, { description: "Заметки" }, v(1));
    await A("PATCH", activityPath, 409, { title: "Старая версия" }, v(1));
    const loc = (await A("GET", place)).data;
    assert.equal(loc.linkedActivityCount, 2);
    const detach =
      place + "?expectedReferencesVersion=" + loc.referencesVersion;
    await A("DELETE", detach, 409, undefined, v(2));
    await A("DELETE", detach + "&detachActivities=true", 204, undefined, v(2));
    assert.equal((await A("GET", activityPath)).data.locationId, null);
    await A("DELETE", activityPath, 204, undefined, v(3));
    const budget = base + "/budget",
      expenses = base + "/expenses";
    assert.equal((await A("GET", budget)).data.remainingMinor, null);
    await B("PUT", budget, 200, { totalLimitMinor: "0" }, v(1));
    const cats = (await A("GET", budget + "/categories")).items;
    assert.equal(cats.length, 5);
    const data = {
      amountMinor: "125050",
      currencyCode: "RUB",
      categoryId: cats[0].id,
      spentOn: day,
      payerMemberId: m.id,
      description: "Обед",
    };
    const k = key();
    const [one, two] = await Promise.all([
      A("POST", expenses, 201, data, k),
      A("POST", expenses, 201, data, k),
    ]);
    assert.deepEqual(one, two);
    assert.equal(one.warnings[0].code, "BUDGET_EXCEEDED");
    const e = expenses + "/" + one.data.id;
    await A("POST", expenses, 409, { ...data, amountMinor: "99" }, k);
    await A("POST", expenses, 422, { ...data, amountMinor: "0" }, key());
    await A("POST", expenses, 404, { ...data, categoryId: uuid() }, key());
    assert.equal((await B("GET", expenses)).items.length, 1);
    assert.equal((await B("GET", e)).data.permissions.canEdit, false);
    await B("PATCH", e, 403, { description: "Чужой" }, { ...v(1), ...key() });
    const result = await A(
      "PUT",
      budget,
      200,
      { totalLimitMinor: "1000000" },
      v(2),
    );
    assert.equal(result.data.remainingMinor, "874950");
    assert.equal(result.data.usagePercent, 12.51);
    const patchKey = { ...key(), ...v(1) };
    for (let i = 0; i < 2; i++)
      await A("PATCH", e, 200, { amountMinor: "999999999999999999" }, patchKey);
    assert.equal(
      (await A("GET", budget)).data.actualMinor,
      "999999999999999999",
    );
    const delKey = { ...key(), ...v(2) };
    for (let i = 0; i < 2; i++) await A("DELETE", e, 204, undefined, delKey);
    assert.equal((await A("GET", budget)).data.actualMinor, "0");
    const reminder = (
      await A(
        "POST",
        acts,
        201,
        {
          title: "Скоро",
          category: "food",
          scheduledDate: day,
          startLocalTime: when.toISOString().slice(11, 16),
        },
        key(),
      )
    ).data;
    const {
      ReminderProcessor,
    } = require("../dist/modules/maintenance/reminders");
    const processor = new ReminderProcessor(db);
    const planned = (
      await A(
        "POST",
        acts,
        201,
        {
          title: "Перенос",
          category: "food",
          scheduledDate: day,
          startLocalTime: when.toISOString().slice(11, 16),
        },
        key(),
      )
    ).data;
    const task = await db.reminder.findUniqueOrThrow({
      where: { activityId: planned.id },
    });
    const newTime = new Date(
      +when + (when.getUTCMinutes() === 59 ? -60000 : 60000),
    )
      .toISOString()
      .slice(11, 16);
    await A(
      "PATCH",
      acts + "/" + planned.id,
      200,
      { startLocalTime: newTime },
      v(1),
    );
    const moved = await db.reminder.findUniqueOrThrow({
      where: { activityId: planned.id },
    });
    assert.notEqual(moved.id, task.id);
    await processor.process({ data: { id: task.id } });
    await A(
      "PATCH",
      acts + "/" + planned.id,
      200,
      { status: "cancelled" },
      v(2),
    );
    await processor.process({ data: { id: moved.id } });
    assert.equal(
      await db.notification.count({
        where: { resourceId: planned.id, type: "activity_reminder" },
      }),
      0,
    );
    const children = ["dispatcher", "worker"].map((n) =>
      spawn(process.execPath, ["dist/" + n + ".js"], { stdio: "inherit" }),
    );
    t.after(() => children.forEach((child) => child.kill()));
    const where = { resourceId: reminder.id, type: "activity_reminder" };
    for (
      let i = 0;
      i < 100 && (await db.notification.count({ where })) < 2;
      i++
    )
      await new Promise((r) => setTimeout(r, 200));
    assert.equal(await db.notification.count({ where }), 2);
    const delivered = await db.reminder.findUniqueOrThrow({
      where: { activityId: reminder.id },
    });
    await processor.process({ data: { id: delivered.id } });
    assert.equal(await db.notification.count({ where }), 2);
    const notifications = "/notifications";
    const unread = async () =>
      (await B("GET", notifications + "/unread-count")).data.count;
    const n = (await B("GET", notifications + "?unreadOnly=true")).items.find(
      (x) => x.type === "activity_reminder",
    );
    assert.ok(n.resourceAvailable);
    const mark = notifications + "/" + n.id;
    await A("PATCH", mark, 404, { read: true });
    const before = await unread();
    const read = (await B("PATCH", mark, 200, { read: true })).data;
    assert.equal(
      (await B("PATCH", mark, 200, { read: true })).data.readAt,
      read.readAt,
    );
    assert.equal(await unread(), before - 1);
    const participantKey = key();
    await B("POST", expenses, 201, data, participantKey);
    await A("DELETE", members + "/" + m.id, 204, undefined, v(m.version));
    await B("GET", base, 404);
    await B("POST", expenses, 404, data, participantKey);
    assert.equal((await A("GET", budget)).data.actualMinor, data.amountMinor);
    await B("POST", accept, 409);
    assert.equal(
      (await B("GET", notifications)).items.find((x) => x.id === n.id)
        .resourceAvailable,
      false,
    );
    await A("DELETE", base, 204, undefined, v(2));
    await A("GET", base, 404);
    assert.deepEqual([...pending], []);
    await C("POST", "/auth/register", 422, {
      ...accounts[2],
      name: "Тест",
      password: "x",
    });
    for (let i = 0; i < 10; i++)
      await C("POST", "/auth/login", 401, {
        ...accounts[2],
        password: i === 0 ? "x" : uuid(),
      });
    await C("POST", "/auth/login", 429, accounts[2]);
    await db.attempt.deleteMany({
      where: {
        subject: {
          in: [
            require("../dist/common/http").digest("email:" + accounts[2].email),
            require("../dist/common/http").digest("ip:127.0.0.1"),
          ],
        },
      },
    });
  },
);
