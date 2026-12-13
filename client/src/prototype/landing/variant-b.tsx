import { BOOKING_WINDOW_DAYS } from "@shared/time";
import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { formatDays } from "@/lib/dates";
import { keyFacts, steps } from "./content";

/**
 * Вариант B — «индекс»: две колонки, слева заголовок и кнопка, справа
 * нумерованный список шагов и таблица условий.
 */
export function VariantB() {
  return (
    <div className="grid gap-12 pt-4 sm:pt-10 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
      <div className="space-y-8 lg:sticky lg:top-8 lg:self-start">
        <p className="text-[11px] font-medium tracking-[0.2em] text-muted-foreground uppercase">
          Календарь звонков
        </p>
        <h1 className="max-w-md text-4xl sm:text-5xl">
          Найдите час для разговора
        </h1>
        <p className="max-w-md text-base text-muted-foreground">
          Один владелец, фиксированное расписание, ближайшие{" "}
          {formatDays(BOOKING_WINDOW_DAYS)}. Регистрация не нужна: имя и контакт
          — всё, что нужно.
        </p>
        <Button asChild size="lg">
          <Link to="/booking">Выбрать время</Link>
        </Button>
      </div>

      <div className="space-y-10">
        <section>
          <h2 className="text-[11px] font-medium tracking-[0.2em] text-muted-foreground uppercase">
            Процесс
          </h2>
          <ol className="mt-4 border-t">
            {steps.map((step, index) => (
              <li
                key={step.title}
                className="grid grid-cols-[2.5rem_1fr] gap-4 border-b py-5"
              >
                <span className="pt-0.5 text-xs text-muted-foreground tabular-nums">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div className="space-y-1">
                  <p className="font-medium">{step.title}</p>
                  <p className="text-sm text-muted-foreground">
                    {step.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section>
          <h2 className="text-[11px] font-medium tracking-[0.2em] text-muted-foreground uppercase">
            Условия
          </h2>
          <dl className="mt-4 grid gap-3 border-t pt-4">
            {keyFacts.map((fact) => (
              <div
                key={fact.label}
                className="flex items-baseline justify-between gap-4 border-b pb-3"
              >
                <dt className="flex items-center gap-2 text-sm text-muted-foreground">
                  <fact.icon aria-hidden className="size-4 shrink-0" />
                  {fact.label}
                </dt>
                <dd className="text-sm font-medium">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </div>
  );
}
