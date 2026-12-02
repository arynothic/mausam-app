# Mausam — architecture decisions

## Monorepo & tooling

- **pnpm workspaces** with `apps/mobile`, `apps/api`, `packages/shared`.
- **Expo SDK 58** with **Expo Router**, typed routes, and New Architecture enabled.
- **Plus Jakarta Sans** via `@expo-google-fonts/plus-jakarta-sans` (Inter/Manrope alternative per spec), deep-importing only the 5 active weights (`300Light`–`700Bold`) in `apps/mobile/app/_layout.tsx` to avoid bundling all 14 `.ttf` files.
- **Babel & icons:** `apps/mobile/babel.config.js` relies on `babel-preset-expo` to auto-inject `react-native-worklets/plugin` (avoiding duplicate plugin transforms), and UI icons import directly from `lucide-react-native/icons/*` via `apps/mobile/src/components/ui/icons.ts` rather than the root barrel.
- **Strict TypeScript** everywhere; `@typescript-eslint/strictTypeChecked` at repo root.
- **Shared package** builds to `dist/` for Node and Metro (do not point mobile `tsconfig` paths at `packages/shared/src`).
- **Docs** live under `docs/` and `README.md`; update them at the end of each delivery phase.

## Weather & alerts (Phase 2)

- **Default provider:** [`OpenMeteoWeatherProvider`](apps/api/src/weather/open-meteo.ts) — forecast + air-quality APIs, no API key.
- **`mock` provider:** deterministic snapshots for tests, CI, and offline demos; can emit a sample thunderstorm alert.
- **`imd` provider:** stub — returns normalised data with `provider: imd` and TODO for MOS/nowcast/CAP integration ([`ImdWeatherProvider`](apps/api/src/weather/mock.ts)).
- **Caching:** in-memory store keyed by `provider + 0.1° grid`; TTL **10 minutes** for full snapshots. `REDIS_URL` reserved; still uses memory until Redis client is added.
- **Geocoding:** merge ranked [`INDIA_SEED_LOCATIONS`](packages/shared/src/locations/india-seeds.ts) with Open-Meteo geocoding (`countryCode=IN`).
- **Alerts on `/v1/alerts`:** slice of snapshot; live IMD warnings pending adapter. Mock/demo alerts are clearly `source: mock` or stubbed `imd`.

## Product (upcoming)

- **Auth:** anonymous **device ID** profile sync (`GET/PUT /v1/profile/:deviceId`) — Prisma + SQLite (`DATABASE_URL`).
- **Engine location:** `packages/shared` — `buildHomeFeed()` on API and on-device when offline (cached snapshot).
- **i18n:** lightweight `useI18n()` + `en`/`hi` maps (profile `language` field); extend before adding Punjabi copy.
- **Notifications:** local only (no push server); severe/warning alerts, user opt-in in Settings.

## Personalisation (Phase 3)

- **Engine:** `packages/shared/src/engine/` — registry of insight modules, Zod-validated output.
- **Scoring:** persona lens × severity × time sensitivity; `pinTop` for active warnings.
- **Transparency:** every `InsightCard` includes `whyExplanation`.
- **Extending:** [docs/ENGINE.md](docs/ENGINE.md).

## UX

- **Design system contract:** Captured in [DESIGN.md](DESIGN.md) (`apps/mobile/src/theme/`).
- **System light/dark** via `userInterfaceStyle: automatic` and `ThemeProvider`.
- **Weather-adaptive sky hero:** `getHeroPalette()` renders an open atmospheric gradient at the top of the Today screen with contrast-verified `ink`/`inkMuted` and dynamic `StatusBar` styling across light/dark skies, avoiding full-screen washes and nested hero boxes.
- **Hairline editorial hierarchy:** Replaced uniform card mosaics with one featured verdict block followed by hairline-separated advisories, 7-day rows, metrics grid, and sunrise/sunset arc.
- **Severity** always uses colour + text/icon (tokens in `apps/mobile/src/theme/colors.ts`).
- **SVG + Reanimated v4 weather illustrations (over `lottie-react-native`):** Chosen for zero extra binary/JSON asset weight, dynamic light/dark/`onDarkSky` color adaptation, and clean Expo Go SDK 58 compatibility; animations run purely on `transform` and `opacity` layers and honor `useReducedMotion()`.
- **Frequency-gated UI motion:** Screen transitions use native `Stack` (`animation: 'fade'` under Reduce Motion), tab switches stay `animation: 'none'`, sheets support velocity-aware drag-to-dismiss (`usePanGesture`), buttons/pills use `120ms` `PressableScale` transitions, and scrolling list rows avoid layout/entering flicker.

## Assumptions

- API default port **3001** to avoid clashing with Expo web (8081) and common 3000 dev servers.
- OpenAPI UI at **`/docs`** for manual exploration during development.
- Rate limit defaults: **120 req / minute / IP** (configurable via env).
- Phase 9 — Live Open-Meteo & GPS architecture (`apps/mobile`, `apps/api`, `packages/shared`):
  - Shared Open-Meteo URL builders & snapshot mappers in `@mausam/shared` (`parseOpenMeteoIso` converts offset-free `timezone=auto` timestamps via `utc_offset_seconds`, `hourly.visibility` maps meters → `visibilityKm`, `deriveOpenMeteoAlerts` surfaces only severe threshold events).
  - `ImdWeatherProvider` now delegates to live Open-Meteo rather than serving mock weather; `MockWeatherProvider` stays isolated to explicit `WEATHER_PROVIDER=mock` in tests/offline demos.
  - Mobile uses a single deduplicated `useWeatherQuery` feeding on-device `buildHomeFeed` + alerts (eliminating 3 parallel startup requests), shows `offlineCache` immediately via `placeholderData`, and bypasses unreachable `localhost`/`10.0.2.2` URLs in favor of direct Open-Meteo HTTPS when on Expo Go `--tunnel` without `EXPO_PUBLIC_API_URL`.
  - GPS detection uses `expo-location` with foreground-only permission explanations, fast non-prompting `getLastKnownPositionAsync`, 10s-timeout `getCurrentPositionAsync`, coordinate bounds validation, native reverse geocoding, saved favourite locations, and explicit error recovery without ever faking coordinates.
