import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../server/app";
import { createDb } from "../server/db";

describe("конверт ошибок", () => {
  it("отдаёт 404 для неизвестного маршрута API", async () => {
    const db = createDb(":memory:");
    const app = createApp(db);

    try {
      const response = await request(app).get("/api/nope");

      expect(response.status).toBe(404);
      expect(response.body).toEqual({
        error: {
          code: "NOT_FOUND",
          message: "Маршрут не найден",
        },
      });
    } finally {
      db.close();
    }
  });
});
