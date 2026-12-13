import type { Db } from "./db";
import {
  addDays,
  BOOKING_WINDOW_DAYS,
  bookingWindow,
  isWeekend,
  SCHEDULE_END_MIN,
  SCHEDULE_START_MIN,
  SLOT_STEP_MIN,
} from "./time";

export type Slot = {
  startMin: number;
  endMin: number;
};

export type SlotDay = {
  date: string;
  slots: Slot[];
};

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

    for (
      let startMin = SCHEDULE_START_MIN;
      startMin + durationMin <= SCHEDULE_END_MIN;
      startMin += SLOT_STEP_MIN
    ) {
      if (offset === 0 && startMin <= nowMinutes) {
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
