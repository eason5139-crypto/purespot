import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
require("@next/env").loadEnvConfig(process.cwd());
const schema = "purespot_playground_preview_20261205";
const location = path.join(
  process.cwd(),
  "work/playground/preview-config.json",
);
const supplied = process.env.DATABASE_URL;
if (!supplied) throw Error("Existing database connection is required");
const url = new URL(supplied);
url.searchParams.set("schema", schema);
process.env.DATABASE_URL = url.toString();
process.env.PURESPOT_PREVIEW_SCHEMA = schema;
delete process.env.APP_ORIGIN;
const run = (command, args) => {
  const r = spawnSync(command, args, {
    stdio: "inherit",
    env: process.env,
    shell: false,
  });
  if (r.status !== 0) process.exit(r.status ?? 1);
};
if (process.argv[2] === "setup") {
  const { PrismaClient } = require("@prisma/client");
  const client = new PrismaClient({ datasources: { db: { url: supplied } } });
  try {
    await client.$executeRawUnsafe(
      'CREATE SCHEMA IF NOT EXISTS "purespot_playground_preview_20261205"',
    );
  } finally {
    await client.$disconnect();
  }
  fs.mkdirSync(path.dirname(location), { recursive: true });
  fs.writeFileSync(
    location,
    JSON.stringify({ databaseUrl: url.toString(), schema }),
    { mode: 0o600 },
  );
  run(process.execPath, [
    "node_modules/prisma/build/index.js",
    "migrate",
    "deploy",
  ]);
  run(process.execPath, ["node_modules/tsx/dist/cli.mjs", "prisma/seed.ts"]);
  console.log("Isolated preview catalog ready.");
} else if (process.argv[2] === "build")
  run(process.execPath, ["node_modules/next/dist/bin/next", "build"]);
else
  run(process.execPath, [
    "node_modules/next/dist/bin/next",
    process.argv[2] === "start" ? "start" : "dev",
    "--hostname",
    "0.0.0.0",
    "--port",
    process.argv[3] || "3002",
  ]);
