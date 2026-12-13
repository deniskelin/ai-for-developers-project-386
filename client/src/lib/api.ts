import type {
  ApiErrorResponse,
  Booking,
  CreateBookingInput,
  CreateMeetingTypeInput,
  ErrorCode,
  FieldErrors,
  MeetingType,
  SlotDay,
} from "@shared/schema";

export class ApiError extends Error {
  readonly code: ErrorCode | "NETWORK_ERROR";
  readonly status: number;
  readonly fields?: FieldErrors;

  constructor(status: number, body: ApiErrorResponse | null, fallback: string) {
    super(body?.error.message ?? fallback);
    this.name = "ApiError";
    this.status = status;
    this.code = body?.error.code ?? "NETWORK_ERROR";
    this.fields = body?.error.fields;
  }
}

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);

  if (init?.body !== undefined) {
    headers.set("Content-Type", "application/json");
  }

  let response: Response;

  try {
    response = await fetch(path, { ...init, headers });
  } catch {
    throw new ApiError(0, null, "Не удалось связаться с сервером");
  }

  const body = (await response.json().catch(() => null)) as
    | T
    | ApiErrorResponse
    | null;

  if (!response.ok) {
    throw new ApiError(
      response.status,
      body as ApiErrorResponse | null,
      "Не удалось выполнить запрос",
    );
  }

  return body as T;
}

export function fetchMeetingTypes(): Promise<MeetingType[]> {
  return requestJson("/api/meeting-types");
}

export function createMeetingType(
  input: CreateMeetingTypeInput,
): Promise<MeetingType> {
  return requestJson("/api/meeting-types", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function fetchSlots(typeId: number): Promise<SlotDay[]> {
  return requestJson(`/api/meeting-types/${typeId}/slots`);
}

export function createBooking(input: CreateBookingInput): Promise<Booking> {
  return requestJson("/api/bookings", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function fetchBookings(): Promise<Booking[]> {
  return requestJson("/api/bookings");
}

export function cancelBooking(id: number): Promise<Booking> {
  return requestJson(`/api/bookings/${id}/cancel`, { method: "POST" });
}
