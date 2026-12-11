import { spawn } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const port = 3200 + Math.floor(Math.random() * 500);
const dataDir = mkdtempSync(path.join(tmpdir(), "call-calendar-smoke-"));
const dbPath = path.join(dataDir, "smoke.db");

const child = spawn(process.execPath, ["dist/server/index.js"], {
  env: { ...process.env, PORT: String(port), DB_PATH: dbPath },
  stdio: ["ignore", "pipe", "pipe"],
});

let output = "";
child.stdout.on("data", (chunk) => {
  output += chunk.toString();
});
child.stderr.on("data", (chunk) => {
  output += chunk.toString();
});

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function request(pathname) {
  const response = await fetch(`http://127.0.0.1:${port}${pathname}`);
  return { status: response.status, body: await response.json() };
}

try {
  let health = null;

  for (let attempt = 0; attempt < 50; attempt += 1) {
    if (child.exitCode !== null) {
      break;
    }

    try {
      health = await request("/health");
      break;
    } catch {
      await wait(200);
    }
  }

  if (!health) {
    throw new Error(`Приложение не ответило на /health.\n${output}`);
  }

  if (health.status !== 200 || health.body.status !== "ok") {
    throw new Error(`Неожиданный ответ /health: ${JSON.stringify(health)}`);
  }

  const types = await request("/api/meeting-types");
  if (types.status !== 200 || !Array.isArray(types.body)) {
    throw new Error(
      `Неожиданный ответ /api/meeting-types: ${JSON.stringify(types)}`,
    );
  }

  const page = await fetch(`http://127.0.0.1:${port}/`);
  const html = await page.text();
  if (page.status !== 200 || !html.includes('id="root"')) {
    throw new Error("Собранный клиент не отдаётся на /");
  }

  const bookingPage = await fetch(`http://127.0.0.1:${port}/booking`);
  const bookingHtml = await bookingPage.text();
  if (bookingPage.status !== 200 || !bookingHtml.includes('id="root"')) {
    throw new Error("Собранный клиент не отдаётся на /booking");
  }

  console.log(
    "Smoke OK: /health, /api/meeting-types, / и /booking отвечают 200",
  );
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  child.kill();
  await new Promise((resolve) => {
    if (child.exitCode !== null) {
      resolve();
      return;
    }
    child.once("exit", resolve);
    setTimeout(resolve, 2000);
  });
  rmSync(dataDir, { recursive: true, force: true });
}
