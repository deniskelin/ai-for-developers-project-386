import { useSearchParams } from "react-router";
import { VariantA } from "@/prototype/landing/variant-a";
import { VariantB } from "@/prototype/landing/variant-b";
import { VariantC } from "@/prototype/landing/variant-c";
import {
  isPrototypeVariant,
  PrototypeSwitcher,
  type PrototypeVariant,
} from "@/prototype/prototype-switcher";

/**
 * Прототип оформления: три варианта лендинга на одном маршруте.
 * `?variant=A|B|C`, по умолчанию A. Переключатель — только в dev.
 */
export function LandingPage() {
  const [params] = useSearchParams();
  const requested = params.get("variant");
  const variant: PrototypeVariant = isPrototypeVariant(requested)
    ? requested
    : "A";

  return (
    <>
      {variant === "B" ? <VariantB /> : null}
      {variant === "C" ? <VariantC /> : null}
      {variant === "A" ? <VariantA /> : null}
      {import.meta.env.DEV ? <PrototypeSwitcher current={variant} /> : null}
    </>
  );
}
