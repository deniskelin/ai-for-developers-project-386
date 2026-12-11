import type { MeetingType } from "@shared/schema";

export async function fetchMeetingTypes(): Promise<MeetingType[]> {
  const response = await fetch("/api/meeting-types");

  if (!response.ok) {
    throw new Error("Не удалось загрузить типы встреч");
  }

  return response.json();
}
