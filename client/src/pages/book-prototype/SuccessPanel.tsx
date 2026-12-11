import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatMinutes, type MockDay } from "./mockData";

type Props = {
  title: string;
  day: MockDay;
  startMin: number;
  durationMin: number;
  onReset: () => void;
};

export function SuccessPanel({
  title,
  day,
  startMin,
  durationMin,
  onReset,
}: Props) {
  return (
    <div className="space-y-3 rounded-lg border bg-muted/30 p-4">
      <div className="flex items-center gap-2 text-sm font-medium">
        <Check className="size-4" />
        Бронь подтверждена
      </div>
      <p className="text-sm text-muted-foreground">
        {title} · {day.label} · {formatMinutes(startMin)}–
        {formatMinutes(startMin + durationMin)}
      </p>
      <Button variant="outline" size="sm" onClick={onReset}>
        Выбрать другое время
      </Button>
    </div>
  );
}
