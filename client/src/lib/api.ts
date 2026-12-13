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
import {
  cancelBooking as cancelBookingRequest,
  createBooking as createBookingRequest,
  createMeetingType as createMeetingTypeRequest,
  listBookings,
  listMeetingTypes,
  listSlots,
} from "@/api/generated";
import { client } from "@/api/generated/client.gen";

/**
 * Ошибка API в терминах приложения. Сгенерированный SDK отдаёт тело ответа
 * отдельно от `Response`; адаптер сводит их обратно в эту модель, чтобы
 * страницы по-прежнему видели статус, код, поля и сообщение.
 */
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

/** SPA и API живут на одном origin: запросы идут на текущий адрес приложения. */
const baseUrl = typeof window === "undefined" ? "" : window.location.origin;

client.setConfig({ baseUrl });

type SdkResult = {
  data?: unknown;
  error?: unknown;
  response?: Response;
};

function isApiErrorResponse(value: unknown): value is ApiErrorResponse {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const envelope = value as { error?: unknown };

  if (typeof envelope.error !== "object" || envelope.error === null) {
    return false;
  }

  const detail = envelope.error as { message?: unknown };

  return typeof detail.message === "string";
}

function toApiError({ error, response }: SdkResult): ApiError {
  if (!response) {
    return new ApiError(0, null, "Не удалось связаться с сервером");
  }

  return new ApiError(
    response.status,
    isApiErrorResponse(error) ? error : null,
    "Не удалось выполнить запрос",
  );
}

async function dataOrThrow<T>(call: Promise<SdkResult>): Promise<T> {
  const result = await call;

  if (result.error !== undefined || !result.response?.ok) {
    throw toApiError(result);
  }

  return result.data as T;
}

export function fetchMeetingTypes(): Promise<MeetingType[]> {
  return dataOrThrow(listMeetingTypes());
}

export function createMeetingType(
  input: CreateMeetingTypeInput,
): Promise<MeetingType> {
  return dataOrThrow(createMeetingTypeRequest({ body: input }));
}

export function fetchSlots(typeId: number): Promise<SlotDay[]> {
  return dataOrThrow(listSlots({ path: { id: typeId } }));
}

export function createBooking(input: CreateBookingInput): Promise<Booking> {
  return dataOrThrow(createBookingRequest({ body: input }));
}

export function fetchBookings(): Promise<Booking[]> {
  return dataOrThrow(listBookings());
}

export function cancelBooking(id: number): Promise<Booking> {
  return dataOrThrow(cancelBookingRequest({ path: { id } }));
}
