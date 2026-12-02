# Mobile UI (`@mausam/mobile`)

Expo **SDK 58** · Expo Router app with design tokens in `src/theme`, UI primitives in `src/components/ui`, and visual decisions captured in [`DESIGN.md`](../../DESIGN.md).

## Monorepo (`@mausam/shared`)

- Import `@mausam/shared` from the workspace package (built `dist/`). Run `pnpm --filter @mausam/shared build` after shared changes (also runs on `pnpm install` via `prepare`).
- **Do not** add `tsconfig` `paths` that point `@mausam/shared` at `packages/shared/src` — Metro will bundle TypeScript source and break on `.js` import specifiers (web and native).
- Metro: `apps/mobile/metro.config.js` watches the repo root and maps `@mausam/shared` to the package directory (resolves via `package.json` → `dist/`).

## Startup & Bundle Notes

- **Fonts:** `app/_layout.tsx` imports only the 5 used weights (`300Light`, `400Regular`, `500Medium`, `600SemiBold`, `700Bold`) via direct subpaths of `@expo-google-fonts/plus-jakarta-sans` with `expo-font`'s `useFonts`, avoiding bundling all 14 `.ttf` files.
- **Icons:** UI icons are imported from `lucide-react-native/icons/<name>` via `src/components/ui/icons.ts` and `src/lib/weatherFormat.ts` rather than the root barrel.
- **Babel:** `apps/mobile/babel.config.js` uses `babel-preset-expo` alone (`react-native-worklets/plugin` is already injected automatically by `babel-preset-expo` v58).
- **Hydration gate:** `app/index.tsx` waits for Zustand `AsyncStorage` hydration (`useProfileStore.persist.hasHydrated()` / `onFinishHydration`) before redirecting to `/(tabs)` or `/onboarding`.

## Web

```bash
cd apps/mobile && pnpm web
# http://localhost:8081 — gallery at /dev/gallery
```

Requires `react-native-web` (included). Use **`w`** in the Expo CLI or `pnpm web`.

## Run on a physical phone (Expo Go)

| Network                                  | How to connect                                                                                                                                                                                                                                |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Same Wi‑Fi as your PC**                | `cd apps/mobile && pnpm start` — scan QR or open the `exp://<LAN-IP>:8081` URL.                                                                                                                                                               |
| **Mobile data only** (not on home Wi‑Fi) | LAN URLs **will not work**. From `apps/mobile`: `pnpm start:tunnel` (uses ngrok; `@expo/ngrok` is a dev dependency). Scan the QR or open the `exp://…` link Expo prints. Alternatively `npx expo login` then `pnpm exec expo start --tunnel`. |

If Expo Go spins forever on a loader, reload after Metro finishes (`r` in the terminal). The app no longer waits on custom fonts before showing UI.

Persistence uses **AsyncStorage** (Expo Go–compatible). We do not use `react-native-mmkv` in the default app path because MMKV v4 requires native Nitro modules not present in Expo Go.

## Live Weather & GPS Architecture (Phase 9)

- **Service layer (zero network or GPS logic in UI screens):**
  - `src/services/openMeteoClient.ts` builds Open-Meteo forecast, air-quality (`us_aqi`, `pm2_5`, `pm10`), and global geocoding requests using `@mausam/shared` mappers (`parseOpenMeteoIso`, `visibilityKm`, `deriveOpenMeteoAlerts`), coordinate validation, and explicit typed error classification (`INVALID_COORDINATES`, `NETWORK_ERROR`, `TIMEOUT`, `UPSTREAM_ERROR`).
  - `src/services/weatherService.ts` deduplicates concurrent in-flight weather and search requests, prefers the Fastify `/v1` API when reachable on LAN/web/`EXPO_PUBLIC_API_URL`, and automatically uses direct Open-Meteo HTTPS when running over Expo Go `--tunnel` without `EXPO_PUBLIC_API_URL` (avoiding dead `localhost`/`10.0.2.2` waits).
  - `src/services/locationService.ts` integrates `expo-location` with `hasServicesEnabledAsync()`, foreground permission status & prompts (`locationWhenInUsePermission` in `app.json`), fast non-prompting `getLastKnownPositionAsync()` startup lookup, live `getCurrentPositionAsync()` (10s timeout + in-flight deduplication), native reverse geocoding (`reverseGeocodeAsync`), and explicit errors for denied/blocked permissions, disabled GPS services, timeouts, invalid coordinates, and unavailable hardware.
