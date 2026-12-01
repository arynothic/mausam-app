#!/usr/bin/env bash
# Mausam — evaluator smoke demo (Problem Statement 26076)
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

API="${MAUSAM_API_URL:-http://localhost:3001}"
echo "=== Mausam demo ==="
echo ""

echo "1) Personalisation engine (terminal, offline)…"
pnpm demo:feed
echo ""

echo "2) API health at $API …"
if ! curl -sf "$API/health" >/dev/null; then
  echo "   API not reachable. In another terminal run:"
  echo "   WEATHER_PROVIDER=mock pnpm dev:api"
  exit 1
fi
curl -s "$API/health" | head -c 200
echo ""
echo ""

echo "3) Weather snapshot (mock/openmeteo)…"
curl -s "$API/v1/weather?lat=28.61&lon=77.21&name=Delhi" | head -c 400
echo "…"
echo ""

echo "4) Persona feed (runner)…"
curl -s -X POST "$API/v1/feed" \
  -H "Content-Type: application/json" \
  -d '{"profile":{"deviceId":"demo-script","personas":["runner","general"],"activePersona":"runner","locations":[{"id":"in-delhi","name":"New Delhi","country":"IN","point":{"lat":28.6139,"lon":77.209}}],"primaryLocationId":"in-delhi","units":{"temperature":"celsius","windSpeed":"kmh","precipitation":"mm"},"sensitivities":{"asthma":false,"heatSensitive":false},"language":"en","cardVisibility":{"hiddenCardIds":[],"pinnedCardIds":[]}}}' \
  | head -c 500
echo "…"
echo ""

echo "5) Mobile app"
echo "   pnpm dev:api   # if not already running"
echo "   pnpm start     # Expo Go / simulator — complete onboarding, switch persona on Home"
echo "   pnpm web       # browser at http://localhost:8081"
echo ""
echo "Done."
