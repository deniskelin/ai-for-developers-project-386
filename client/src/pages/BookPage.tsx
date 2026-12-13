import type { MeetingType, SlotDay } from "@shared/schema";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { BookingCalendar } from "@/components/booking/BookingCalendar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { fetchMeetingTypes, fetchSlots } from "@/lib/api";
import { errorMessage } from "@/lib/errors";

export function BookPage() {
  const { typeId } = useParams();
  const numericId = Number.parseInt(typeId ?? "", 10);
  const [type, setType] = useState<MeetingType | null>(null);
  const [typeError, setTypeError] = useState<string | null>(null);
  const [loadingType, setLoadingType] = useState(true);
  const [slots, setSlots] = useState<SlotDay[] | null>(null);
  const [slotsError, setSlotsError] = useState<string | null>(null);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [typeReloadKey, setTypeReloadKey] = useState(0);
  const [slotsReloadKey, setSlotsReloadKey] = useState(0);

  // biome-ignore lint/correctness/useExhaustiveDependencies: typeReloadKey is an intentional retry trigger
  useEffect(() => {
    let cancelled = false;
    setLoadingType(true);
    setTypeError(null);
    setSlots(null);
    setSlotsError(null);

    fetchMeetingTypes()
      .then((types) => {
        if (cancelled) {
          return;
        }

        const found = types.find((item) => item.id === numericId);

        if (!found) {
          setType(null);
          setTypeError("Тип встречи не найден");
          return;
        }

        setType(found);
      })
      .catch((error: unknown) => {
        if (cancelled) {
          return;
        }

        setTypeError(errorMessage(error, "Не удалось загрузить тип встречи"));
      })
      .finally(() => {
        if (!cancelled) {
          setLoadingType(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [numericId, typeReloadKey]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: slotsReloadKey is an intentional retry trigger
  useEffect(() => {
    if (!type) {
      return;
    }

    let cancelled = false;
    setLoadingSlots(true);
    setSlotsError(null);

    fetchSlots(type.id)
      .then((data) => {
        if (!cancelled) {
          setSlots(data);
        }
      })
      .catch((error: unknown) => {
        if (cancelled) {
          return;
        }

        setSlotsError(
          errorMessage(error, "Не удалось загрузить свободное время"),
        );
      })
      .finally(() => {
        if (!cancelled) {
          setLoadingSlots(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [type, slotsReloadKey]);

  const reloadSlots = () => {
    setSlotsReloadKey((key) => key + 1);
  };

  const initialSlotsLoading = loadingSlots && slots === null;
  const hasAvailableSlots = slots?.some((day) => day.slots.length > 0) ?? false;

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" asChild>
        <Link to="/booking">← Все типы встреч</Link>
      </Button>

      {loadingType ? (
        <p className="text-muted-foreground">Загружаем тип встречи…</p>
      ) : null}

      {typeError ? (
        <Card>
          <CardHeader>
            <CardTitle>Не удалось открыть тип встречи</CardTitle>
            <CardDescription>{typeError}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              variant="outline"
              onClick={() => setTypeReloadKey((key) => key + 1)}
            >
              Повторить
            </Button>
          </CardContent>
        </Card>
      ) : null}

      {type ? (
        <>
          <div className="space-y-2">
            <h1 className="text-2xl font-semibold tracking-tight">
              {type.title}
            </h1>
            <p className="text-muted-foreground">
              {type.durationMin} минут · {type.description}
            </p>
          </div>

          {initialSlotsLoading ? (
            <div className="space-y-4" aria-busy="true">
              <div className="grid grid-cols-7 gap-2">
                {Array.from({ length: 42 }).map((_, index) => (
                  <div
                    // biome-ignore lint/suspicious/noArrayIndexKey: skeleton
                    key={index}
                    className="h-14 animate-pulse rounded-lg bg-muted"
                  />
                ))}
              </div>
              <div className="h-9 w-64 animate-pulse rounded-md bg-muted" />
            </div>
          ) : null}

          {slotsError ? (
            <Card>
              <CardHeader>
                <CardTitle>Не удалось загрузить время</CardTitle>
                <CardDescription>{slotsError}</CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="outline" onClick={reloadSlots}>
                  Повторить
                </Button>
              </CardContent>
            </Card>
          ) : null}

          {!loadingSlots && !slotsError && slots && !hasAvailableSlots ? (
            <Card>
              <CardHeader>
                <CardTitle>Свободного времени нет</CardTitle>
                <CardDescription>
                  На ближайший месяц все слоты заняты. Попробуйте заглянуть
                  позже.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="outline" onClick={reloadSlots}>
                  Обновить
                </Button>
              </CardContent>
            </Card>
          ) : null}

          {!slotsError && slots && hasAvailableSlots ? (
            <BookingCalendar
              meetingType={type}
              days={slots}
              onReload={reloadSlots}
            />
          ) : null}
        </>
      ) : null}
    </div>
  );
}
