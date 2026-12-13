import type { FieldErrors, MeetingType } from "@shared/schema";
import { createBookingSchema } from "@shared/schema";
import { Check } from "lucide-react";
import { type FormEvent, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ApiError, createBooking } from "@/lib/api";
import { formatDateKey, formatSlotRange } from "@/lib/dates";
import { cn } from "@/lib/utils";
import { toFieldErrors } from "@/lib/validation";

const inputClass =
  "w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs outline-none transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive";

type Props = {
  meetingType: MeetingType;
  date: string;
  startMin: number;
  endMin: number;
  onBooked: () => void;
  onConflict: () => void;
  onClearSelection: () => void;
};

export function BookingForm({
  meetingType,
  date,
  startMin,
  endMin,
  onBooked,
  onConflict,
  onClearSelection,
}: Props) {
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [comment, setComment] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [conflict, setConflict] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [booked, setBooked] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const contactRef = useRef<HTMLInputElement>(null);
  const commentRef = useRef<HTMLTextAreaElement>(null);

  const clearField = (field: string) => {
    setFieldErrors((current) => {
      if (current[field] === undefined) {
        return current;
      }

      const next = { ...current };
      delete next[field];
      return next;
    });
  };

  const focusFirstField = (errors: FieldErrors) => {
    if (errors.guestName) {
      nameRef.current?.focus();
    } else if (errors.guestContact) {
      contactRef.current?.focus();
    } else if (errors.comment) {
      commentRef.current?.focus();
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    setConflict(false);

    const parsed = createBookingSchema.safeParse({
      meetingTypeId: meetingType.id,
      date,
      startMin,
      guestName: name,
      guestContact: contact,
      comment,
    });

    if (!parsed.success) {
      const errors = toFieldErrors(parsed.error);
      setFieldErrors(errors);
      focusFirstField(errors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      await createBooking(parsed.data);
      setBooked(true);
      onBooked();
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.code === "SLOT_CONFLICT") {
          setConflict(true);
          onConflict();
        } else if (error.fields && Object.keys(error.fields).length > 0) {
          setFieldErrors(error.fields);
          focusFirstField(error.fields);
        } else {
          setFormError(error.message);
        }
      } else {
        setFormError("Не удалось отправить данные. Попробуйте ещё раз.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (booked) {
    return (
      <Card className="h-fit">
        <CardHeader>
          <CardTitle>Готово</CardTitle>
          <CardDescription>
            Встреча добавлена в календарь владельца.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 rounded-lg border bg-muted/30 p-4">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Check className="size-4" />
              Бронь подтверждена
            </div>
            <p className="text-sm text-muted-foreground">
              {meetingType.title} · {formatDateKey(date)} ·{" "}
              {formatSlotRange(startMin, endMin)}
            </p>
            <Button variant="outline" size="sm" onClick={onClearSelection}>
              Выбрать другое время
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="h-fit">
      <CardHeader>
        <CardTitle>Подтверждение</CardTitle>
        <CardDescription>
          {formatDateKey(date)}, {formatSlotRange(startMin, endMin)}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form className="space-y-4" onSubmit={handleSubmit} noValidate>
          {conflict ? (
            <div
              role="alert"
              className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
            >
              Это время только что заняли. Выберите другой слот.
            </div>
          ) : null}

          {formError ? (
            <div
              role="alert"
              className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
            >
              {formError}
            </div>
          ) : null}

          <label className="block space-y-1.5 text-sm">
            <span className="font-medium">Имя</span>
            <input
              ref={nameRef}
              className={cn(
                inputClass,
                fieldErrors.guestName && "border-destructive",
              )}
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                clearField("guestName");
              }}
              placeholder="Анна"
              autoComplete="name"
              required
              aria-invalid={Boolean(fieldErrors.guestName)}
              aria-describedby={
                fieldErrors.guestName ? "guest-name-error" : undefined
              }
            />
            {fieldErrors.guestName ? (
              <span id="guest-name-error" className="text-xs text-destructive">
                {fieldErrors.guestName}
              </span>
            ) : null}
          </label>

          <label className="block space-y-1.5 text-sm">
            <span className="font-medium">Контакт</span>
            <input
              ref={contactRef}
              className={cn(
                inputClass,
                fieldErrors.guestContact && "border-destructive",
              )}
              value={contact}
              onChange={(event) => {
                setContact(event.target.value);
                clearField("guestContact");
              }}
              placeholder="anna@example.com или @anna"
              autoComplete="email"
              required
              aria-invalid={Boolean(fieldErrors.guestContact)}
              aria-describedby={
                fieldErrors.guestContact ? "guest-contact-error" : undefined
              }
            />
            {fieldErrors.guestContact ? (
              <span
                id="guest-contact-error"
                className="text-xs text-destructive"
              >
                {fieldErrors.guestContact}
              </span>
            ) : null}
          </label>

          <label className="block space-y-1.5 text-sm">
            <span className="font-medium">Комментарий</span>
            <textarea
              ref={commentRef}
              className={cn(
                inputClass,
                fieldErrors.comment && "border-destructive",
              )}
              value={comment}
              onChange={(event) => {
                setComment(event.target.value);
                clearField("comment");
              }}
              placeholder="О чём хотите поговорить?"
              rows={3}
              aria-invalid={Boolean(fieldErrors.comment)}
              aria-describedby={
                fieldErrors.comment ? "guest-comment-error" : undefined
              }
            />
            {fieldErrors.comment ? (
              <span
                id="guest-comment-error"
                className="text-xs text-destructive"
              >
                {fieldErrors.comment}
              </span>
            ) : null}
          </label>

          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={submitting}>
              {submitting ? "Отправляем…" : "Подтвердить бронь"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={onClearSelection}
              disabled={submitting}
            >
              Выбрать другое время
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
