import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import type { PrototypeState, VariantKey } from "./types";
import { VARIANTS } from "./variants";

const STATES: { key: PrototypeState; label: string }[] = [
  { key: "ready", label: "Данные" },
  { key: "loading", label: "Загрузка" },
  { key: "empty", label: "Пусто" },
  { key: "error", label: "Ошибка" },
  { key: "conflict", label: "Конфликт" },
];

type Props = {
  variant: VariantKey;
  onChange: (variant: VariantKey) => void;
  state: PrototypeState;
  onStateChange: (state: PrototypeState) => void;
};

export function PrototypeSwitcher({
  variant,
  onChange,
  state,
  onStateChange,
}: Props) {
  useEffect(() => {
    if (!import.meta.env.DEV) {
      return;
    }

    const handler = (event: KeyboardEvent) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") {
        return;
      }

      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      event.preventDefault();
      const index = VARIANTS.findIndex((item) => item.key === variant);
      const direction = event.key === "ArrowRight" ? 1 : -1;
      const next = (index + direction + VARIANTS.length) % VARIANTS.length;
      onChange(VARIANTS[next].key);
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [variant, onChange]);

  if (!import.meta.env.DEV) {
    return null;
  }

  const current = VARIANTS.find((item) => item.key === variant) ?? VARIANTS[0];

  const step = (direction: 1 | -1) => {
    const index = VARIANTS.findIndex((item) => item.key === variant);
    const next = (index + direction + VARIANTS.length) % VARIANTS.length;
    onChange(VARIANTS[next].key);
  };

  return (
    <div className="fixed inset-x-0 bottom-4 z-50 flex justify-center px-4">
      <div className="flex max-w-full flex-wrap items-center justify-center gap-2 rounded-full border border-background/20 bg-foreground px-3 py-2 text-background shadow-xl">
        <span className="rounded-full bg-background/15 px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase">
          Прототип
        </span>
        <Button
          variant="ghost"
          size="icon"
          className="size-7 text-background hover:bg-background/15 hover:text-background"
          onClick={() => step(-1)}
          aria-label="Предыдущий вариант"
        >
          ←
        </Button>
        <span className="text-xs font-medium">
          {current.key} — {current.name}
        </span>
        <Button
          variant="ghost"
          size="icon"
          className="size-7 text-background hover:bg-background/15 hover:text-background"
          onClick={() => step(1)}
          aria-label="Следующий вариант"
        >
          →
        </Button>
        <span className="mx-1 hidden h-4 w-px bg-background/25 sm:block" />
        <label className="flex items-center gap-1.5 text-xs">
          Состояние
          <select
            className="rounded bg-background px-1.5 py-1 text-xs text-foreground"
            value={state}
            onChange={(event) =>
              onStateChange(event.target.value as PrototypeState)
            }
          >
            {STATES.map((item) => (
              <option key={item.key} value={item.key}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  );
}
