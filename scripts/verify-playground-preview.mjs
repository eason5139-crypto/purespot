import fs from "node:fs";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const cfg = JSON.parse(
  fs.readFileSync("work/playground/preview-config.json", "utf8"),
);
assert.equal(
  new URL(cfg.databaseUrl).searchParams.get("schema"),
  "purespot_playground_preview_20261205",
);
const base = "http://localhost:3002";
const account = {
  email: "playground@purespot.example",
  password: "PurespotPreview1205!",
  name: "預覽體驗會員",
};
let cookie = "";
async function call(path, body, expected = 200) {
  const r = await fetch(base + path, {
    method: body ? "POST" : "GET",
    headers: {
      "Content-Type": "application/json",
      Origin: base,
      ...(cookie ? { Cookie: cookie } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const value = await r.json();
  if (r.headers.get("set-cookie"))
    cookie = r.headers
      .getSetCookie()
      .map((x) => x.split(";")[0])
      .join("; ");
  assert.equal(r.status, expected, JSON.stringify(value));
  return value;
}
await call("/api/account/companion", null, 401);
const registered = await fetch(base + "/api/auth", {
  method: "POST",
  headers: { "Content-Type": "application/json", Origin: base },
  body: JSON.stringify({ ...account, action: "register" }),
});
assert.ok([201, 409].includes(registered.status), await registered.text());
await call("/api/auth", {
  action: "login",
  email: account.email,
  password: account.password,
});
const { PrismaClient } = require("@prisma/client"),
  db = new PrismaClient({ datasources: { db: { url: cfg.databaseUrl } } });
try {
  const user = await db.user.findUniqueOrThrow({
    where: { email: account.email },
  });
  await db.pointEntry.upsert({
    where: { sourceKey: "preview-review-wallet:" + user.id },
    create: {
      userId: user.id,
      sourceKey: "preview-review-wallet:" + user.id,
      title: "改版預覽體驗點數",
      points: 2000,
    },
    update: {},
  });
} finally {
  await db.$disconnect();
}
const before = await call("/api/account/companion");
await call(
  "/api/account/companion",
  { action: "equip", itemId: "stretch", requestId: crypto.randomUUID() },
  403,
);
if (before.progress.checkins === 0)
  await call("/api/account/membership", { action: "check_in" }, 201);
const daily = await call("/api/account/companion");
assert.ok(daily.unlocked.includes("scarf"));
const request = {
  action: "purchase",
  itemId: "star",
  requestId: crypto.randomUUID(),
};
const results = await Promise.all([
  call("/api/account/companion", request),
  call("/api/account/companion", request),
]);
assert.equal(results[0].points, results[1].points);
assert.ok(results[0].owned.includes("star"));
if (!before.owned.includes("star"))
  assert.equal(results[0].points, daily.points - 80);
await call("/api/account/companion", { ...request, itemId: "ribbon" }, 409);
const repeated = await call("/api/account/companion", {
  ...request,
  requestId: crypto.randomUUID(),
});
assert.equal(repeated.points, results[0].points);
const reloaded = await call("/api/account/companion");
assert.equal(reloaded.accessory, "star");
for (const game of ["wheel", "capsule", "scratch"]) {
  const state = await call("/api/account/arcade"),
    input = {
      game,
      requestId: crypto.randomUUID(),
      revision: state.revision,
      ...(game === "wheel" ? { wheelKey: "CAT" } : {}),
    };
  const result = await call("/api/account/arcade", input, 201),
    again = await call("/api/account/arcade", input, 201);
  assert.deepEqual(result, again);
  assert.ok(result.result.newBalance >= 0);
}
fs.writeFileSync(
  "work/playground/preview-member.json",
  JSON.stringify(account),
);
console.log(
  "PASS: auth boundary; verified unlock; concurrent purchase charged once; owned item never recharged; request mismatch rejected; persisted outfit; all three real game APIs and retry receipts.",
);
