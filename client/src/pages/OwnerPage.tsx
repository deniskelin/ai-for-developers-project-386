import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function OwnerPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight">
          Предстоящие встречи
        </h1>
        <p className="text-muted-foreground">
          Здесь появятся все записи гостей по всем типам встреч.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Пока нет записей</CardTitle>
          <CardDescription>
            Управление типами встреч и список броней появятся на следующем шаге.
          </CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}
