import type { MeetingType, SlotDay } from "@shared/schema";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  buildWindow,
  formatDayNumber,
  formatLongDate,
  formatMinutes,
  formatWeekday,
  isWeekend,
  moscowToday,
  weekdayIndex,
} from "@/lib/dates";
import { cn } from "@/lib/utils";
import { BookingForm } from "./BookingForm";

const WEEKDAY_HEADERS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

type Props = {
  meetingType: MeetingType;
  days: SlotDay[];
  onReload: () => void;
};

export function BookingCalendar({ meetingType, days, onReload }: Props) {
  const today = useMemo(() => moscowToday(), []);
  const windowDates = useMemo(() => buildWindow(today), [today]);
  const slotsByDate = useMemo(
    () => new Map(days.map((day) => [day.date, day.slots])),
    [days],
  );
  const firstAvailable =
    windowDates.find((date) => (slotsByDate.get(date)?.length ?? 0) > 0) ??
    null;
  const [selectedDate, setSelectedDate] = useState<string | null>(
    firstAvailable,
  );
  const [selectedStart, setSelectedStart] = useState<number | null>(null);
  const [conflict, setConflict] = useState(false);

  const leadingBlanks = (weekdayIndex(windowDates[0] ?? today) + 6) % 7;
  const trailingBlanks = (7 - ((leadingBlanks + windowDates.length) % 7)) % 7;

  const selectedSlots = selectedDate
    ? (slotsByDate.get(selectedDate) ?? [])
    : [];

  const selectDay = (date: string) => {
    if ((slotsByDate.get(date)?.length ?? 0) === 0) {
      return;
    }

    setSelectedDate(date);
    setSelectedStart(null);
    setConflict(false);
  };

  const handleConflict = () => {
    setSelectedStart(null);
    setConflict(true);
    onReload();
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-medium tracking-wide text-muted-foreground uppercase sm:gap-2">
          {WEEKDAY_HEADERS.map((label) => (
            <span key={label}>{label}</span>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1 sm:gap-2">
          {Array.from({ length: leadingBlanks }, (_, index) => (
            <span
              // biome-ignore lint/suspicious/noArrayIndexKey: calendar blanks
              key={`leading-${index}`}
              aria-hidden="true"
            />
          ))}
          {windowDates.map((date) => {
            const dateSlots = slotsByDate.get(date) ?? [];
            const available = dateSlots.length > 0;
            const selected = date === selectedDate;
            const reason = available
              ? `${dateSlots.length} слотов`
              : isWeekend(date)
                ? "Выходной"
                : "Нет свободного времени";

            return (
              <button
                key={date}
                type="button"
                disabled={!available}
                aria-disabled={!available}
                aria-label={`${formatLongDate(date)} — ${reason}`}
                title={reason}
                onClick={() => selectDay(date)}
                className={cn(
                  "rounded-lg border px-1 py-2 text-center transition-colors",
                  selected
                    ? "border-primary bg-primary text-primary-foreground"
                    : available
                      ? "bg-background hover:bg-accent"
                      : "cursor-not-allowed border-dashed bg-muted/40 text-muted-foreground/50",
                )}
              >
                <span className="block text-[10px] uppercase opacity-80">
                  {formatWeekday(date)}
                </span>
                <span className="block text-base font-semibold sm:text-lg">
                  {formatDayNumber(date)}
                </span>
              </button>
            );
          })}
          {Array.from({ length: trailingBlanks }, (_, index) => (
            <span
              // biome-ignore lint/suspicious/noArrayIndexKey: calendar blanks
              key={`trailing-${index}`}
              aria-hidden="true"
            />
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-4">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-xl font-semibold">
              {selectedDate ? formatLongDate(selectedDate) : "Выберите день"}
            </h2>
            <span className="text-xs text-muted-foreground">Europe/Moscow</span>
          </div>

          {selectedSlots.length > 0 ? (
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {selectedSlots.map((slot) => (
                <Button
                  key={slot.startMin}
                  variant={
                    selectedStart === slot.startMin ? "default" : "outline"
                  }
                  size="sm"
                  onClick={() => {
                    setSelectedStart(slot.startMin);
                    setConflict(false);
                  }}
                >
                  {formatMinutes(slot.startMin)}
                </Button>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              На этот день свободного времени нет.
            </p>
          )}
        </div>

        {conflict ? (
          <Card className="h-fit">
            <CardHeader>
              <CardTitle>Время заняли</CardTitle>
              <CardDescription>
                Это время только что заняли. Выберите другой слот.
              </CardDescription>
            </CardHeader>
          </Card>
        ) : selectedDate && selectedStart !== null ? (
          <BookingForm
            key={`${selectedDate}-${selectedStart}`}
            meetingType={meetingType}
            date={selectedDate}
            startMin={selectedStart}
            endMin={selectedStart + meetingType.durationMin}
            onBooked={onReload}
            onConflict={handleConflict}
            onClearSelection={() => setSelectedStart(null)}
          />
        ) : (
          <Card className="h-fit">
            <CardHeader>
              <CardTitle>Выберите время</CardTitle>
              <CardDescription>
                Свободные слоты на ближайшие 14 дней.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Нажмите на свободное время слева, чтобы заполнить данные.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
