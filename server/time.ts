export const MOSCOW_OFFSET_MIN = 180;
export const SCHEDULE_START_MIN = 10 * 60;
export const SCHEDULE_END_MIN = 18 * 60;
export const SLOT_STEP_MIN = 30;
export const BOOKING_WINDOW_DAYS = 14;

export type MoscowNow = {
  date: string;
  minutes: number;
};

export function toMoscowNow(now: Date): MoscowNow {
  const moscow = new Date(now.getTime() + MOSCOW_OFFSET_MIN * 60_000);

  return {
    date: moscow.toISOString().slice(0, 10),
    minutes: moscow.getUTCHours() * 60 + moscow.getUTCMinutes(),
  };
}

export function formatMinutes(minutes: number): string {
  return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}`;
}

export function addDays(date: string, days: number): string {
  const value = new Date(`${date}T00:00:00.000Z`);
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
}

export function weekday(date: string): number {
  return new Date(`${date}T00:00:00.000Z`).getUTCDay();
}

export function isWeekend(date: string): boolean {
  const day = weekday(date);
  return day === 0 || day === 6;
}

export function bookingWindow(now: Date): {
  today: string;
  lastDay: string;
  nowMinutes: number;
} {
  const current = toMoscowNow(now);

  return {
    today: current.date,
    lastDay: addDays(current.date, BOOKING_WINDOW_DAYS - 1),
    nowMinutes: current.minutes,
  };
}
