# Delivery phases

Living log — update at the end of each phase (see [README](../README.md)).

## Phase 1 — Monorepo scaffold ✅

- pnpm workspaces: `apps/mobile`, `apps/api`, `packages/shared`
- Shared Zod schemas + persona definitions
- Mobile theme tokens + Expo Router shell
- ESLint, Prettier, GitHub Actions CI

## Phase 2 — Weather API ✅

- `WeatherProvider` interface + Open-Meteo, Mock, IMD stub
- In-memory cache (10 min / grid cell)
- Routes: `/v1/weather`, `/v1/alerts`, `/v1/locations/search`
- OpenAPI at `/docs`
- Docs: [API.md](./API.md), [ARCHITECTURE.md](./ARCHITECTURE.md)

## Phase 3 — Personalisation engine ✅

- Insight module registry + scoring in `@mausam/shared`
- Vitest fixtures + engine tests
- `POST /v1/feed`
- `pnpm demo:feed` — runner / farmer / parent / traveller comparison
- [ENGINE.md](./ENGINE.md)

## Phase 4 — UI component library ✅

- Reusable components under `apps/mobile/src/components/ui`
- `/dev/gallery` preview screen
- [MOBILE.md](./MOBILE.md)

## Phase 5 — App screens ✅

- Onboarding (persona + city) → tab app: Home, Forecast, Alerts, Places, Settings
- TanStack Query + Zustand (AsyncStorage persist); live `POST /v1/feed`, weather, alerts, search
- Prisma + SQLite: `GET/PUT /v1/profile/:deviceId`
- Set `EXPO_PUBLIC_API_URL` for physical devices (`apps/mobile/.env.example`)

## Phase 6 — Offline, i18n, notifications ✅

- Offline cache (AsyncStorage / localStorage): weather snapshot + feed; on-device `buildHomeFeed` fallback
- India seed search offline; stale banner + NetInfo
- English + Hindi (`src/i18n`) — switch in Settings
- Local notifications for severe/warning alerts (opt-in toggle)

## Phase 7 — Polish & submission ✅

- `pnpm demo` + [DEMO.md](./DEMO.md) evaluator script; `pnpm ci:local` for full gate
- Home list a11y, offline alert banner, layout animation on feed update
- CI: Prisma generate + `pnpm build` before tests

Progress report (Word): [MAUSAM_Project_Progress_Report.docx](./MAUSAM_Project_Progress_Report.docx)
