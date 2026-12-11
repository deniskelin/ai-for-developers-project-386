import type { MeetingType } from "@shared/schema";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { BookingForm } from "./BookingForm";
import { formatMinutes, type MockDay } from "./mockData";
import { EmptyState, ErrorState, LoadingState } from "./StatePlaceholders";
import { SuccessPanel } from "./SuccessPanel";
import type { PrototypeState } from "./types";

type Selection = { date: string; startMin: number } | null;

type Props = {
  type: MeetingType;
  days: MockDay[];
  state: PrototypeState;
  onRetry: () => void;
};

export function VariantB({ type, days, state, onRetry }: Props) {
  const [selection, setSelection] = useState<Selection>(null);
  const [conflict, setConflict] = useState(false);
  const [booked, setBooked] = useState(false);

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

  const selectedDay =
    bookableDays.find((item) => item.date === selection?.date) ?? null;
  const slotLabel =
    selectedDay && selection
      ? `${selectedDay.label}, ${formatMinutes(
          selection.startMin,
        )}–${formatMinutes(selection.startMin + type.durationMin)}`
      : "";

  const reset = () => {
    setSelection(null);
    setConflict(false);
    setBooked(false);
  };

  return (
    <div className="space-y-10">
      {bookableDays.map((day) => (
        <section key={day.date} className="space-y-3">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-lg font-semibold">{day.label}</h2>
            <span className="text-xs text-muted-foreground">
              {day.slots.length} слотов
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {day.slots.map((slot) => {
              const isSelected =
                selection?.date === day.date && selection.startMin === slot;

              return (
                <button
                  key={slot}
                  type="button"
                  onClick={() => {
                    setSelection({ date: day.date, startMin: slot });
                    setConflict(false);
                    setBooked(false);
                  }}
                  className={cn(
                    "rounded-md border px-3 py-1.5 text-sm transition-colors",
                    isSelected
                      ? "border-primary bg-primary text-primary-foreground"
                      : "bg-background hover:bg-accent",
                  )}
                >
                  {formatMinutes(slot)}
                </button>
              );
            })}
          </div>

          {selectedDay?.date === day.date && selection ? (
            <div className="rounded-xl border bg-muted/30 p-4">
              {booked ? (
                <SuccessPanel
                  title={type.title}
                  day={day}
                  startMin={selection.startMin}
                  durationMin={type.durationMin}
                  onReset={reset}
                />
              ) : (
                <BookingForm
                  slotLabel={slotLabel}
                  conflict={conflict}
                  onSubmit={() => {
                    if (state === "conflict") {
                      setConflict(true);
                    } else {
                      setBooked(true);
                    }
                  }}
                  onBack={() => {
                    setSelection(null);
                    setConflict(false);
                  }}
                />
              )}
            </div>
          ) : null}
        </section>
      ))}
    </div>
  );
}
