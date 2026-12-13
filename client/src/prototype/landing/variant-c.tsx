import { BOOKING_WINDOW_DAYS } from "@shared/time";
import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { formatDays } from "@/lib/dates";
import { keyFacts, steps } from "./content";

/**
 * Вариант C — «постер»: по центру крупный заголовок и кнопка, шаги тремя
 * колонками с акцентной линией, финальный призыв — заливка акцентом.
 */
export function VariantC() {
  return (
    <div className="space-y-16 pt-6 sm:pt-12">
      <section className="mx-auto max-w-2xl space-y-6 text-center">
        <h1 className="text-4xl sm:text-6xl">Календарь звонков</h1>
        <p className="text-base text-muted-foreground sm:text-lg">
          Свободные слоты на ближайшие {formatDays(BOOKING_WINDOW_DAYS)}. Будни,
          10:00–18:00, без регистрации.
        </p>
        <Button asChild size="lg" className="px-8">
          <Link to="/booking">Записаться на встречу</Link>
        </Button>
      </section>

      <section className="grid gap-8 sm:grid-cols-3">
        {steps.map((step, index) => (
          <div
            key={step.title}
            className="border-l-2 border-primary/50 pl-4 text-left"
          >
            <p className="text-[11px] tracking-[0.16em] text-muted-foreground uppercase">
              Шаг {index + 1}
            </p>
            <p className="mt-2 font-medium">{step.title}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {step.description}
            </p>
          </div>
        ))}
      </section>

      <section className="grid gap-4 border-y py-6 text-center sm:grid-cols-3">
        {keyFacts.map((fact) => (
          <div key={fact.label} className="space-y-1">
            <p className="text-[11px] tracking-[0.16em] text-muted-foreground uppercase">
              {fact.label}
            </p>
            <p className="text-sm font-medium">{fact.value}</p>
          </div>
        ))}
      </section>

      <section className="rounded-lg bg-primary px-6 py-12 text-center text-primary-foreground">
        <h2 className="text-2xl sm:text-3xl">Осталось выбрать время</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-primary-foreground/80">
          Свободные слоты обновляются сразу после брони и отмены.
        </p>
        <Button asChild variant="secondary" size="lg" className="mt-6">
          <Link to="/booking">Записаться</Link>
        </Button>
      </section>
    </div>
  );
}
