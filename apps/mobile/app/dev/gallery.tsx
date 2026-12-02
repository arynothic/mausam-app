import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { Link } from "expo-router";
import {
  buildHomeFeed,
  FIXTURE_NOW,
  FIXTURE_SNAPSHOT,
  profileFor,
  type InsightCard as InsightCardModel,
  type PersonaId,
} from "@mausam/shared";
import {
  AlertBanner,
  Badge,
  Button,
  DayRow,
  DaylightArc,
  EmptyState,
  ErrorState,
  GallerySection,
  Gauge,
  HourlyStrip,
  IconButton,
  Icons,
  InsightCard,
  ListRow,
  PersonaSwitcher,
  Pill,
  Screen,
  ScreenTitle,
  SearchInput,
  SectionHeader,
  SegmentedControl,
  Sheet,
  SkeletonBlock,
  Sparkline,
  ThemedText,
  Toggle,
  WeatherIllustration,
  WeatherMetricsGrid,
} from "@/components/ui";
import { useTheme } from "@/theme/ThemeProvider";

const demoFeed = buildHomeFeed(FIXTURE_SNAPSHOT, profileFor("runner"), { now: FIXTURE_NOW });
const sampleCard: InsightCardModel = demoFeed.cards[0] ?? {
  id: "sample",
  type: "run_suitability",
  personas: ["runner"],
  title: "Run suitability",
  headline: "Great conditions for a run today.",
  severity: "good",
  score: 80,
  data: { score: 82 },
  whyExplanation: "Demo card for the gallery.",
};

