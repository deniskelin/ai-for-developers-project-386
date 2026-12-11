import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function LoadingState() {
  return (
    <div className="space-y-4" aria-busy="true">
      <div className="h-5 w-40 animate-pulse rounded bg-muted" />
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
        {Array.from({ length: 10 }).map((_, index) => (
          <div
            // biome-ignore lint/suspicious/noArrayIndexKey: skeleton
            key={index}
            className="h-9 animate-pulse rounded-md bg-muted"
          />
        ))}
      </div>
    </div>
  );
}

export function EmptyState() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Свободного времени нет</CardTitle>
        <CardDescription>
          На ближайшие 14 дней все слоты заняты. Попробуйте заглянуть позже.
        </CardDescription>
      </CardHeader>
    </Card>
  );
}

export function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Не удалось загрузить время</CardTitle>
        <CardDescription>
          Проверьте подключение и попробуйте ещё раз.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button onClick={onRetry}>Повторить</Button>
      </CardContent>
    </Card>
  );
}
