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

export const errorCodeSchema = z.enum([
  "VALIDATION_ERROR",
  "BAD_REQUEST",
  "MEETING_TYPE_NOT_FOUND",
  "BOOKING_NOT_FOUND",
  "SLOT_CONFLICT",
  "NOT_FOUND",
  "INTERNAL_ERROR",
]);

export type ErrorCode = z.infer<typeof errorCodeSchema>;

export const fieldErrorsSchema = z.record(z.string(), z.string());

export type FieldErrors = z.infer<typeof fieldErrorsSchema>;

export const apiErrorResponseSchema = z.object({
  error: z.object({
    code: errorCodeSchema,
    message: z.string(),
    fields: fieldErrorsSchema.optional(),
  }),
});

export type ApiErrorResponse = z.infer<typeof apiErrorResponseSchema>;
