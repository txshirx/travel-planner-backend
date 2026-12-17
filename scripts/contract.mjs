import { readFileSync, writeFileSync } from "node:fs";
import openapiTS, { astToString } from "openapi-typescript";
import { format } from "prettier";
const doc = JSON.parse(readFileSync("contracts/openapi.json", "utf8"));
const native = astToString(await openapiTS(doc, { defaultNonNullable: false }));
const aliases = [
  "type AtLeastOne<T> = { [K in keyof T]-?: Required<Pick<T,K>> & Partial<Omit<T,K>> }[keyof T]",
];
const rows = [],
  methods = [],
  names = new Set();
for (const [name, schema] of Object.entries(doc.components.schemas)) {
  const t = 'components["schemas"]["' + name + '"]';
  aliases.push(
    "export type " +
      (name === "Error" ? "ApiError" : name) +
      " = " +
      (schema.minProperties === 1 && !schema.required?.length
        ? "AtLeastOne<" + t + ">"
        : t),
  );
}
const refName = (obj) =>
  obj.content["application/json"].schema.$ref.split("/").pop();
for (const [path, verbs] of Object.entries(doc.paths))
  for (const [verb, op] of Object.entries(verbs)) {
    const name = op["x-type-name"],
      id = op.operationId;
    if (!name || names.has(name))
      throw Error("Missing or duplicate x-type-name: " + id);
    names.add(name);
    const key = name[0].toLowerCase() + name.slice(1);
    const params = 'operations["' + id + '"]["parameters"]';
    const fields = [],
      headers = [],
      queries = [];
    for (const kind of ["path", "query", "header"]) {
      const list = op.parameters.filter((p) => p.in === kind);
      if (!list.length) continue;
      let type = "NonNullable<" + params + '["' + kind + '"]>';
      if (name === "ListActivities" && kind === "query")
        type +=
          " & ({date?:string;unscheduled?:false}|{date?:never;unscheduled:true})";
      fields.push(
        (kind === "header" ? "headers" : kind) +
          (list.some((p) => p.required) ? "" : "?") +
          ":" +
          type,
      );
      for (const p of list) {
        if (kind === "query") queries.push(p.name + (p.required ? "" : "?"));
        if (kind === "header") headers.push(p.name);
      }
    }
    const body = op.requestBody ? refName(op.requestBody) : null;
    if (body) fields.push("body:" + body);
    const [status, response] = Object.entries(op.responses).find(([s]) =>
      s.startsWith("2"),
    );
    const output = status === "204" ? "void" : refName(response);
    const route = verb.toUpperCase() + " " + path;
    const request = name + "Params";
    aliases.push(
      "/** " +
        route +
        " — " +
        op.summary +
        " */\nexport type " +
        request +
        " = " +
        (fields.length ? "{" + fields.join(";") + "}" : "void"),
    );
    aliases.push("export type " + name + "Result = " + output);
    methods.push(
      key +
        ':{method:"' +
        verb.toUpperCase() +
        '";path:"' +
        path +
        '";params:' +
        request +
        ";status:" +
        status +
        ";result:" +
        name +
        "Result;error:ApiError}",
    );
    rows.push(
      "| `" +
        key +
        "` | `" +
        route +
        "` | " +
        (queries.join(", ") || "—") +
        " | " +
        (headers.join(", ") || "—") +
        " | " +
        (body || "—") +
        " | " +
        status +
        " " +
        output +
        " |",
    );
  }
const helpers =
  "export interface ApiMethods{" +
  methods.join(";") +
  '}\nexport type MethodName=keyof ApiMethods;export type ParamsOf<M extends MethodName>=ApiMethods[M]["params"];export type ResultOf<M extends MethodName>=ApiMethods[M]["result"];';
const types = await format(aliases.join("\n") + "\n" + helpers, {
  parser: "typescript",
});
const outputs = {
  "contracts/travel-planner.d.ts":
    "// Generated from openapi.json. Type declarations only.\n" +
    types +
    "\n" +
    native,
  "contracts/methods.md": [
    "# Travel Planner · " + rows.length + " HTTP-операции",
    "",
    "Базовый путь `/api/v1`. Ключи первой колонки используются в `ParamsOf` и `ResultOf`. В query знаком ? отмечены необязательные параметры. Все заголовки из таблицы обязательны. Для тела с JSON нужен также Content-Type application/json. Для защищённых запросов браузер отправляет cookie sid.",
    "",
    "| Ключ | HTTP | Query | Заголовки | JSON запроса | Успех |",
    "|---|---|---|---|---|---|",
    ...rows,
    "",
  ].join("\n"),
};
for (const [path, content] of Object.entries(outputs)) {
  if (process.argv.includes("--check")) {
    if (readFileSync(path, "utf8").replaceAll("\r\n", "\n") !== content)
      throw Error("Outdated " + path + ". Run npm run contract:generate");
  } else writeFileSync(path, content);
}
console.log(
  names.size +
    " operations, " +
    Object.keys(doc.components.schemas).length +
    " schemas",
);
