import "@typespec/http";

using Http;

@service(#{ title: "Календарь звонков" })
namespace CallCalendar;

/**
 * Машинные коды ошибок API. Тексты сообщений живут отдельно и могут меняться.
 */
enum ErrorCode {
  /** Ошибка валидации входных данных. HTTP 422. */
  VALIDATION_ERROR: "VALIDATION_ERROR",
  /** Синтаксически некорректный запрос, например битый JSON. HTTP 400. */
  BAD_REQUEST: "BAD_REQUEST",
  /** Тип встречи не найден. HTTP 404. */
  MEETING_TYPE_NOT_FOUND: "MEETING_TYPE_NOT_FOUND",
  /** Бронь не найдена. HTTP 404. */
  BOOKING_NOT_FOUND: "BOOKING_NOT_FOUND",
  /** Выбранный слот уже занят. HTTP 409. */
  SLOT_CONFLICT: "SLOT_CONFLICT",
  /** Неизвестный маршрут API. HTTP 404. */
  NOT_FOUND: "NOT_FOUND",
  /** Непредвиденная ошибка сервера. HTTP 500. */
  INTERNAL_ERROR: "INTERNAL_ERROR",
}

/** Ошибки полей: имя поля → первое сообщение для пользователя. */
model FieldErrors is Record<string>;

/** Тело ошибки. */
model ErrorDetail {
  code: ErrorCode;
  message: string;
  fields?: FieldErrors;
}

/**
 * Единый конверт ошибки для всех эндпоинтов.
 * HTTP-статус выбирается по коду: VALIDATION_ERROR — 422, BAD_REQUEST — 400,
 * MEETING_TYPE_NOT_FOUND / BOOKING_NOT_FOUND / NOT_FOUND — 404,
 * SLOT_CONFLICT — 409, INTERNAL_ERROR — 500.
 */
model ErrorResponse {
  error: ErrorDetail;
}

model HealthStatus {
  status: "ok";
}

model MeetingType {
  id: int32;
  title: string;
  description: string;
  durationMin: int32;
}

@route("/health")
@get
op health(): HealthStatus;

@route("/api/meeting-types")
@get
op listMeetingTypes(): MeetingType[];
