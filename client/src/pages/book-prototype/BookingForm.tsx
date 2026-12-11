import { useState } from "react";
import { Button } from "@/components/ui/button";

const inputClass =
  "w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs outline-none transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50";

type Props = {
  slotLabel: string;
  conflict: boolean;
  onSubmit: () => void;
  onBack?: () => void;
};

export function BookingForm({ slotLabel, conflict, onSubmit, onBack }: Props) {
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [comment, setComment] = useState("");

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <div className="space-y-1">
        <p className="text-sm font-medium">{slotLabel}</p>
        <p className="text-xs text-muted-foreground">
          Данные не сохраняются — это прототип.
        </p>
      </div>

      {conflict ? (
        <div
          role="alert"
          className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          Это время только что заняли. Выберите другой слот.
        </div>
      ) : null}

      <label className="block space-y-1.5 text-sm">
        <span className="font-medium">Имя</span>
        <input
          className={inputClass}
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Анна"
          required
        />
      </label>

      <label className="block space-y-1.5 text-sm">
        <span className="font-medium">Контакт</span>
        <input
          className={inputClass}
          value={contact}
          onChange={(event) => setContact(event.target.value)}
          placeholder="anna@example.com или @anna"
          required
        />
      </label>

      <label className="block space-y-1.5 text-sm">
        <span className="font-medium">Комментарий</span>
        <textarea
          className={inputClass}
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          placeholder="О чём хотите поговорить?"
          rows={3}
        />
      </label>

      <div className="flex flex-wrap gap-2">
        <Button type="submit">Подтвердить бронь</Button>
        {onBack ? (
          <Button type="button" variant="ghost" onClick={onBack}>
            Выбрать другое время
          </Button>
        ) : null}
      </div>
    </form>
  );
}