- **Single-request cache-first query pipeline (`src/hooks/useMausamQueries.ts`):**
  - `useWeatherQuery()` immediately supplies `offlineCache` data (`placeholderData` seeded from synchronous session cache + AsyncStorage) while fetching live data, updates persistent cache (`weather:<locationId>` + `weather:last`), and preserves cached weather with a stale indicator if offline.
  - `useHomeFeedQuery()` (`buildHomeFeed`) and `useAlertsQuery()` derive from `useWeatherQuery()` in memory, eliminating duplicate `/v1/feed` and `/v1/alerts` HTTP requests.
- **GPS controller & favourites (`src/hooks/useLocationController.ts`, `src/store/profileStore.ts`):**
  - Separates active detected GPS location (`gpsLocation` + `useGpsLocation`) from saved favourite places (`profile.locations`), supporting onboarding GPS setup, fast last-known resume, one-tap GPS refresh on Today/Places, favourite bookmarking (`toggleSavedLocation`), and clean error recovery including system Settings links.

## Offline & language (Phase 6)

- Cached weather + feed; on-device `buildHomeFeed` when the API is down.
- **Settings → Language**: English / हिंदी (`src/i18n`).
- **Settings → Severe weather alerts**: local notifications (native only).

## App screens

After onboarding, five tabs:

- **Today (`index`)** — Full-bleed condition-aware sky hero (`72pt` Light temperature, animated Reanimated + SVG `WeatherIllustration` respecting Reduce Motion, `H/L` & feels-like, quick GPS refresh & indicator, persona summary, vector `PersonaSwitcher`), conditional active alert banners, cached-status notice when offline, future-filtered hourly timeline, featured lead persona insight + hairline advisory rows, 7-day forecast rows, 2-column atmospheric details grid, and `DaylightArc` sunrise/sunset progress.
- **Forecast (`forecast`)** — Upcoming 24-hour strip, hourly temperature trend `Sparkline`, and 7-day range table.
- **Alerts (`alerts`)** — Active severe/warning cards with recommended actions or calm empty state.
- **Places (`locations`)** — Live Current GPS Location panel (permission rationale, last-known/live status, refresh & Open Settings recovery), Open-Meteo city search with favourite bookmarking (`Star`), and saved favourite location switching/removal.
- **Settings (`settings`)** — Language, temperature units, local alert toggle, diagnostics, and `__DEV__`-only `/dev/gallery` link.

```bash
pnpm dev:api    # optional when running local Fastify API (Expo tunnel falls back to Open-Meteo HTTPS)
pnpm start      # set EXPO_PUBLIC_API_URL to your LAN IP to route mobile traffic through Fastify
cp apps/mobile/.env.example apps/mobile/.env
```

## Preview components

Route: **`/dev/gallery`** (linked from Settings in `__DEV__` builds) — previews typography, atmospheric glyphs, controls, gauges, sparklines, hourly/weekly views, metrics grid, daylight arc, empty/error states, and the `"Why am I seeing this?"` sheet.

## Component map

