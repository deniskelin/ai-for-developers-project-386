# AGENTS.md

## Команды

Все инструменты и версии заданы в `mise.toml`. Перед работой: `mise install`.

| Команда | Что делает |
| --- | --- |
| `mise run install` | Устанавливает npm-зависимости (`npm ci`) |
| `mise run dev` | Поднимает API и Vite демонами mise |
| `mise daemons ls` / `logs <name>` / `stop` | Состояние, логи и остановка демонов |
| `mise run check` | Все проверки: линтер, типы, тесты, дымовой тест |
| `mise run lint` | Biome: линт и форматирование без правок |
| `mise run typecheck` | `tsc --noEmit` |
| `mise run api` | TypeSpec: проверка контракта API |
| `mise run test` | Vitest |
| `mise run smoke` | Сборка, запуск сервера и сценарий записи: тип → слот → бронь → отмена, плюс `/health`, `/` и `/booking` |
| `mise run build` | Сборка клиента и сервера в `dist/` |
| `mise run hooks` | Устанавливает git-хуки hk |

Git-хуки: `pre-commit` запускает `npm run check` (то же, что
`mise run check`), `commit-msg` проверяет Conventional Commits. Обойти при
необходимости: `HK_SKIP_STEPS=check git commit`.

## Устройство

- `client/` — React + Vite + Tailwind + shadcn/ui. Роуты: `/`, `/booking`,
  `/book/:typeId`, `/owner`.
- `server/` — Express 5, REST под `/api`, SQLite через `better-sqlite3`.
  `server/app.ts` — приложение и маршруты, `server/db.ts` — схема и seed,
  `server/time.ts` — московское время и окно бронирования, `server/slots.ts` —
  генерация слотов, `server/bookings.ts` — создание, список и отмена броней.
- `shared/schema.ts` — Zod-схемы и общие типы клиента и сервера.
- `shared/time.ts` — общие функции дат и времени (минуты от полуночи, рабочие
  дни, сдвиг даты).
- `api/` — TypeSpec-контракт API: модели, ошибки и OpenAPI-сборка.
  `mise run api` проверяет контракт, `npm run api:compile` собирает OpenAPI.
- `tests/` — Vitest: API-тесты на supertest и клиентские тесты `BookPage`
  на Testing Library + jsdom.
- `scripts/smoke.mjs` — дымовой тест собранного приложения.
- `mise.toml` — версии инструментов, переменные окружения, задачи, демоны.
- `hk.pkl` — git-хуки.

Время хранится как `date` + `start_min`/`end_min` (минуты от полуночи) в
Europe/Moscow. Занятость проверяется по пересечению интервалов, а не по типу
встречи. SQLite работает в одном процессе, данные — в `DB_PATH`
(`data/calendar.db`, в Docker — `/data/calendar.db`).

## Agent skills

### Issue tracker

Задачи живут в GitHub Issues этого репозитория, работаем через `gh`.
См. `docs/agents/issue-tracker.md`.

### Triage labels

Дефолтные пять ролей: `needs-triage`, `needs-info`, `ready-for-agent`,
`ready-for-human`, `wontfix`. См. `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md` и `docs/adr/` в корне.
См. `docs/agents/domain.md`.

## Правила

- Коммиты — Conventional Commits: `feat:`, `fix:`, `chore:`, `docs:`, `test:`,
  `refactor:`. Заголовок в императиве, до 72 символов.
- Версии инструментов меняются только через `mise.toml`, зависимости — через
  `package-lock.json`. Не запускайте `npm install <pkg>` без фиксации версии.
- Не редактируйте `.github/workflows/hexlet-check.yml`.
- Полный сценарий бронирования и его тесты добавляются по мере реализации
  функций; сейчас `check` включает API-интеграционные тесты и дымовой сценарий
  записи.
