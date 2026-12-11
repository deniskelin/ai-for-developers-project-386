import { CalendarDays, Check, Clock } from "lucide-react";
import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

const steps = [
  {
    title: "Выберите формат",
    text: "У каждого типа встречи есть описание и длительность.",
  },
  {
    title: "Выберите свободное время",
    text: "Показываем только свободные слоты на ближайшие 14 дней.",
  },
  {
    title: "Подтвердите бронь",
    text: "Оставьте имя и контакт, регистрация не нужна.",
  },
];

const facts = [
  { icon: CalendarDays, text: "14 дней вперёд" },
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
          Выберите тип встречи и свободное время на ближайшие 14 дней. Встречи
          проходят по будням с 10:00 до 18:00.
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
                <p className="text-sm text-muted-foreground">{step.text}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="grid gap-4 rounded-xl border p-6 sm:grid-cols-3">
        {facts.map((fact) => (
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
        <p className="mx-auto max-w-xl text-muted-foreground">
          Свободные слоты видно сразу, а занятое время не предлагается к
          бронированию.
        </p>
        <Button asChild size="lg">
          <Link to="/booking">Записаться</Link>
        </Button>
      </section>
    </div>
  );
}
