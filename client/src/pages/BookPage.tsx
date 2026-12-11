import type { MeetingType } from "@shared/schema";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { Button } from "@/components/ui/button";
import { fetchMeetingTypes } from "@/lib/api";
import { BookingPrototype } from "@/pages/book-prototype/BookingPrototype";

export function BookPage() {
  const { typeId } = useParams();
  const [type, setType] = useState<MeetingType | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchMeetingTypes()
      .then((types) => {
        const found = types.find(
          (item) => item.id === Number.parseInt(typeId ?? "", 10),
        );

        if (!found) {
          setError("Тип встречи не найден");
          return;
        }

        setType(found);
      })
      .catch(() => setError("Не удалось загрузить тип встречи"));
  }, [typeId]);

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" asChild>
        <Link to="/booking">← Все типы встреч</Link>
      </Button>

      {error ? <p className="text-destructive">{error}</p> : null}

      {type ? (
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight">
            {type.title}
          </h1>
          <p className="text-muted-foreground">
            {type.durationMin} минут · {type.description}
          </p>
        </div>
      ) : null}

      {type ? <BookingPrototype type={type} /> : null}
    </div>
  );
}
