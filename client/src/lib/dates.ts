import type { SlotRange } from "@shared/schema";
import { formatTimeOfDay } from "@shared/time";

export const CALENDAR_CELLS = 42;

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
const monthFormatter = new Intl.DateTimeFormat("ru-RU", {
  month: "long",
  timeZone: "UTC",
});

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function parseDateKey(value: string): Date {
  return new Date(`${value}T00:00:00.000Z`);
}

function parseMonthKey(value: string): Date {
  const [year, month] = value.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, 1));
}

export function monthOf(date: string): string {
  return date.slice(0, 7);
}

export function monthsBetween(startDate: string, endDate: string): string[] {
  const cursor = parseMonthKey(monthOf(startDate));
  const end = parseMonthKey(monthOf(endDate));
  const months: string[] = [];

  while (cursor <= end) {
    months.push(
      `${cursor.getUTCFullYear()}-${String(cursor.getUTCMonth() + 1).padStart(
        2,
        "0",
      )}`,
    );
    cursor.setUTCMonth(cursor.getUTCMonth() + 1);
  }

  return months;
}

export function monthLabel(monthKey: string): string {
  const date = parseMonthKey(monthKey);
  return `${capitalize(monthFormatter.format(date))} ${date.getUTCFullYear()}`;
}

export function monthGrid(monthKey: string): (string | null)[] {
  const first = parseMonthKey(monthKey);
  const daysInMonth = new Date(
    Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0),
  ).getUTCDate();
  const leading = (first.getUTCDay() + 6) % 7;
  const cells: (string | null)[] = Array.from(
    { length: CALENDAR_CELLS },
    () => null,
  );

  for (let day = 1; day <= daysInMonth; day += 1) {
    cells[leading + day - 1] = `${monthKey}-${String(day).padStart(2, "0")}`;
  }

  return cells;
}

export function formatLongDate(date: string): string {
  return capitalize(fullDateFormatter.format(parseDateKey(date)));
}

export function formatDayNumber(date: string): string {
  return dayNumberFormatter.format(parseDateKey(date));
}

export function formatSlotRange(
  slot: Pick<SlotRange, "startMin" | "endMin">,
): string {
  return `${formatTimeOfDay(slot.startMin)}–${formatTimeOfDay(slot.endMin)}`;
}

export function formatBookingDuration(
  slot: Pick<SlotRange, "startMin" | "endMin">,
): string {
  return `${slot.endMin - slot.startMin} мин`;
}

export function formatDays(days: number): string {
  const mod100 = days % 100;
  const mod10 = days % 10;

  if (mod100 >= 11 && mod100 <= 14) {
    return `${days} дней`;
  }

  if (mod10 === 1) {
    return `${days} день`;
  }

  if (mod10 >= 2 && mod10 <= 4) {
    return `${days} дня`;
  }

  return `${days} дней`;
}

export function formatBookingWhen(slot: SlotRange): string {
  return `${formatLongDate(slot.date)}, ${formatSlotRange(slot)}`;
}
