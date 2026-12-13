import type {
  BookingStatus,
  CreateBookingInput,
  FieldErrors,
} from "../shared/schema";
import type { Db } from "./db";
import {
  bookingWindow,
  isWeekend,
  SCHEDULE_END_MIN,
  SCHEDULE_START_MIN,
  SLOT_STEP_MIN,
} from "./time";

export type Booking = {
  id: number;
  meetingTypeId: number;
  meetingTypeTitle: string;
  date: string;
  startMin: number;
  endMin: number;
  guestName: string;
  guestContact: string;
  comment: string;
  status: BookingStatus;
};

const BOOKING_SELECT = `
  SELECT b.id,
         b.meeting_type_id AS meetingTypeId,
         mt.title AS meetingTypeTitle,
         b.date,
         b.start_min AS startMin,
         b.end_min AS endMin,
         b.guest_name AS guestName,
         b.guest_contact AS guestContact,
         b.comment,
         b.status
  FROM bookings b
  JOIN meeting_types mt ON mt.id = b.meeting_type_id
`;

export function validateBookingSlot(
  input: { date: string; startMin: number },
  durationMin: number,
  now: Date,
): FieldErrors {
  const { today, lastDay, nowMinutes } = bookingWindow(now);
  const fields: FieldErrors = {};

  if (input.date < today || input.date > lastDay) {
    fields.date = "Дата вне окна бронирования";
  } else if (isWeekend(input.date)) {
    fields.date = "В этот день запись недоступна";
  }

  if (
    input.startMin < SCHEDULE_START_MIN ||
    input.startMin > SCHEDULE_END_MIN
  ) {
    fields.startMin = "Время вне расписания";
  } else if ((input.startMin - SCHEDULE_START_MIN) % SLOT_STEP_MIN !== 0) {
    fields.startMin = "Выберите время из сетки";
  } else if (input.startMin + durationMin > SCHEDULE_END_MIN) {
    fields.startMin = "Встреча не помещается до 18:00";
  } else if (input.date === today && input.startMin <= nowMinutes) {
    fields.startMin = "Это время уже прошло";
  }

  return fields;
}

export function getBookingById(db: Db, id: number): Booking | undefined {
  return db.prepare(`${BOOKING_SELECT} WHERE b.id = ?`).get(id) as
    | Booking
    | undefined;
}

export function createBooking(
  db: Db,
  input: CreateBookingInput,
  durationMin: number,
): Booking | null {
  const endMin = input.startMin + durationMin;

  const create = db.transaction(() => {
    const conflict = db
      .prepare(
        `SELECT 1
         FROM bookings
         WHERE status = 'active'
           AND date = ?
           AND start_min < ?
           AND end_min > ?
         LIMIT 1`,
      )
      .get(input.date, endMin, input.startMin);

    if (conflict) {
      return null;
    }

    const result = db
      .prepare(
        `INSERT INTO bookings
           (meeting_type_id, guest_name, guest_contact, comment, date, start_min, end_min, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'active')`,
      )
      .run(
        input.meetingTypeId,
        input.guestName,
        input.guestContact,
        input.comment,
        input.date,
        input.startMin,
        endMin,
      );

    return Number(result.lastInsertRowid);
  });

  const id = create();

  return id === null ? null : (getBookingById(db, id) ?? null);
}

export function listUpcomingBookings(db: Db, now: Date): Booking[] {
  const { today, nowMinutes } = bookingWindow(now);
  const rows = db
    .prepare(
      `${BOOKING_SELECT}
       WHERE b.status = 'active'
       ORDER BY b.date, b.start_min`,
    )
    .all() as Booking[];

  return rows.filter(
    (booking) =>
      booking.date > today ||
      (booking.date === today && booking.endMin > nowMinutes),
  );
}

export function cancelBooking(db: Db, id: number): Booking | null {
  const existing = getBookingById(db, id);

  if (!existing) {
    return null;
  }

  if (existing.status === "active") {
    db.prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ?").run(id);
  }

  return getBookingById(db, id) ?? null;
}
