import { existsSync } from "node:fs";
import path from "node:path";
import express from "express";
import type { Db } from "./db";

export function createApp(db: Db) {
  const app = express();

  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.get("/api/meeting-types", (_req, res) => {
    const rows = db
      .prepare(
        `SELECT id, title, description, duration_min AS durationMin
         FROM meeting_types
         ORDER BY id`,
      )
      .all();

    res.json(rows);
  });

  app.use("/api", (_req, res) => {
    res.status(404).json({ error: "Not found" });
  });

  const clientDir = path.resolve(import.meta.dirname, "../client");
  const hasClientBuild = existsSync(path.join(clientDir, "assets"));
  if (hasClientBuild) {
    app.use(express.static(clientDir));
    app.get(/.*/, (_req, res) => {
      res.sendFile(path.join(clientDir, "index.html"));
    });
  }

  return app;
}
