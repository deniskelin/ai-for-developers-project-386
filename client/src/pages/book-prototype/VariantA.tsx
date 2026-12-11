import type { MeetingType } from "@shared/schema";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { BookingForm } from "./BookingForm";
import { formatMinutes, type MockDay } from "./mockData";
import { EmptyState, ErrorState, LoadingState } from "./StatePlaceholders";
import { SuccessPanel } from "./SuccessPanel";
import type { PrototypeState } from "./types";

type Props = {
  type: MeetingType;
  days: MockDay[];
  state: PrototypeState;
  onRetry: () => void;
};

export function VariantA({ type, days, state, onRetry }: Props) {
  const [dayIndex, setDayIndex] = useState(0);
  const [startMin, setStartMin] = useState<number | null>(null);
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

  const day = days[dayIndex] ?? days[0];
  const slotLabel =
    startMin !== null
      ? `${day.label}, ${formatMinutes(startMin)}–${formatMinutes(
          startMin + type.durationMin,
        )}`
      : "";

  const reset = () => {
    setStartMin(null);
    setConflict(false);
    setBooked(false);
  };

  const selectDay = (index: number) => {
    setDayIndex(index);
    setStartMin(null);
    setConflict(false);
    setBooked(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex gap-2 overflow-x-auto pb-2">
        {days.map((item, index) => (
          <button
            key={item.date}
            type="button"
            onClick={() => selectDay(index)}
            className={cn(
              "min-w-16 shrink-0 rounded-lg border px-3 py-2 text-center transition-colors",
              index === dayIndex
                ? "border-primary bg-primary text-primary-foreground"
                : "bg-background hover:bg-accent",
            )}
          >
            <span className="block text-xs opacity-80">{item.weekday}</span>
            <span className="block text-lg font-semibold">
              {item.dayNumber}
            </span>
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-4">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-xl font-semibold">{day.label}</h2>
            <span className="text-xs text-muted-foreground">Europe/Moscow</span>
          </div>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {day.slots.map((slot) => (
              <Button
                key={slot}
                variant={startMin === slot ? "default" : "outline"}
                size="sm"
                onClick={() => {
                  setStartMin(slot);
                  setConflict(false);
                  setBooked(false);
                }}
              >
                {formatMinutes(slot)}
              </Button>
            ))}
          </div>
        </div>

        <Card className="h-fit">
          <CardHeader>
            <CardTitle>
              {booked
                ? "Готово"
                : startMin !== null
                  ? "Подтверждение"
                  : "Выберите время"}
            </CardTitle>
            <CardDescription>
              {booked
                ? "Встреча добавлена в календарь владельца."
                : startMin !== null
                  ? "Заполните контакты."
                  : "Свободные слоты на ближайшие 14 дней."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {booked && startMin !== null ? (
              <SuccessPanel
                title={type.title}
                day={day}
                startMin={startMin}
                durationMin={type.durationMin}
                onReset={reset}
              />
            ) : startMin !== null ? (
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
                onBack={reset}
              />
            ) : (
              <p className="text-sm text-muted-foreground">
                Нажмите на свободное время слева, чтобы заполнить данные.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
