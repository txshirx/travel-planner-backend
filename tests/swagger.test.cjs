const { test } = require("node:test");
const assert = require("node:assert/strict");
const { build } = require("../dist/main");
const vm = require("node:vm");
for (const enabled of [true, false]) {
  test("Swagger UI and contract enabled=" + enabled, async (t) => {
    process.env.SWAGGER_ENABLED = String(enabled);
    const app = await build();
    t.after(() => app.close());
    await app.listen(0, "127.0.0.1");
    const url = await app.getUrl();
    const docs = await fetch(url + "/api/docs");
    const raw = await fetch(url + "/api/openapi.json");
    assert.equal(docs.status, enabled ? 200 : 404);
    assert.equal(raw.status, enabled ? 200 : 404);
    if (!enabled) return;
    assert.deepEqual(await raw.json(), require("../contracts/openapi.json"));
    assert.match(await docs.text(), /swagger-ui-bundle/);
    for (const file of [
      "swagger-ui.css",
      "swagger-ui-bundle.js",
      "swagger-ui-standalone-preset.js",
    ]) {
      const asset = await fetch(url + "/api/docs/" + file);
      assert.equal(asset.status, 200);
      await asset.arrayBuffer();
    }
    const script = await (
      await fetch(url + "/api/docs/swagger-ui-init.js")
    ).text();
    const sandbox = {
      window: { location: { origin: url, search: "" } },
      URL,
      fetch,
      SwaggerUIBundle: Object.assign(
        (options) => {
          sandbox.options = options;
          return {};
        },
        { presets: {}, plugins: {} },
      ),
      SwaggerUIStandalonePreset: {},
    };
    vm.runInNewContext(script, sandbox);
    sandbox.window.onload();
    const req = await sandbox.options.requestInterceptor({
      method: "POST",
      url: "/api/v1/trips",
      headers: {},
    });
    assert.ok(req.headers["X-CSRF-Token"]);
    await assert.rejects(
      sandbox.options.requestInterceptor({
        method: "POST",
        url: "https://other.invalid/",
        headers: {},
      }),
    );
  });
}