export default function DevGalleryScreen() {
  const theme = useTheme();
  const [persona, setPersona] = useState<PersonaId>("runner");
  const [units, setUnits] = useState<"c" | "f">("c");
  const [notifications, setNotifications] = useState(true);
  const [whyOpen, setWhyOpen] = useState(false);
  const [whyCard, setWhyCard] = useState<InsightCardModel | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <Screen scroll>
      <Link href="/" asChild>
        <ThemedText color="accent" accessibilityRole="link">
          ← Home
        </ThemedText>
      </Link>
      <ScreenTitle style={{ marginTop: theme.spacing[4] }}>Design system</ScreenTitle>
      <ThemedText color="secondary" style={{ marginTop: theme.spacing[2] }}>
        Mausam editorial weather primitives — WCAG AA contrast, 48dp touch targets, tabular numerals.
      </ThemedText>

      <GallerySection title="Atmospheric glyphs (WMO conditions)">
        <View style={{ flexDirection: "row", gap: theme.spacing[4], flexWrap: "wrap" }}>
          {[
            { label: "Sunny", code: 0, isDay: true },
            { label: "Clear night", code: 0, isDay: false },
            { label: "Partly cloudy", code: 2, isDay: true },
            { label: "Cloudy", code: 3, isDay: true },
            { label: "Rain", code: 61, isDay: true },
            { label: "Thunderstorm", code: 95, isDay: true },
            { label: "Snow", code: 73, isDay: true },
            { label: "Fog", code: 45, isDay: true },
          ].map((item) => (
            <View
              key={item.label}
              style={{ alignItems: "center", width: 76, gap: theme.spacing[1] }}
            >
              <WeatherIllustration weatherCode={item.code} isDay={item.isDay} size={56} />
              <ThemedText variant="micro" color="secondary" style={{ textAlign: "center" }}>
                {item.label}
              </ThemedText>
            </View>
          ))}
        </View>
      </GallerySection>

      <GallerySection title="Actions">
        <Button label="Primary action" onPress={() => undefined} />
        <Button label="Secondary" variant="secondary" onPress={() => undefined} />
        <View style={{ flexDirection: "row", gap: theme.spacing[2], alignItems: "center" }}>
          <IconButton icon={Icons.Settings} accessibilityLabel="Settings" onPress={() => undefined} />
          <Pill label="Selected" selected />
          <Pill label="Unselected" />
        </View>
      </GallerySection>

      <GallerySection title="Controls">
        <SearchInput
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search Indian city…"
        />
        <SegmentedControl
          options={[
            { value: "c", label: "°C" },
            { value: "f", label: "°F" },
          ]}
          value={units}
          onChange={setUnits}
        />
        <Toggle
          label="Severe weather alerts"
          value={notifications}
          onValueChange={setNotifications}
        />
        <PersonaSwitcher
          personas={["general", "runner", "farmer", "parent", "traveller"]}
          active={persona}
          onChange={setPersona}
        />
      </GallerySection>

      <GallerySection title="Weather telemetry">
        <Gauge value={78} label="Run score" />
        <Sparkline values={[22, 24, 27, 30, 31, 28, 25]} accessibilityLabel="Temperature trend" />
        <HourlyStrip
          hours={[
            { timeLabel: "Now", tempC: 28, precipPct: 10, weatherCode: 2 },
            { timeLabel: "1 PM", tempC: 30, precipPct: 15, weatherCode: 1 },
            { timeLabel: "2 PM", tempC: 31, precipPct: 45, weatherCode: 61 },
          ]}
        />
        <View
          style={{
            borderTopWidth: StyleSheet.hairlineWidth,
            borderBottomWidth: StyleSheet.hairlineWidth,
            borderColor: theme.colors.border,
          }}
        >
          <DayRow dayLabel="Today" tempMinC={24} tempMaxC={34} precipPct={60} weatherCode={61} divider />
          <DayRow dayLabel="Thu" tempMinC={25} tempMaxC={33} precipPct={10} weatherCode={1} />
        </View>
        <WeatherMetricsGrid
          items={[
            { id: "p", label: "Precipitation", value: "6 mm", detail: "60% chance", icon: Icons.Droplets },
            { id: "h", label: "Humidity", value: "62%", detail: "Feels like 31°", icon: Icons.Thermometer },
            { id: "w", label: "Wind", value: "14 km/h", detail: "NW", icon: Icons.Wind },
            { id: "u", label: "UV index", value: "6", detail: "High", icon: Icons.Sun },
          ]}
        />
        <DaylightArc
          sunriseIso="2026-12-03T01:25:00.000Z"
          sunsetIso="2026-12-03T11:55:00.000Z"
          sunriseLabel="Sunrise"
          sunsetLabel="Sunset"
        />
      </GallerySection>

      <GallerySection title="Feedback & advisories">
        <Badge label="Moderate AQI" severity="caution" />
        <AlertBanner
          title="Thunderstorm watch"
          message="Demo alert — stay indoors if thunder is audible."
          severity="warning"
        />
        <InsightCard
          card={sampleCard}
          variant="featured"
          onWhyPress={(c) => {
            setWhyCard(c);
            setWhyOpen(true);
          }}
        />
        <InsightCard
          card={sampleCard}
          variant="row"
          onWhyPress={(c) => {
            setWhyCard(c);
            setWhyOpen(true);
          }}
        />
        <SkeletonBlock lines={2} />
        <EmptyState actionLabel="Enable location" onAction={() => undefined} />
        <ErrorState onRetry={() => undefined} />
      </GallerySection>

      <GallerySection title="Lists">
        <SectionHeader title="Section header" />
        <View
          style={{
            borderTopWidth: StyleSheet.hairlineWidth,
            borderBottomWidth: StyleSheet.hairlineWidth,
            borderColor: theme.colors.border,
          }}
        >
          <ListRow title="Saved places" subtitle="Delhi, Mumbai" onPress={() => undefined} divider />
          <ListRow title="Units" trailing={<ThemedText color="secondary">°C</ThemedText>} />
        </View>
      </GallerySection>

      <Sheet
        visible={whyOpen}
        onClose={() => {
          setWhyOpen(false);
        }}
        title="Why am I seeing this?"
      >
        <ThemedText variant="body" color="secondary">
          {whyCard?.whyExplanation ?? ""}
        </ThemedText>
      </Sheet>
    </Screen>
  );
}
