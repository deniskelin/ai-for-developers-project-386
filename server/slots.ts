import type { Slot, SlotDay } from "../shared/schema";
import type { Db } from "./db";
import { isPastStart, slotStarts } from "./schedule";
import { addDays, BOOKING_WINDOW_DAYS, bookingWindow, isWeekend } from "./time";

export type { Slot, SlotDay };

type BookingInterval = {
  date: string;
  startMin: number;
  endMin: number;
};

export function getActiveIntervals(
  db: Db,
  from: string,
  to: string,
): BookingInterval[] {
  return db
    .prepare(
      `SELECT date, start_min AS startMin, end_min AS endMin
       FROM bookings
       WHERE status = 'active' AND date BETWEEN ? AND ?`,
    )
    .all(from, to) as BookingInterval[];
}

export function buildSlotDays(params: {
  today: string;
  nowMinutes: number;
  durationMin: number;
  bookings: BookingInterval[];
}): SlotDay[] {
  const { today, nowMinutes, durationMin, bookings } = params;
  const days: SlotDay[] = [];

  for (let offset = 0; offset < BOOKING_WINDOW_DAYS; offset += 1) {
    const date = addDays(today, offset);

    if (isWeekend(date)) {
      continue;
    }

    const slots: Slot[] = [];

    for (const startMin of slotStarts(durationMin)) {
      if (isPastStart(date, startMin, today, nowMinutes)) {
        continue;
      }

      const endMin = startMin + durationMin;
      const overlaps = bookings.some(
        (booking) =>
          booking.date === date &&
          booking.startMin < endMin &&
          booking.endMin > startMin,
      );

      if (!overlaps) {
        slots.push({ startMin, endMin });
      }
    }

    if (slots.length > 0) {
      days.push({ date, slots });
    }
  }

  return days;
}

export function getSlotsForType(
  db: Db,
  durationMin: number,
  now: Date,
): SlotDay[] {
  const { today, lastDay, nowMinutes } = bookingWindow(now);

  return buildSlotDays({
    today,
    nowMinutes,
    durationMin,
    bookings: getActiveIntervals(db, today, lastDay),
  });
}
