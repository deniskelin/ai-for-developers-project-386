import type { MeetingType } from "@shared/schema";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { fetchMeetingTypes } from "@/lib/api";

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
        <Card>
          <CardHeader>
            <CardTitle>{type.title}</CardTitle>
            <CardDescription>
              {type.durationMin} минут · {type.description}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              Календарь и выбор свободного слота появятся на следующем шаге.
            </p>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
