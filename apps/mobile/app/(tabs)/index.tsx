import { useState } from "react";
import { Pressable, RefreshControl, ScrollView, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { InsightCard as InsightCardModel, PersonaId } from "@mausam/shared";
import {
  AlertBanner,
  DayRow,
  DaylightArc,
  ErrorState,
  HourlyStrip,
  Icons,
  InsightCard,
  OfflineBanner,
  PersonaSwitcher,
  SectionHeader,
  Sheet,
  Skeleton,
  ThemedText,
  WeatherIllustration,
  WeatherMetricsGrid,
  type WeatherMetricItem,
} from "@/components/ui";
import { deriveWeatherMood, getHeroPalette } from "@/theme";
import { useTheme } from "@/theme/ThemeProvider";
import { useHomeFeedQuery, useWeatherQuery } from "@/hooks/useMausamQueries";
import { useLocationController } from "@/hooks/useLocationController";
import { useIsOnline } from "@/hooks/useNetworkStatus";
import { describeLocationError, describeWeatherError } from "@/lib/locationErrorMessage";
import { useActiveLocation, useProfileStore } from "@/store/profileStore";
import { useI18n } from "@/i18n";
import {
  formatCompassDirection,
  formatDayLabel,
  formatHourLabel,
  formatPrecipitation,
  formatSpeed,
  formatSunTime,
  formatTemp,
  getUvLevelKey,
  selectUpcomingHours,
} from "@/lib/weatherFormat";

export default function HomeScreen() {
  const theme = useTheme();
  const { t } = useI18n();
  const insets = useSafeAreaInsets();
  const online = useIsOnline();
  const profile = useProfileStore((s) => s.profile);
  const useGpsLocation = useProfileStore((s) => s.useGpsLocation);
  const setActivePersona = useProfileStore((s) => s.setActivePersona);
  const syncProfile = useProfileStore((s) => s.syncProfile);
  const loc = useActiveLocation();
  const {
    detecting: detectingGps,
    gpsError,
    detectAndUseCurrentLocation,
    openSettings,
  } = useLocationController({ autoSync: true });
  const {
    data: feed,
    isLoading: feedLoading,
    isError: feedError,
    error: feedQueryError,
    refetch,
    isRefetching,
  } = useHomeFeedQuery();
  const {
    data: weather,
    isLoading: weatherLoading,
    refetch: refetchWeather,
    isRefetching: weatherRefetching,
  } = useWeatherQuery();
  const [whyCard, setWhyCard] = useState<InsightCardModel | null>(null);

  const tempUnit = profile?.units.temperature ?? "celsius";
  const windUnit = profile?.units.windSpeed ?? "kmh";
  const precipUnit = profile?.units.precipitation ?? "mm";

  const mood = deriveWeatherMood(
    weather?.current.weatherCode,
    weather?.current.isDay ?? true,
    weather?.current.temperatureC,
  );
  const hero = getHeroPalette(mood, theme.scheme);
  const showStale = (weather?.fromCache ?? false) || (feed?.fromCache ?? false) || !online;
  const isInitialLoading = (feedLoading || weatherLoading) && !weather && !feed;
  const locationErrInfo = describeLocationError(gpsError, t);

  const todayDaily = weather?.daily[0];
  const dailySlice = weather?.daily.slice(0, 7) ?? [];
  const weekMinC = dailySlice.length ? Math.min(...dailySlice.map((d) => d.tempMinC)) : undefined;
  const weekMaxC = dailySlice.length ? Math.max(...dailySlice.map((d) => d.tempMaxC)) : undefined;
  const upcomingHours = weather ? selectUpcomingHours(weather.hourly, 24) : [];

  const uvValue = weather?.uvIndexCurrent ?? todayDaily?.uvIndexMax;
  const uvLevelKey = getUvLevelKey(uvValue);
  const windDir = formatCompassDirection(weather?.current.windDirectionDeg);

  const metricItems: WeatherMetricItem[] = weather
    ? [
        {
          id: "precip",
          label: t("home.precipitation"),
          value: formatPrecipitation(
            todayDaily?.precipitationSumMm ?? weather.current.precipitationMm ?? 0,
            precipUnit,
          ),
          detail:
            todayDaily?.precipitationProbabilityMaxPct !== undefined
              ? `${String(Math.round(todayDaily.precipitationProbabilityMaxPct))}% ${t("home.rainChance")}`
              : undefined,
          icon: Icons.Droplets,
        },
        {
          id: "humidity",
          label: t("home.humidity"),
          value:
            weather.current.humidityPct !== undefined
              ? `${String(Math.round(weather.current.humidityPct))}%`
              : "—",
          detail:
            weather.current.feelsLikeC !== undefined
              ? `${t("home.feelsLike")} ${formatTemp(weather.current.feelsLikeC, tempUnit)}`
              : undefined,
          icon: Icons.Thermometer,
        },
        {
          id: "wind",
          label: t("home.wind"),
          value:
            weather.current.windSpeedKmh !== undefined
              ? formatSpeed(weather.current.windSpeedKmh, windUnit)
              : "—",
          detail: windDir ? windDir : undefined,
          icon: Icons.Wind,
        },
        {
          id: "uv",
          label: t("home.uvIndex"),
          value: uvValue !== undefined ? String(Math.round(uvValue)) : "—",
          detail: uvLevelKey ? t(`uv.${uvLevelKey}`) : undefined,
          icon: Icons.Sun,
        },
      ]
    : [];

  const onPersonaChange = (id: PersonaId) => {
    setActivePersona(id);
    void syncProfile().catch(() => undefined);
  };

  const onRefresh = () => {
    void (async () => {
      if (useGpsLocation) {
        await detectAndUseCurrentLocation({ requestPermission: false, activate: true });
      }
      await Promise.all([refetch(), refetchWeather()]);
    })();
  };

  const cards = feed?.cards ?? [];
  const leadCard = cards[0];
  const secondaryCards = cards.slice(1);
  const activeAlerts = weather?.alerts ?? [];

  return (
    <>
      <StatusBar style={hero.statusBarStyle} />
      <View style={[styles.root, { backgroundColor: theme.colors.background }]}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching || weatherRefetching}
              onRefresh={onRefresh}
              tintColor={hero.ink}
            />
          }
          contentContainerStyle={styles.scrollContent}
        >
          {/* Tier 1: Full-bleed atmospheric sky hero */}
          <LinearGradient
            colors={hero.colors}
            locations={hero.locations}
            style={[
              styles.heroRegion,
              {
                paddingTop: insets.top + theme.spacing[3],
                paddingHorizontal: theme.spacing[5],
                paddingBottom: theme.spacing[5],
              },
            ]}
          >
            {/* Top bar: location selector + quiet AQI */}
            <View style={styles.topBar}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={loc?.name ?? "Select location"}
                onPress={() => {
                  router.push("/(tabs)/locations");
                }}
                style={({ pressed }) => [
                  styles.locationBtn,
                  { opacity: pressed ? 0.72 : 1 },
                ]}
              >
                {useGpsLocation ? (
                  <Icons.Navigation size={15} color={hero.ink} strokeWidth={1.9} />
                ) : (
                  <Icons.MapPin size={16} color={hero.ink} strokeWidth={1.9} />
                )}
                <View style={styles.locationTextWrap}>
                  <ThemedText
                    variant="title2"
                    numberOfLines={1}
                    style={{ color: hero.ink }}
                  >
                    {loc?.name ?? "—"}
                  </ThemedText>
                  {loc?.state ? (
                    <ThemedText
                      variant="caption"
                      numberOfLines={1}
                      style={{ color: hero.inkMuted }}
                    >
                      {loc.state}
                    </ThemedText>
                  ) : null}
                </View>
                <Icons.ChevronDown size={16} color={hero.inkMuted} strokeWidth={1.8} />
              </Pressable>

              <View style={styles.topBarActions}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t("home.refreshLocation")}
                  hitSlop={8}
                  disabled={detectingGps}
                  onPress={() => {
                    void detectAndUseCurrentLocation({ requestPermission: true, activate: true });
                  }}
                  style={({ pressed }) => [
                    styles.gpsActionBtn,
                    {
                      backgroundColor: hero.chipBg,
                      borderColor: hero.hairline,
                      borderRadius: theme.radii.pill,
                      opacity: pressed || detectingGps ? 0.65 : 1,
                    },
                  ]}
                >
                  {detectingGps ? (
                    <Icons.RefreshCw size={15} color={hero.ink} strokeWidth={1.9} />
                  ) : (
                    <Icons.LocateFixed size={15} color={hero.ink} strokeWidth={1.9} />
                  )}
                </Pressable>

                {weather?.airQuality?.aqi !== undefined ? (
                  <View
                    accessible
                    accessibilityLabel={`${t("home.aqi")} ${String(Math.round(weather.airQuality.aqi))}`}
                    style={[
                      styles.aqiPill,
                      {
                        backgroundColor: hero.chipBg,
                        borderColor: hero.hairline,
                        borderRadius: theme.radii.pill,
                      },
                    ]}
                  >
                    <ThemedText
                      variant="caption"
                      numeric
                      style={{ color: hero.ink, fontFamily: theme.fontFamily.medium }}
                    >
                      {t("home.aqi")} {String(Math.round(weather.airQuality.aqi))}
                    </ThemedText>
                  </View>
                ) : null}
              </View>
            </View>

            {/* Primary weather focal statement */}
            {isInitialLoading ? (
              <View style={{ marginTop: theme.spacing[6], gap: theme.spacing[3] }}>
                <Skeleton height={76} width="55%" />
                <Skeleton height={22} width="70%" />
                <Skeleton height={44} />
              </View>
            ) : feedError && !weather ? (
              <View style={{ marginTop: theme.spacing[4] }}>
                <ErrorState
                  title={t("home.feedError")}
                  message={describeWeatherError(feedQueryError, t)}
                  onRetry={onRefresh}
                />
              </View>
            ) : (
              <>
                {weather ? (
                  <View style={[styles.heroFocus, { marginTop: theme.spacing[5] }]}>
                    <View style={styles.heroLeft}>
                      <ThemedText
                        variant="heroTemp"
                        numeric
                        selectable
                        style={{ color: hero.ink }}
                      >
                        {formatTemp(weather.current.temperatureC, tempUnit)}
                      </ThemedText>
                      <ThemedText
                        variant="title2"
                        style={{ color: hero.ink, marginTop: theme.spacing[1] }}
                      >
                        {weather.current.conditionText}
                      </ThemedText>
                      <ThemedText
                        variant="bodySmall"
                        numeric
                        style={{ color: hero.inkMuted, marginTop: theme.spacing[1] }}
                      >
                        {[
                          todayDaily
                            ? `${t("home.high")} ${formatTemp(todayDaily.tempMaxC, tempUnit)} · ${t("home.low")} ${formatTemp(todayDaily.tempMinC, tempUnit)}`
                            : null,
                          weather.current.feelsLikeC !== undefined
                            ? `${t("home.feelsLike")} ${formatTemp(weather.current.feelsLikeC, tempUnit)}`
                            : null,
                        ]
                          .filter(Boolean)
                          .join("   ·   ")}
                      </ThemedText>
                    </View>

                    <View style={styles.heroRight}>
                      <WeatherIllustration
                        weatherCode={weather.current.weatherCode}
                        isDay={weather.current.isDay}
                        size={76}
                        onDarkSky={hero.statusBarStyle === "light"}
                      />
                    </View>
                  </View>
                ) : null}

                {feed?.heroSummary ? (
                  <View
                    style={[
                      styles.editorialSummary,
                      {
                        marginTop: theme.spacing[5],
                        paddingTop: theme.spacing[4],
                        borderTopColor: hero.hairline,
                      },
                    ]}
                  >
                    <ThemedText variant="body" style={{ color: hero.ink }}>
                      {feed.heroSummary}
                    </ThemedText>
                  </View>
                ) : null}
              </>
            )}

            {profile ? (
              <View style={{ marginTop: theme.spacing[4] }}>
                <PersonaSwitcher
                  personas={profile.personas}
                  active={profile.activePersona}
                  onChange={onPersonaChange}
                  heroPalette={hero}
                />
              </View>
            ) : null}
          </LinearGradient>

          {/* Below-sky editorial content */}
          <View
            style={[
              styles.bodyStack,
              {
                paddingHorizontal: theme.spacing[5],
                paddingTop: theme.spacing[5],
                gap: theme.spacing[7],
              },
            ]}
          >
            {showStale ? (
              <OfflineBanner
                message={
                  weather?.fetchedAt
                    ? `${t("home.cachedAt")} ${formatSunTime(weather.fetchedAt)} · ${t("home.offline")}`
                    : t("home.offline")
                }
              />
            ) : null}

            {locationErrInfo ? (
              <AlertBanner
                severity="caution"
                title={t("places.gpsSection")}
                message={locationErrInfo.message}
                onPress={() => {
                  if (locationErrInfo.canOpenSettings) {
                    void openSettings();
                  } else {
                    router.push("/(tabs)/locations");
                  }
                }}
              />
            ) : null}

            {/* Tier 2: Active weather warnings (only when present) */}
            {activeAlerts.length > 0 ? (
              <View style={{ gap: theme.spacing[2] }}>
                {activeAlerts.slice(0, 2).map((alert) => (
                  <AlertBanner
                    key={alert.id}
                    severity={alert.severity}
                    title={alert.title}
                    message={alert.description}
                    onPress={() => {
                      router.push("/(tabs)/alerts");
                    }}
                  />
                ))}
              </View>
            ) : null}

            {/* Tier 3: Hourly Forecast */}
            {upcomingHours.length > 0 ? (
              <View style={{ gap: theme.spacing[2] }}>
                <SectionHeader
                  title={t("home.hourly")}
                  trailing={
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => {
                        router.push("/(tabs)/forecast");
                      }}
                      hitSlop={10}
                      style={({ pressed }) => [{ opacity: pressed ? 0.65 : 1 }]}
                    >
                      <ThemedText variant="label" color="accent">
                        {t("home.seeForecast")}
                      </ThemedText>
                    </Pressable>
                  }
                />
                <HourlyStrip
                  unit={tempUnit}
                  hours={upcomingHours.map((h, i) => ({
                    timeLabel: formatHourLabel(h.time, i === 0, t("home.now")),
                    tempC: h.temperatureC,
                    precipPct: h.precipitationProbabilityPct,
                    weatherCode: h.weatherCode,
                    isDay: h.isDay,
                  }))}
                />
              </View>
            ) : null}

            {/* Tier 4: Personalised Insights (featured verdict + quiet grouped rows) */}
            {feedLoading ? (
              <View style={{ gap: theme.spacing[3] }}>
                <Skeleton height={116} />
                <Skeleton height={68} />
              </View>
            ) : cards.length > 0 ? (
              <View accessibilityRole="list" style={{ gap: theme.spacing[3] }}>
                <SectionHeader title={t("home.forYou")} />
                {leadCard ? (
                  <InsightCard
                    card={leadCard}
                    variant="featured"
                    onWhyPress={setWhyCard}
                    whyLabel={t("home.whySeeThis")}
                  />
                ) : null}
                {secondaryCards.length > 0 ? (
                  <View
                    style={{
                      borderTopWidth: StyleSheet.hairlineWidth,
                      borderTopColor: theme.colors.border,
                    }}
                  >
                    {secondaryCards.map((card, index) => (
                      <InsightCard
                        key={card.id}
                        card={card}
                        variant="row"
                        divider={index < secondaryCards.length - 1}
                        onWhyPress={setWhyCard}
                        whyLabel={t("home.whySeeThis")}
                      />
                    ))}
                  </View>
                ) : null}
              </View>
            ) : null}

            {/* Tier 5: 7-Day Weekly Forecast */}
            {dailySlice.length > 0 ? (
              <View style={{ gap: theme.spacing[2] }}>
                <SectionHeader title={t("home.weekly")} />
                <View
                  style={{
                    borderTopWidth: StyleSheet.hairlineWidth,
                    borderBottomWidth: StyleSheet.hairlineWidth,
                    borderColor: theme.colors.border,
                  }}
                >
                  {dailySlice.map((d, index) => (
                    <DayRow
                      key={d.date}
                      dayLabel={formatDayLabel(d.date, t("common.today"))}
                      tempMaxC={d.tempMaxC}
                      tempMinC={d.tempMinC}
                      precipPct={d.precipitationProbabilityMaxPct}
                      weatherCode={d.weatherCode}
                      unit={tempUnit}
                      weekMinC={weekMinC}
                      weekMaxC={weekMaxC}
                      divider={index < dailySlice.length - 1}
                    />
                  ))}
                </View>
              </View>
            ) : null}

            {/* Tier 6: Subordinate Atmospheric Metrics & Sunrise/Sunset */}
            {metricItems.length > 0 ? (
              <View style={{ gap: theme.spacing[2] }}>
                <SectionHeader title={t("home.details")} />
                <WeatherMetricsGrid items={metricItems} />
              </View>
            ) : null}

            {todayDaily?.sunrise || todayDaily?.sunset ? (
              <DaylightArc
                sunriseIso={todayDaily.sunrise}
                sunsetIso={todayDaily.sunset}
                sunriseLabel={t("home.sunrise")}
                sunsetLabel={t("home.sunset")}
                daylightLabel={t("home.daylight")}
              />
            ) : null}
          </View>
        </ScrollView>
      </View>

      <Sheet
        visible={whyCard !== null}
        onClose={() => {
          setWhyCard(null);
        }}
        title={whyCard ? `${t("common.why")}: ${whyCard.title}` : ""}
        closeLabel={t("common.close")}
      >
        <ThemedText variant="body" color="secondary">
          {whyCard?.whyExplanation ?? ""}
        </ThemedText>
      </Sheet>
    </>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 48,
  },
  heroRegion: {
    width: "100%",
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  topBarActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexShrink: 0,
  },
  gpsActionBtn: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: StyleSheet.hairlineWidth,
  },
  locationBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    minHeight: 48,
    flex: 1,
    minWidth: 0,
  },
  locationTextWrap: {
    flexShrink: 1,
    minWidth: 0,
  },
  aqiPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: StyleSheet.hairlineWidth,
  },
  heroFocus: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  heroLeft: {
    flex: 1,
    minWidth: 0,
  },
  heroRight: {
    alignItems: "center",
    justifyContent: "center",
    paddingLeft: 4,
  },
  editorialSummary: {
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  bodyStack: {
    width: "100%",
  },
});
