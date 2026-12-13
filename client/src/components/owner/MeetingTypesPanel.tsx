import type { FieldErrors, MeetingType } from "@shared/schema";
import { createMeetingTypeSchema } from "@shared/schema";
import {
  type FormEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ApiError, createMeetingType, fetchMeetingTypes } from "@/lib/api";
import { errorMessage } from "@/lib/errors";
import { cn } from "@/lib/utils";
import { toFieldErrors } from "@/lib/validation";

const DURATIONS = [15, 30, 45, 60, 75, 90, 105, 120];

const inputClass =
  "w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs outline-none transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive";

export function MeetingTypesPanel() {
  const [types, setTypes] = useState<MeetingType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [durationMin, setDurationMin] = useState(30);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const titleRef = useRef<HTMLInputElement>(null);
  const descriptionRef = useRef<HTMLTextAreaElement>(null);
  const durationRef = useRef<HTMLSelectElement>(null);

  const loadTypes = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      setTypes(await fetchMeetingTypes());
    } catch (reason) {
      setError(errorMessage(reason, "Не удалось загрузить типы встреч"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadTypes();
  }, [loadTypes]);

  const focusFirstField = (errors: FieldErrors) => {
    if (errors.title) {
      titleRef.current?.focus();
    } else if (errors.description) {
      descriptionRef.current?.focus();
    } else if (errors.durationMin) {
      durationRef.current?.focus();
    }
  };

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

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const parsed = createMeetingTypeSchema.safeParse({
      title,
      description,
      durationMin,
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
      await createMeetingType(parsed.data);
      setTitle("");
      setDescription("");
      setDurationMin(30);
      await loadTypes();
    } catch (reason) {
      if (reason instanceof ApiError) {
        if (reason.fields && Object.keys(reason.fields).length > 0) {
          setFieldErrors(reason.fields);
          focusFirstField(reason.fields);
        } else {
          setFormError(reason.message);
        }
      } else {
        setFormError("Не удалось создать тип встречи");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Новый тип встречи</CardTitle>
          <CardDescription>
            Название, описание и длительность. Тип сразу станет доступен гостям.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={handleSubmit} noValidate>
            {formError ? (
              <div
                role="alert"
                className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
              >
                {formError}
              </div>
            ) : null}

            <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_160px]">
              <label className="block space-y-1.5 text-sm">
                <span className="font-medium">Название</span>
                <input
                  ref={titleRef}
                  className={cn(
                    inputClass,
                    fieldErrors.title && "border-destructive",
                  )}
                  value={title}
                  onChange={(event) => {
                    setTitle(event.target.value);
                    clearField("title");
                  }}
                  placeholder="Знакомство"
                  required
                  aria-invalid={Boolean(fieldErrors.title)}
                  aria-describedby={
                    fieldErrors.title ? "title-error" : undefined
                  }
                />
                {fieldErrors.title ? (
                  <span id="title-error" className="text-xs text-destructive">
                    {fieldErrors.title}
                  </span>
                ) : null}
              </label>

              <label className="block space-y-1.5 text-sm">
                <span className="font-medium">Длительность</span>
                <select
                  ref={durationRef}
                  className={cn(
                    inputClass,
                    fieldErrors.durationMin && "border-destructive",
                  )}
                  value={durationMin}
                  onChange={(event) => {
                    setDurationMin(Number(event.target.value));
                    clearField("durationMin");
                  }}
                  aria-invalid={Boolean(fieldErrors.durationMin)}
                  aria-describedby={
                    fieldErrors.durationMin ? "duration-error" : undefined
                  }
                >
                  {DURATIONS.map((duration) => (
                    <option key={duration} value={duration}>
                      {duration} минут
                    </option>
                  ))}
                </select>
                {fieldErrors.durationMin ? (
                  <span
                    id="duration-error"
                    className="text-xs text-destructive"
                  >
                    {fieldErrors.durationMin}
                  </span>
                ) : null}
              </label>
            </div>

            <label className="block space-y-1.5 text-sm">
              <span className="font-medium">Описание</span>
              <textarea
                ref={descriptionRef}
                className={cn(
                  inputClass,
                  fieldErrors.description && "border-destructive",
                )}
                value={description}
                onChange={(event) => {
                  setDescription(event.target.value);
                  clearField("description");
                }}
                placeholder="Короткий созвон, чтобы обсудить задачу"
                rows={3}
                aria-invalid={Boolean(fieldErrors.description)}
                aria-describedby={
                  fieldErrors.description ? "description-error" : undefined
                }
              />
              {fieldErrors.description ? (
                <span
                  id="description-error"
                  className="text-xs text-destructive"
                >
                  {fieldErrors.description}
                </span>
              ) : null}
            </label>

            <Button type="submit" disabled={submitting}>
              {submitting ? "Сохраняем…" : "Создать тип"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {loading ? (
        <p className="text-muted-foreground">Загружаем типы встреч…</p>
      ) : null}

      {error ? (
        <Card>
          <CardHeader>
            <CardTitle>Не удалось загрузить типы</CardTitle>
            <CardDescription>{error}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" onClick={() => void loadTypes()}>
              Повторить
            </Button>
          </CardContent>
        </Card>
      ) : null}

      {!loading && !error && types.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>Пока нет типов встреч</CardTitle>
            <CardDescription>
              Создайте первый тип в форме выше — он сразу появится у гостей.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              variant="outline"
              onClick={() => {
                titleRef.current?.scrollIntoView({
                  behavior: "smooth",
                  block: "center",
                });
                titleRef.current?.focus();
              }}
            >
              Создать тип
            </Button>
          </CardContent>
        </Card>
      ) : null}

      {!loading && !error && types.length > 0 ? (
        <div className="divide-y rounded-xl border">
          {types.map((type) => (
            <div
              key={type.id}
              className="flex items-start justify-between gap-4 p-4"
            >
              <div className="min-w-0 space-y-1">
                <p className="font-medium">{type.title}</p>
                <p className="text-sm text-muted-foreground">
                  {type.description || "Без описания"}
                </p>
              </div>
              <Badge variant="secondary" className="shrink-0">
                {type.durationMin} мин
              </Badge>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
