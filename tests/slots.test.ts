import type { Express } from "express";
import request from "supertest";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../server/app";
import { createDb, type Db } from "../server/db";

const NOW = new Date("2026-12-14T06:00:00.000Z");
const LATER_TODAY = new Date("2026-12-14T09:30:00.000Z");
const WEEKDAYS = [
  "2026-12-14",
  "2026-12-15",
  "2026-12-16",
  "2026-12-17",
  "2026-12-18",
  "2026-12-21",
  "2026-12-22",
  "2026-12-23",
  "2026-12-24",
  "2026-12-25",
];

function insertBooking(
  db: Db,
  values: {
    meetingTypeId?: number;
    date: string;
    startMin: number;
    endMin: number;
    status?: "active" | "cancelled";
  },
) {
  db.prepare(
    `INSERT INTO bookings
       (meeting_type_id, guest_name, guest_contact, comment, date, start_min, end_min, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    values.meetingTypeId ?? 1,
    "Гость",
    "guest@example.com",
    "",
    values.date,
    values.startMin,
    values.endMin,
    values.status ?? "active",
  );
}

async function createType(app: Express, durationMin: number): Promise<number> {
  const response = await request(app)
    .post("/api/meeting-types")
    .send({ title: `Тип ${durationMin}`, durationMin });

  expect(response.status).toBe(201);
  return response.body.id;
}

describe("GET /api/meeting-types/:id/slots", () => {
  let db: Db;
  let app: Express;
  let now: Date;

  beforeEach(() => {
    now = NOW;
    db = createDb(":memory:");
    app = createApp(db, { now: () => now });
  });

  afterEach(() => {
    db.close();
  });

  it("отдаёт 14 дней, только будни и слоты по 30 минут", async () => {
    const response = await request(app).get("/api/meeting-types/1/slots");

    expect(response.status).toBe(200);
    expect(response.body.map((day: { date: string }) => day.date)).toEqual(
      WEEKDAYS,
    );

    const monday = response.body[0];
    expect(monday.slots[0]).toEqual({ startMin: 600, endMin: 630 });
    expect(monday.slots.at(-1)).toEqual({ startMin: 1050, endMin: 1080 });
    expect(monday.slots).toHaveLength(16);
  });

  it("не предлагает слот, который не влезает до 18:00", async () => {
    const typeId = await createType(app, 60);
    const response = await request(app).get(
      `/api/meeting-types/${typeId}/slots`,
    );

    const monday = response.body[0];
    expect(monday.slots.at(-1)).toEqual({ startMin: 1020, endMin: 1080 });
    expect(
      monday.slots.some((slot: { startMin: number }) => slot.startMin === 1050),
    ).toBe(false);
  });

  it("позволяет 15-минутной встрече начаться в 17:30", async () => {
    const typeId = await createType(app, 15);
    const response = await request(app).get(
      `/api/meeting-types/${typeId}/slots`,
    );

    expect(response.body[0].slots.at(-1)).toEqual({
      startMin: 1050,
      endMin: 1065,
    });
  });

  it("исключает прошедшие старты сегодня", async () => {
    now = LATER_TODAY;

    const response = await request(app).get("/api/meeting-types/1/slots");

    expect(response.body[0].slots[0]).toEqual({ startMin: 780, endMin: 810 });
  });

  it("исключает слот, занятый бронью того же типа", async () => {
    insertBooking(db, {
      date: "2026-12-14",
      startMin: 840,
      endMin: 870,
    });

    const response = await request(app).get("/api/meeting-types/1/slots");

    expect(
      response.body[0].slots.some(
        (slot: { startMin: number }) => slot.startMin === 840,
      ),
    ).toBe(false);
  });

  it("исключает пересечения с бронью другого типа", async () => {
    const typeId = await createType(app, 60);
    insertBooking(db, {
      date: "2026-12-14",
      startMin: 840,
      endMin: 870,
    });

    const response = await request(app).get(
      `/api/meeting-types/${typeId}/slots`,
    );
    const starts = response.body[0].slots.map(
      (slot: { startMin: number }) => slot.startMin,
    );

    expect(starts).not.toContain(810);
    expect(starts).not.toContain(840);
    expect(starts).toContain(870);
  });

  it("не учитывает отменённые брони", async () => {
    insertBooking(db, {
      date: "2026-12-14",
      startMin: 840,
      endMin: 870,
      status: "cancelled",
    });

    const response = await request(app).get("/api/meeting-types/1/slots");

    expect(
      response.body[0].slots.some(
        (slot: { startMin: number }) => slot.startMin === 840,
      ),
    ).toBe(true);
  });

  it("возвращает пустой массив, если всё занято", async () => {
    for (const date of WEEKDAYS) {
      insertBooking(db, { date, startMin: 600, endMin: 1080 });
    }

    const response = await request(app).get("/api/meeting-types/1/slots");

    expect(response.status).toBe(200);
    expect(response.body).toEqual([]);
  });

  it("отдаёт 404 для неизвестного типа", async () => {
    const response = await request(app).get("/api/meeting-types/999/slots");

    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe("MEETING_TYPE_NOT_FOUND");
  });

  it("отдаёт 400 для нечислового id", async () => {
    const response = await request(app).get("/api/meeting-types/abc/slots");

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("BAD_REQUEST");
  });
});
