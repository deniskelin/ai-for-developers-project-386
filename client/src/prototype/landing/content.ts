import { BOOKING_WINDOW_DAYS } from "@shared/time";
import { CalendarDays, Check, Clock, type LucideIcon } from "lucide-react";
import { formatDays } from "@/lib/dates";

export type Step = {
  title: string;
  description: string;
};

export type KeyFact = {
  label: string;
  value: string;
  icon: LucideIcon;
};

export const steps: Step[] = [
  {
    title: "Выберите формат",
    description: "У каждого типа встречи есть описание и длительность.",
  },
  {
    title: "Выберите свободное время",
    description: `Показываем только свободные слоты на ближайшие ${formatDays(
      BOOKING_WINDOW_DAYS,
    )}.`,
  },
  {
    title: "Подтвердите бронь",
    description: "Оставьте имя и контакт, регистрация не нужна.",
  },
];

export const keyFacts: KeyFact[] = [
  {
    label: "Окно записи",
    value: `${formatDays(BOOKING_WINDOW_DAYS)} вперёд`,
    icon: CalendarDays,
  },
  { label: "Часы", value: "Будни, 10:00–18:00", icon: Clock },
  { label: "Регистрация", value: "Не нужна", icon: Check },
];
