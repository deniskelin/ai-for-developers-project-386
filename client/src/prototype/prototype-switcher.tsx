import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect } from "react";
import { useSearchParams } from "react-router";
import { cn } from "@/lib/utils";

export const PROTOTYPE_VARIANTS = [
  { key: "A", name: "Редакционный" },
  { key: "B", name: "Индекс" },
  { key: "C", name: "Постер" },
] as const;

export type PrototypeVariant = (typeof PROTOTYPE_VARIANTS)[number]["key"];

export function isPrototypeVariant(
  value: string | null,
): value is PrototypeVariant {
  return PROTOTYPE_VARIANTS.some((variant) => variant.key === value);
}

type Props = {
  current: PrototypeVariant;
};

/**
 * Переключатель вариантов оформления. Живёт только в dev-сборке и в
 * прототипной ветке — в продакшене его нет.
 */
export function PrototypeSwitcher({ current }: Props) {
  const [params, setParams] = useSearchParams();
  const index = PROTOTYPE_VARIANTS.findIndex(
    (variant) => variant.key === current,
  );

  const show = (nextIndex: number) => {
    const next =
      PROTOTYPE_VARIANTS[
        (nextIndex + PROTOTYPE_VARIANTS.length) % PROTOTYPE_VARIANTS.length
      ];
    const nextParams = new URLSearchParams(params);
    nextParams.set("variant", next.key);
    setParams(nextParams, { replace: true });
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;

      if (target?.closest("input, textarea, [contenteditable='true']")) {
        return;
      }

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        show(index - 1);
      }

      if (event.key === "ArrowRight") {
        event.preventDefault();
        show(index + 1);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  return (
    <div className="fixed inset-x-0 bottom-6 z-50 flex justify-center px-4">
      <div className="flex items-center gap-1 rounded-full border bg-popover/95 p-1 text-popover-foreground shadow-lg backdrop-blur">
        <button
          type="button"
          aria-label="Предыдущий вариант"
          onClick={() => show(index - 1)}
          className="rounded-full p-1.5 text-muted-foreground transition-colors hover:text-foreground"
        >
          <ChevronLeft aria-hidden className="size-4" />
        </button>

        {PROTOTYPE_VARIANTS.map((variant) => (
          <button
            key={variant.key}
            type="button"
            aria-pressed={variant.key === current}
            onClick={() =>
              show(
                PROTOTYPE_VARIANTS.findIndex(
                  (item) => item.key === variant.key,
                ),
              )
            }
            className={cn(
              "rounded-full px-3 py-1 text-xs font-medium transition-colors",
              variant.key === current
                ? "bg-foreground text-background"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <span className="tabular-nums">{variant.key}</span>
            <span className="ml-2 hidden sm:inline">{variant.name}</span>
          </button>
        ))}

        <button
          type="button"
          aria-label="Следующий вариант"
          onClick={() => show(index + 1)}
          className="rounded-full p-1.5 text-muted-foreground transition-colors hover:text-foreground"
        >
          <ChevronRight aria-hidden className="size-4" />
        </button>
      </div>
    </div>
  );
}
