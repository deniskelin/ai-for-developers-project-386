import { z } from "zod";

export const meetingTypeSchema = z.object({
  id: z.number().int().positive(),
  title: z.string().min(1).max(100),
  description: z.string().max(1000),
  durationMin: z.number().int().min(15).max(120),
});

export type MeetingType = z.infer<typeof meetingTypeSchema>;

export const createMeetingTypeSchema = z.object({
  title: z.string().trim().min(1, "Укажите название").max(100),
  description: z.string().trim().max(1000).default(""),
  durationMin: z
    .number()
    .int()
    .min(15, "Минимум 15 минут")
    .max(120, "Максимум 120 минут")
    .multipleOf(15, "Длительность должна быть кратна 15 минутам"),
});

export type CreateMeetingTypeInput = z.infer<typeof createMeetingTypeSchema>;
