import type { MeetingType } from "../shared/schema";
import type { Db } from "./db";

export function getMeetingType(db: Db, id: number): MeetingType | undefined {
  return db
    .prepare(
      `SELECT id, title, description, duration_min AS durationMin
       FROM meeting_types
       WHERE id = ?`,
    )
    .get(id) as MeetingType | undefined;
}
