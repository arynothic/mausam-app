# Design

Read: Atmospheric, editorial weather companion for Indian commuters, runners, farmers, parents, and travellers, glanced at outdoors and on the move, on iOS, Android, and Web.
Platforms: iOS, Android, Web (Expo SDK 58 / Expo Go), compact 320–440pt portrait primary, English (`en`) and Hindi (`hi`) locales.
Dials: variance 6 · motion 3 · density 5
Signature: Full-bleed condition-reactive sky hero pairing a `72pt` Light tabular temperature, multi-tone vector atmospheric glyph (`WeatherIllustration`), and a single-line persona verdict over open sky space, balanced below by hairline-separated forecast timelines and a horizon sunrise/sunset arc (`DaylightArc`).

## Color roles

- `background`: `#F6F4EF` / `#0E1116`
- `surface`: `#FFFFFF` / `#161B22`
- `surfaceSubtle`: `#F1EFE9` / `#1A2029`
- `surfaceMuted`: `#ECEAE2` / `#212832`
- `text`: `#141513` (`16.67:1` on bg) / `#F3F5F7` (`17.30:1` on bg)
- `textSecondary`: `#4D4F4A` (`7.54:1` on bg) / `#B3BCC7` (`9.85:1` on bg)
- `textTertiary`: `#61625B` (`5.61:1` on bg, `6.16:1` on surface) / `#8A95A5` (`6.23:1` on bg, `5.70:1` on surface)
- `border` / `borderStrong`: `#D6D4CB` / `#8E8D84` (`3.34:1` on surface) in light; `#28303D` / `#677387` (`3.61:1` on surface) in dark
- `accent` / `onAccent`: `#1B5E63` (`7.43:1` on surface) with `#FFFFFF` / `#68C1C4` (`8.25:1` on surface) with `#0C1A1C` (`8.49:1`)
- `heroPalette` (`getHeroPalette`): flips `ink`/`inkMuted` to `#F4F7FA` / `#D2DBE8` and `statusBarStyle` to `"light"` on `storm`, `clear_night`, and all dark-mode skies (`>= 5.18:1` across all gradient stops)
- `severity` (always paired with icon + text label): `info` `#1B5E63` on `#DCECEB` / `#7CD1D4` on `#143033`; `good` `#1F5C3F` on `#DCF2E4` / `#7EE0A8` on `#123222`; `caution` `#784900` on `#FEF3C7` / `#FCD34D` on `#382407`; `warning` `#9A3412` on `#FFEDD5` / `#FDBA74` on `#3B1908`; `severe` `#991B1B` on `#FEE2E2` / `#FCA5A5` on `#3D1014`

## Type roles

Primary face: Plus Jakarta Sans (`300Light`, `400Regular`, `500Medium`, `600SemiBold`, `700Bold`, deep-imported by weight in `app/_layout.tsx`), `tabular-nums` (`numeric`) on all temperatures, times, wind speeds, UV, and gauges:

- `heroTemp`: `72 / 76 / 300Light` (`-2.8` tracking)
- `display`: `44 / 48 / 400Regular` (`-1.4` tracking)
- `title1`: `28 / 34 / 600SemiBold` (`-0.6` tracking)
- `title2`: `21 / 26 / 600SemiBold` (`-0.3` tracking)
- `title3`: `17 / 23 / 600SemiBold` (`-0.15` tracking)
- `body`: `16 / 23 / 400Regular`
- `bodySmall`: `14 / 20 / 400Regular`
- `label`: `13 / 18 / 500Medium` (`0.1` tracking)
- `caption`: `12 / 16 / 400Regular` (`0.15` tracking)
- `micro`: `11 / 14 / 500Medium` (`0.2` tracking)

## Spacing / radius / elevation

- Spacing: 4pt base (`0, 4, 8, 12, 16, 20, 24, 28, 32, 36, 40, 48, 64`), screen horizontal padding `20`, `minTouchTarget: 48`
- Radius (`borderCurve: "continuous"`): `xs: 6`, `sm: 10`, `md: 14`, `lg: 18`, `xl/xxl: 24`, `pill: 999`
- Elevation: hairline borders + whitespace first; light mode uses subtle `sm`/`md` `#141513` shadows (`0.04–0.06` opacity), dark mode uses `none` (tonal surface steps only)

## Motion

- Calm, functional timing (`instant: 120ms`, `fast: 180ms`, `normal: 260ms`, `slow: 380ms`; utility spring `damping: 24, stiffness: 280`).
- Reduced motion: `Skeleton` checks `useReducedMotion()` and stops repeating opacity animation, holding a static placeholder.

## Voice

- Adjectives: calm, direct, practical.
- Used: plain meteorological terms, concrete windows (`"6:30 AM"`, `"14 km/h NW"`), clear recovery actions.
- Avoided: promotional filler, exclamation marks in advisories, emojis in UI controls/navigation, tracked all-caps eyebrow labels.

## House rules

- Keep a single elevated featured `InsightCard` at the top of the Home advisory section (`variant="featured"`) to anchor the active persona verdict above hairline-separated advisory rows.
- Keep `weatherGradients` and `weatherGradientsDark` 3-stop structures exported alongside `getHeroPalette` for existing theme unit test compatibility and smooth top-to-horizon sky transitions.
- Import Lucide icons exclusively via `lucide-react-native/icons/<name>` (centralized in `src/components/ui/icons.ts`) and font weights via direct subpath imports to keep Expo Go startup fast.
