import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { resolve } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

import EmbeddedPostgres from "embedded-postgres";

const mode = process.argv[2];
const testing = mode === "check";
if (process.env.NODE_ENV === "production") {
  throw new Error("Mock servers are local only");
}
const port = testing ? 55433 : 55432;
const web = testing ? 5174 : Number(process.env.WEB_PORT || (mode === "preview" ? 4173 : 5173));
const api = testing ? 18081 : Number(process.env.API_PORT || 18080);
const origin = "http://127.0.0.1:";
// Fail before launching anything if another preview or test server owns a port.
for (const number of [port, api, web]) {
  await new Promise((ok, fail) => {
    const probe = createServer();
    probe.once("error", () =>
      fail(new Error("Local port " + number + " is unavailable. Stop the other server first.")),
    );
    probe.listen(number, "127.0.0.1", () => probe.close(ok));
  });
}
const root = testing ? mkdtempSync(resolve(tmpdir(), "closet-check-")) : resolve(".data/mock");
mkdirSync(root, { recursive: true, mode: 0o700 });
const key = resolve(root, "password");
if (!existsSync(key)) {
  writeFileSync(key, randomBytes(24).toString("hex"), { mode: 0o600, flag: "wx" });
}
const password = readFileSync(key, "utf8");
const databaseDir = resolve(root, "postgres");
const db = new EmbeddedPostgres({
  databaseDir,
  port,
  user: "closet",
  password,
  authMethod: "scram-sha-256",
  persistent: true,
  autoRehydrateSymlinks: true,
  postgresFlags: ["-h", "127.0.0.1"],
  onLog: (message) => {
    if (/FATAL|ERROR/.test(message)) {
      console.error(message);
    }
  },
});
const env = {
  ...process.env,
  WEB_PORT: String(web),
  API_PORT: String(api),
  API_HOST: "127.0.0.1",
  WEB_ORIGIN: origin + web,
  API_PROXY_TARGET: origin + api,
  VITE_API_BASE_URL: "",
  DATABASE_URL: "postgresql://closet:" + password + "@127.0.0.1:" + port + "/postgres",
  LOCAL_STORAGE_DIR: resolve(root, "media"),
  AUTH_PROVIDER: "mock",
  VITE_AUTH_PROVIDER: "mock",
  CLERK_PUBLISHABLE_KEY: "pk_test_replace_me",
  CLERK_SECRET_KEY: "sk_test_replace_me",
  VITE_CLERK_PUBLISHABLE_KEY: "pk_test_replace_me",
  AI_PROVIDER: "mock",
  WEATHER_PROVIDER: "mock",
  TRYON_PROVIDER: "mock",
  CLOSET_LIVE_E2E: "1",
  CLOSET_BUILT_E2E: "1",
  CLOSET_MOCK_BUILD: "1",
  PLAYWRIGHT_CHANNEL:
    process.env.PLAYWRIGHT_CHANNEL ||
    (existsSync("/Applications/Google Chrome.app") ? "chrome" : ""),
};
const active = new Set();
let stopping = false;
function shutdown() {
  stopping = true;
  for (const child of active) {
    try {
      process.kill(-child.pid, "SIGTERM");
    } catch {
      /* Already stopped */
    }
  }
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
function run(...args) {
  if (stopping) {
    throw new Error("Stopping");
  }
  return new Promise((ok, fail) => {
    const child =
      args[0] === "api"
        ? spawn(process.execPath, ["dist/server.js"], {
            cwd: resolve("apps/api"),
            env,
            stdio: "inherit",
            detached: true,
          })
        : spawn("pnpm", args, { env, stdio: "inherit", detached: true });
    active.add(child);
    child.once("error", fail);
    child.once("exit", (code) => {
      active.delete(child);
      if (code === 0 || stopping) {
        ok();
      } else {
        fail(new Error("pnpm " + args.join(" ") + " failed"));
      }
    });
  });
}
async function waitForApi() {
  for (let i = 0; i < 100; i++) {
    if (stopping) {
      return false;
    }
    if (
      await fetch(origin + api + "/health")
        .then((r) => r.ok)
        .catch(() => false)
    ) {
      return true;
    }
    await delay(200);
  }
  throw new Error("Local API failed to start");
}

async function serve() {
  if (!(await waitForApi()) || stopping) {
    return;
  }
  if (testing) {
    await run("test:e2e");
  } else {
    await run(
      "--filter",
      "@closet/web",
      "exec",
      "vite",
      "preview",
      "--outDir",
      "build/mock/client",
      "--port",
      String(web),
    );
  }
}

try {
  if (!existsSync(resolve(databaseDir, "PG_VERSION"))) {
    await db.initialise();
  }
  await db.start();
  await run("--filter", "@closet/shared", "build");
  await run("db:migrate");
  if (mode === "dev") {
    await run("dev");
  } else {
    if (testing) {
      await run("check");
    }
    if (testing && process.env.CLOSET_EXPO_E2E === "1") {
      env.EXPO_PUBLIC_AUTH_PROVIDER = "mock";
      env.EXPO_PUBLIC_API_URL = "";
      await run(
        "--filter",
        "@closet/native",
        "exec",
        "expo",
        "export",
        "--platform",
        "web",
        "--max-workers",
        "2",
        "--output-dir",
        "dist-test",
      );
    }
    await run("build");
    await Promise.race([run("api"), serve()]);
  }
} catch (error) {
  if (!stopping) {
    console.error(error);
    process.exitCode = 1;
  }
} finally {
  const closing = [...active].map((child) => new Promise((done) => child.once("exit", done)));
  shutdown();
  await Promise.all(closing);
  await db.stop();
  if (testing) {
    rmSync(root, { recursive: true, force: true });
  }
}
