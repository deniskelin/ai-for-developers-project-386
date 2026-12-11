import type { MeetingType } from "@shared/schema";
import { useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { createMockDays } from "./mockData";
import { PrototypeSwitcher } from "./PrototypeSwitcher";
import type { PrototypeState, VariantKey } from "./types";
import { VariantA } from "./VariantA";
import { VariantB } from "./VariantB";
import { VariantC } from "./VariantC";
import { VARIANTS } from "./variants";

export function BookingPrototype({ type }: { type: MeetingType }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [state, setState] = useState<PrototypeState>("ready");
  const days = useMemo(createMockDays, []);
  const requested = searchParams.get("variant");
  const variant: VariantKey = VARIANTS.some((item) => item.key === requested)
    ? (requested as VariantKey)
    : "A";

  const setVariant = (next: VariantKey) => {
    const params = new URLSearchParams(searchParams);
    params.set("variant", next);
    setSearchParams(params, { replace: true });
  };

  return (
    <div className="space-y-6 pb-24">
      <div className="rounded-lg border border-dashed bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
        <span className="font-medium text-foreground">Прототип.</span> Данные
        демонстрационные, записи не сохраняются. Переключайте варианты стрелками
        и состояние в панели снизу.
      </div>

      {variant === "A" ? (
        <VariantA
          type={type}
          days={days}
          state={state}
          onRetry={() => setState("ready")}
        />
      ) : null}
      {variant === "B" ? (
        <VariantB
          type={type}
          days={days}
          state={state}
          onRetry={() => setState("ready")}
        />
      ) : null}
      {variant === "C" ? (
        <VariantC
          type={type}
          days={days}
          state={state}
          onRetry={() => setState("ready")}
        />
      ) : null}

      <PrototypeSwitcher
        variant={variant}
        onChange={setVariant}
        state={state}
        onStateChange={setState}
      />
    </div>
  );
}
