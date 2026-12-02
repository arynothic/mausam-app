# Demo script (evaluators)

Problem Statement **26076** — personalised weather homepage for India.

## One-command smoke test

```bash
pnpm install && pnpm build
WEATHER_PROVIDER=mock pnpm dev:api   # terminal 1
pnpm demo                            # terminal 2 (after API is up)
```

`pnpm demo` runs the terminal feed comparison, then curls health, weather, and a sample **runner** home feed.

## Full walkthrough (5 minutes)

1. **API docs** — http://localhost:3001/docs (OpenAPI).
2. **Engine** — `pnpm demo:feed` (four personas, same weather fixture).
3. **Mobile** — `pnpm start` or `pnpm web`:
   - Complete **onboarding** (persona + city).
   - **Today** — switch persona; tap **Why am I seeing this?** on an insight item; inspect hourly, 7-day, conditions, and sunrise/sunset arc.
   - **Forecast / Alerts / Places / Settings** (try **हिंदी** in Settings).
4. **Offline** — stop API; pull to refresh Home — cached feed / on-device engine.
5. **Notifications** (device) — Settings → Severe weather alerts ON; use `WEATHER_PROVIDER=mock` for sample warnings.

## Environment

| Variable              | Where              | Purpose                           |
| --------------------- | ------------------ | --------------------------------- |
| `WEATHER_PROVIDER`    | `apps/api/.env`    | `mock` (demo), `openmeteo` (live) |
| `DATABASE_URL`        | `apps/api/.env`    | Profile SQLite                    |
| `EXPO_PUBLIC_API_URL` | `apps/mobile/.env` | Phone → PC LAN IP                 |

See [MOBILE.md](./MOBILE.md) and [API.md](./API.md).
