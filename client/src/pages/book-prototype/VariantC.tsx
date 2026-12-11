import type { MeetingType } from "@shared/schema";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { BookingForm } from "./BookingForm";
import { formatMinutes, type MockDay } from "./mockData";
import { EmptyState, ErrorState, LoadingState } from "./StatePlaceholders";
import { SuccessPanel } from "./SuccessPanel";
import type { PrototypeState } from "./types";

const STEPS = [
  { number: 1, label: "Дата" },
  { number: 2, label: "Время" },
  { number: 3, label: "Контакты" },
  { number: 4, label: "Готово" },
];

type Props = {
  type: MeetingType;
  days: MockDay[];
  state: PrototypeState;
  onRetry: () => void;
};

export function VariantC({ type, days, state, onRetry }: Props) {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [dayIndex, setDayIndex] = useState(0);
  const [startMin, setStartMin] = useState<number | null>(null);
  const [conflict, setConflict] = useState(false);

  if (state === "loading") {
    return <LoadingState />;
  }
  if (state === "empty") {
    return <EmptyState />;
  }
  if (state === "error") {
    return <ErrorState onRetry={onRetry} />;
  }

  const bookableDays = days.filter((item) => item.bookable);
  if (bookableDays.length === 0) {
    return <EmptyState />;
  }

  const day = bookableDays[dayIndex] ?? bookableDays[0];
  const reset = () => {
    setStep(1);
    setStartMin(null);
    setConflict(false);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        {STEPS.map((item, index) => (
          <div key={item.number} className="flex items-center gap-2">
            <span
              className={cn(
                "flex size-6 items-center justify-center rounded-full border",
                step >= item.number
                  ? "border-primary bg-primary text-primary-foreground"
                  : "text-muted-foreground",
              )}
            >
              {item.number}
            </span>
            <span
              className={
                step === item.number ? "font-medium" : "text-muted-foreground"
              }
            >
              {item.label}
            </span>
            {index < STEPS.length - 1 ? (
              <span className="h-px w-4 bg-border" />
            ) : null}
          </div>
        ))}
      </div>

      {step === 1 ? (
        <div className="space-y-3">
          <h2 className="text-xl font-semibold">Выберите день</h2>
          <div className="grid gap-2 sm:grid-cols-2">
            {bookableDays.map((item, index) => (
              <button
                key={item.date}
                type="button"
                onClick={() => {
                  setDayIndex(index);
                  setStartMin(null);
                  setConflict(false);
                  setStep(2);
                }}
                className="flex items-center justify-between rounded-lg border px-4 py-3 text-left transition-colors hover:bg-accent"
              >
                <span className="font-medium">{item.label}</span>
                <span className="text-xs text-muted-foreground">
                  {item.slots.length} слотов
                </span>
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {step === 2 ? (
        <div className="space-y-4">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-xl font-semibold">{day.label}</h2>
            <Button variant="ghost" size="sm" onClick={() => setStep(1)}>
              ← Дата
            </Button>
          </div>

          {conflict ? (
            <div
              role="alert"
              className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
            >
              Это время только что заняли. Выберите другой слот.
            </div>
          ) : null}

          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {day.slots.map((slot) => (
              <Button
                key={slot}
                variant="outline"
                size="sm"
                onClick={() => {
                  setStartMin(slot);
                  setConflict(false);
                  setStep(3);
                }}
              >
                {formatMinutes(slot)}
              </Button>
            ))}
          </div>
        </div>
      ) : null}

      {step === 3 && startMin !== null ? (
        <div className="space-y-4">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-xl font-semibold">Контакты</h2>
            <Button variant="ghost" size="sm" onClick={() => setStep(2)}>
              ← Время
            </Button>
          </div>
          <BookingForm
            slotLabel={`${day.label}, ${formatMinutes(
              startMin,
            )}–${formatMinutes(startMin + type.durationMin)}`}
            conflict={false}
            onSubmit={() => {
              if (state === "conflict") {
                setStep(2);
                setStartMin(null);
                setConflict(true);
              } else {
                setStep(4);
              }
            }}
          />
        </div>
      ) : null}

      {step === 4 && startMin !== null ? (
        <SuccessPanel
          title={type.title}
          day={day}
          startMin={startMin}
          durationMin={type.durationMin}
          onReset={reset}
        />
      ) : null}
    </div>
  );
}
