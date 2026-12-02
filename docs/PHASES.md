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

## Phase 8 — Atmospheric editorial UI redesign ✅

- Created [`DESIGN.md`](../DESIGN.md) and redesigned `src/theme` with WCAG AA-verified light/dark palettes, `getHeroPalette()` contrast-safe sky moods, `heroTemp` (`72pt` Light) + `tabular-nums`, and tight `borderCurve: "continuous"` radii
- Replaced card-heavy Home layout with a full-bleed sky hero, custom SVG `WeatherIllustration`, future-filtered `HourlyStrip`, featured + hairline advisory `InsightCard`s, responsive 7-day `DayRow`s, 2-column `WeatherMetricsGrid`, and `DaylightArc` (sunrise/sunset)
- Refined `Forecast`, `Alerts`, `Places`, `Settings`, `Onboarding`, and `/dev/gallery` (vector persona icons replacing emojis, native `Switch` toggle, safe-area tab bar, `useReducedMotion()` skeleton, AsyncStorage hydration gate in `app/index.tsx`)
- Optimized startup bundling via direct `@expo-google-fonts/plus-jakarta-sans` weight imports, `lucide-react-native/icons/*` subpath imports, and removing the duplicate `react-native-reanimated/plugin` from `babel.config.js`

## Phase 9 — Live Open-Meteo weather & real GPS location ✅

- Shared Open-Meteo URL builders, coordinate validation, `utc_offset_seconds` timestamp parsing, `hourly.visibility` mapping, and severe-threshold alert derivation in `@mausam/shared`
- API updates: `CachedWeatherService` singleflight deduplication, `ImdWeatherProvider` backed by live Open-Meteo (mock isolation to `WEATHER_PROVIDER=mock` only), and global `LocationSearchService` query support
- Mobile service layer (`openMeteoClient`, `weatherService`, `locationService`) with in-flight deduplication, direct Open-Meteo HTTPS fallback for Expo Go `--tunnel`, `expo-location` foreground permission + last-known fast path + reverse geocoding + error handling (denied/blocked, GPS off, timeout, network error, invalid coords)
- Single-request cache-first `useWeatherQuery` driving `buildHomeFeed` & alerts locally, plus Reanimated WMO weather animations (honoring Reduce Motion), onboarding GPS setup, Places GPS + favourites management, and Today GPS refresh

Progress report (Word): [MAUSAM_Project_Progress_Report.docx](./MAUSAM_Project_Progress_Report.docx)
