# AGENTS.md

## Команды

Все инструменты и версии заданы в `mise.toml`. Перед работой: `mise install`.

| Команда | Что делает |
| --- | --- |
| `mise run install` | Устанавливает npm-зависимости (`npm ci`) |
| `mise run dev` | Поднимает API и Vite демонами mise |
| `mise daemons ls` / `logs <name>` / `stop` | Состояние, логи и остановка демонов |
| `mise run check` | Все проверки: линтер, типы, тесты, дымовой тест (без установки) |
| `mise run ci` | Устанавливает зависимости и запускает все проверки — как в CI |
| `mise run lint` | Biome: линт и форматирование без правок |
| `mise run format` | Biome: линт и форматирование с правками |
| `mise run typecheck` | `tsc --noEmit` |
| `mise run api` | TypeSpec: проверка контракта API |
| `mise run test` | Vitest: API и клиент |
| `mise run test:client` | Только клиентские тесты (`tests/client`) |
| `mise run smoke` | Сборка, запуск сервера и сценарий записи: тип → слот → бронь → отмена, плюс `/health`, `/` и `/booking` |
| `mise run build` | Сборка клиента и сервера в `dist/` |
| `mise run hooks` | Устанавливает git-хуки hk |

Git-хуки: `pre-commit` запускает `npm run check` (то же, что
`mise run check`), `commit-msg` проверяет Conventional Commits. Обойти при
необходимости: `HK_SKIP_STEPS=check git commit`.

## Устройство

Карта каталогов и технические решения — в README, разделы «Стек» и «Ключевые
технические решения». Здесь только то, чего в README нет:

- `mise.toml` — версии инструментов, переменные окружения, задачи и демоны.
- `hk.pkl` — git-хуки: `pre-commit` гоняет `npm run check`, `commit-msg`
  проверяет Conventional Commits.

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

### Testing

Клиентские тесты — `tests/client` (Testing Library + jsdom), API —
`tests/server` (supertest). Швы, подмена `fetch` и цикл red-green описаны в
`docs/agents/testing.md`.

## Правила

- Коммиты — Conventional Commits: `feat:`, `fix:`, `chore:`, `docs:`, `test:`,
  `refactor:`. Заголовок в императиве, до 72 символов.
- Коммит ссылается на тикет: номер GitHub Issue в теле коммита —
  `Refs: #<n>` (или `Closes: #<n>`, если коммит закрывает задачу). Без тикета
  коммит не делается: сначала заводится Issue.
- Версии инструментов меняются только через `mise.toml`, зависимости — через
  `package-lock.json`. Не запускайте `npm install <pkg>` без фиксации версии.
- Не редактируйте `.github/workflows/hexlet-check.yml`.
