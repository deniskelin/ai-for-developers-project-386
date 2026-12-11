export type MockDay = {
  date: string;
  weekday: string;
  dayNumber: string;
  label: string;
  slots: number[];
};

const DAY_MS = 24 * 60 * 60 * 1000;
const FIRST_DAY = Date.UTC(2026, 11, 14);
const START_MIN = 10 * 60;
const END_MIN = 18 * 60;
const STEP = 30;

const weekdayFormatter = new Intl.DateTimeFormat("ru-RU", {
  weekday: "short",
  timeZone: "UTC",
});
const dayFormatter = new Intl.DateTimeFormat("ru-RU", {
  day: "numeric",
  timeZone: "UTC",
});
const labelFormatter = new Intl.DateTimeFormat("ru-RU", {
  weekday: "short",
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

/**
 * Демо-окно для прототипа: две рабочие недели, фиксированные даты,
 * часть слотов вырезана, чтобы были видны разрывы.
 */
export function createMockDays(): MockDay[] {
  const days: MockDay[] = [];

  for (let offset = 0; offset < 14; offset += 1) {
    const date = new Date(FIRST_DAY + offset * DAY_MS);
    const weekdayIndex = date.getUTCDay();

    if (weekdayIndex === 0 || weekdayIndex === 6) {
      continue;
    }

    const dayIndex = days.length;
    const slots: number[] = [];

    for (let start = START_MIN; start + STEP <= END_MIN; start += STEP) {
      if ((dayIndex + start / STEP) % 5 !== 0) {
        slots.push(start);
      }
    }

    days.push({
      date: date.toISOString().slice(0, 10),
      weekday: weekdayFormatter.format(date),
      dayNumber: dayFormatter.format(date),
      label: capitalize(labelFormatter.format(date)),
      slots,
    });
  }

  return days;
}

export function formatMinutes(minutes: number): string {
  return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}`;
}
