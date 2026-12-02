# Mausam (IMD)

Personalised weather homepage for India — Problem Statement **26076**. Different personas (runner, farmer, parent, traveller, general) see ranked insight cards on the home feed.

## Monorepo layout

```
apps/mobile     React Native (Expo Router) client
apps/api        Fastify REST API (/v1)
packages/shared Zod schemas, personas, location seeds, personalisation engine
docs/           Architecture and API reference (kept in sync each phase)
```

## Prerequisites

- Node.js **20+**
- pnpm **9+** (`npm install -g pnpm`)

## Setup

```bash
pnpm install
pnpm build   # builds @mausam/shared
cp apps/api/.env.example apps/api/.env
```

## Development

```bash
pnpm dev          # API + Expo in parallel
pnpm dev:api      # http://localhost:3001 — see /docs for OpenAPI UI
pnpm dev:mobile   # Expo dev server
pnpm start        # same as dev:mobile (from repo root)
pnpm web          # Expo web → http://localhost:8081
```

### Try the API (Phase 2)

```bash
# Mock provider (offline, deterministic)
WEATHER_PROVIDER=mock pnpm dev:api

curl -s "http://localhost:3001/v1/locations/search?q=delhi" | head
curl -s "http://localhost:3001/v1/weather?lat=28.61&lon=77.21&name=Delhi" | head
```

Use `WEATHER_PROVIDER=openmeteo` in `.env` for live Open-Meteo forecasts (default).

## Quality

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm demo:feed   # same fixture weather → 4 persona homepages
pnpm demo        # smoke: feed terminal + API curls (API must be running)
pnpm ci:local    # build, typecheck, lint, test
```

See **[docs/DEMO.md](./docs/DEMO.md)** for the 5-minute evaluator walkthrough.

## Documentation

| Doc                                            | Contents                                   |
| ---------------------------------------------- | ------------------------------------------ |
| [docs/DEMO.md](./docs/DEMO.md)                 | Evaluator demo script                      |
| [docs/PHASES.md](./docs/PHASES.md)             | Phase-by-phase delivery log                |
| [docs/ENGINE.md](./docs/ENGINE.md)             | Personalisation engine guide               |
| [docs/MOBILE.md](./docs/MOBILE.md)             | Mobile UI components + gallery             |
| [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) | Data flow, package roles, doc index        |
| [docs/API.md](./docs/API.md)                   | REST v1 endpoints, errors, env vars        |
| [DESIGN.md](./DESIGN.md)                       | Mobile design system, tokens, and UX rules |
| [DECISIONS.md](./DECISIONS.md)                 | Engineering and product defaults           |

## Phase status

| Phase | Status | Scope                                                                                                                                                |
| ----- | ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| **1** | Done   | Monorepo, shared schemas/personas, theme tokens, lint/CI                                                                                             |
| **2** | Done   | Weather providers, cache, `/v1/weather`, `/v1/alerts`, `/v1/locations/search`                                                                        |
| **3** | Done   | Personalisation engine, `POST /v1/feed`, `pnpm demo:feed`                                                                                            |
| **4** | Done   | UI library + `/dev/gallery` ([MOBILE.md](./docs/MOBILE.md))                                                                                          |
| **5** | Done   | Onboarding, tab screens, profile API, live feed ([MOBILE.md](./docs/MOBILE.md))                                                                      |
| **6** | Done   | Offline feed, EN/HI i18n, alert notifications ([MOBILE.md](./docs/MOBILE.md))                                                                        |
| **7** | Done   | Demo script, a11y polish, CI hardening ([DEMO.md](./docs/DEMO.md))                                                                                   |
| **8** | Done   | Atmospheric editorial UI redesign, [DESIGN.md](./DESIGN.md), startup font/icon optimization ([MOBILE.md](./docs/MOBILE.md))                          |
| **9** | Done   | Live Open-Meteo weather & AQI, fast last-known + live GPS (`expo-location`), saved favourites, tunnel HTTPS fallback ([MOBILE.md](./docs/MOBILE.md)) |

## Architecture

```mermaid
flowchart LR
  Mobile[Expo App + GPS] --> API[Fastify API]
  Mobile -. Tunnel / Offline API fallback .-> OpenMeteo[Open-Meteo]
  API --> Engine[Personalisation Engine]
  API --> Provider[WeatherProvider]
  Provider --> OpenMeteo
  Engine --> Shared[@mausam/shared]
  Mobile --> Shared
```
