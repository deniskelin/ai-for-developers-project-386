import { BOOKING_WINDOW_DAYS } from "@shared/time";
import { CalendarDays, Check, Clock } from "lucide-react";
import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { formatDays } from "@/lib/dates";

const steps = [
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

const keyFacts = [
  { icon: CalendarDays, text: `${formatDays(BOOKING_WINDOW_DAYS)} вперёд` },
  { icon: Clock, text: "Будни, 10:00–18:00" },
  { icon: Check, text: "Без регистрации" },
];

export function LandingPage() {
  return (
    <div className="space-y-16">
      <section className="space-y-6 py-4 sm:py-8">
        <h1 className="max-w-2xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          Записаться на звонок — без регистрации
        </h1>
        <p className="max-w-2xl text-lg text-muted-foreground">
          Выберите тип встречи и свободное время на ближайшие{" "}
          {formatDays(BOOKING_WINDOW_DAYS)}. Встречи проходят по будням с 10:00
          до 18:00.
        </p>
        <Button asChild size="lg">
          <Link to="/booking">Записаться на встречу</Link>
        </Button>
      </section>

      <section className="space-y-6">
        <h2 className="text-2xl font-semibold tracking-tight">
          Как это работает
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {steps.map((step, index) => (
            <Card key={step.title}>
              <CardHeader>
                <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  Шаг {index + 1}
                </span>
                <h3 className="font-semibold leading-none">{step.title}</h3>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  {step.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="grid gap-4 rounded-xl border p-6 sm:grid-cols-3">
        {keyFacts.map((fact) => (
          <div key={fact.text} className="flex items-center gap-3">
            <fact.icon className="size-4 shrink-0 text-muted-foreground" />
            <span className="text-sm font-medium">{fact.text}</span>
          </div>
        ))}
      </section>

      <section className="space-y-4 rounded-xl border bg-muted/40 p-8 text-center">
        <h2 className="text-2xl font-semibold tracking-tight">
          Осталось выбрать время
        </h2>
        <Button asChild size="lg">
          <Link to="/booking">Записаться</Link>
        </Button>
      </section>
    </div>
  );
}