| Component                    | Purpose                                                                                               |
| ---------------------------- | ----------------------------------------------------------------------------------------------------- |
| `Screen`                     | Safe area + optional scroll container                                                                 |
| `ThemedText` / `ScreenTitle` | Typography ramp (`heroTemp`–`micro`) + `tabular-nums` (`numeric`)                                     |
| `Card`                       | Hairline-bordered surface container                                                                   |
| `Pill` / `Chip`              | Selection chips (`44pt+` min height)                                                                  |
| `Button` / `IconButton`      | Actions with haptics (`48dp` min touch target)                                                        |
| `SegmentedControl`           | Tabular switches for units / language                                                                 |
| `Sheet`                      | Accessible bottom sheet modal with safe-area padding                                                  |
| `Skeleton` / `SkeletonBlock` | Loading placeholders (honors `useReducedMotion()`)                                                    |
| `EmptyState` / `ErrorState`  | Zero-data and recoverable error views                                                                 |
| `Badge` / `AlertBanner`      | WCAG AA severity indicators with icon + text                                                          |
| `ListRow`                    | Hairline-separated settings & place rows                                                              |
| `Toggle`                     | Native `Switch`-backed accessible toggle row                                                          |
| `Gauge`                      | Minimalist semi-circular score arc                                                                    |
| `Sparkline`                  | Tonal area temperature trend SVG                                                                      |
| `HourlyStrip`                | Open horizontal hourly timeline                                                                       |
| `DayRow`                     | Responsive 7-day range bar row                                                                        |
| `DaylightArc`                | Sunrise/sunset ecliptic arc & day length                                                              |
| `WeatherIllustration`        | Multi-layer Reanimated SVG glyphs for Sunny, Partly Cloudy, Cloudy, Rain, Thunderstorm, Snow, and Fog |
| `PressableScale`             | UI-thread `120ms` CSS-transition press feedback surface (Reduced-Motion safe)                         |
| `WeatherMetricsGrid`         | 2-column hairline grid (precipitation, humidity, wind, UV)                                            |
| `InsightCard`                | `featured` lead verdict + quiet `row` advisories + why affordance                                     |
| `PersonaSwitcher`            | Horizontal persona lens with vector icons (no emojis)                                                 |
| `SearchInput`                | Accessible search field with `borderStrong` outline & clear action                                    |
| `SectionHeader`              | Consistent sentence-case section header + trailing action                                             |
| `OfflineBanner`              | Inline stale/offline indicator banner                                                                 |
| `icons`                      | Direct subpath Lucide icon exports & `PERSONA_ICONS`                                                  |

Import from `@/components/ui` (barrel).

## Accessibility & Contrast

- Minimum **48dp** touch targets (`minTouchTarget` token) across buttons and interactive rows (`44pt+` on compact pills)
- `getHeroPalette()` flips hero foreground ink and `StatusBar` style automatically for dark skies (`storm`, `clear_night`, dark mode)
- Severity always pairs icon + text (`getSeverityStyles`) and meets WCAG AA contrast across light/dark
- All weather numbers support `tabular-nums`; `Skeleton` respects system Reduce Motion

## Motion & Weather Illustrations

- **Libraries:** Uses `react-native-svg` (`15.16.0`), `react-native-reanimated` (`4.7.1`), `react-native-worklets` (`0.13.0`), `react-native-gesture-handler` (`~3.3.0`), and native `expo-router` / `react-native-screens` transitions — all compatible with Expo SDK 58 and Expo Go without extra animation binaries or large Lottie JSON assets.
- **Weather glyphs (`WeatherIllustration` + `weatherCondition.ts`):** Maps real Open-Meteo WMO codes to 7 distinct condition sets (`clear` day/night, `partly_cloudy`, `cloudy`, `rain`/drizzle, `thunderstorm`, `snow`, `fog`) animated on the UI thread with staggered drop/flake loops, cloud drift, solar glow/ray rotation, mist ribbons, and lightning flash pulse — gated with `useReducedMotion()` and unique per-instance `<Defs>` IDs.
- **Transitions & interactions:** Native `Stack` screen transitions (`animation: reducedMotion ? 'fade' : 'default'`), instant peer tab switches (`animation: 'none'`), velocity-aware drag-to-dismiss `Sheet` (`usePanGesture` + `withSpring`), measured glide indicator in `SegmentedControl`, and `120ms` `PressableScale` feedback on action buttons/chips/pills (leaving scrolling list rows stationary).

Unit tests (`weatherFormat`, `weatherCondition`, `i18n`, `weatherGradients`, `offlineCache`, `profileStore`, `api`, `weatherService`, `locationService`) run via `vitest`.
