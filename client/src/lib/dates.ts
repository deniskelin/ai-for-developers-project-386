const MOSCOW_TIME_ZONE = "Europe/Moscow";
export const BOOKING_WINDOW_DAYS = 14;

const dateKeyFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: MOSCOW_TIME_ZONE,
});
const weekdayFormatter = new Intl.DateTimeFormat("ru-RU", {
  weekday: "short",
  timeZone: "UTC",
});
const dayNumberFormatter = new Intl.DateTimeFormat("ru-RU", {
  day: "numeric",
  timeZone: "UTC",
});
const fullDateFormatter = new Intl.DateTimeFormat("ru-RU", {
  weekday: "short",
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function parseDateKey(value: string): Date {
  return new Date(`${value}T00:00:00.000Z`);
}

export function moscowToday(now = new Date()): string {
  return dateKeyFormatter.format(now);
}

export function addDays(date: string, days: number): string {
  const value = parseDateKey(date);
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
}

export function weekdayIndex(date: string): number {
  return parseDateKey(date).getUTCDay();
}

export function isWeekend(date: string): boolean {
  const day = weekdayIndex(date);
  return day === 0 || day === 6;
}

export function buildWindow(
  today = moscowToday(),
  days = BOOKING_WINDOW_DAYS,
): string[] {
  return Array.from({ length: days }, (_, offset) => addDays(today, offset));
}

export function formatLongDate(date: string): string {
  return capitalize(fullDateFormatter.format(parseDateKey(date)));
}

export function formatWeekday(date: string): string {
  return weekdayFormatter.format(parseDateKey(date));
}

export function formatDayNumber(date: string): string {
  return dayNumberFormatter.format(parseDateKey(date));
}

export function formatMinutes(minutes: number): string {
  return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}`;
}

export function formatSlotRange(startMin: number, endMin: number): string {
  return `${formatMinutes(startMin)}–${formatMinutes(endMin)}`;
}

export function formatBookingWhen(
  date: string,
  startMin: number,
  endMin: number,
): string {
  return `${formatLongDate(date)}, ${formatSlotRange(startMin, endMin)}`;
}
