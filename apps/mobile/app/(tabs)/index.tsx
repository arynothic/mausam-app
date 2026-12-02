import { useEffect, useState } from "react";
import { ActivityIndicator, LayoutAnimation, Platform, Pressable, RefreshControl, StyleSheet, UIManager, View } from "react-native";
import { router } from "expo-router";
import { useQueryClient } from "@tanstack/react-query";
import { LinearGradient } from "expo-linear-gradient";
import { Droplets, LocateFixed, MapPin, Thermometer, Wind } from "lucide-react-native";
import type { InsightCard as InsightCardModel, PersonaId } from "@mausam/shared";
import {
  Screen,
  ScreenTitle,
  ThemedText,
  InsightCard,
  PersonaSwitcher,
  SectionHeader,
  Sheet,
  Skeleton,
  ErrorState,
  OfflineBanner,
} from "@/components/ui";
import { useTheme } from "@/theme/ThemeProvider";
import { deriveWeatherMood, getWeatherGradient } from "@/theme";
import { useHomeFeedQuery, useWeatherQuery } from "@/hooks/useMausamQueries";
import { useLiveLocation } from "@/hooks/useLiveLocation";
import { useActiveLocation, useProfileStore } from "@/store/profileStore";
import { useI18n } from "@/i18n";
import { useIsOnline } from "@/hooks/useNetworkStatus";
import { formatCoordinates, LIVE_LOCATION_ID } from "@/lib/location";
import { formatSpeed, formatTemp, getWeatherIcon } from "@/lib/weatherFormat";

export default function HomeScreen() {
  const theme = useTheme();
  const { t } = useI18n();
  const online = useIsOnline();
  const queryClient = useQueryClient();
  const profile = useProfileStore((s) => s.profile);
  const setActivePersona = useProfileStore((s) => s.setActivePersona);
  const syncProfile = useProfileStore((s) => s.syncProfile);
  const loc = useActiveLocation();
  const { data: feed, isLoading, isError, refetch, isRefetching } = useHomeFeedQuery();
  const { data: weather, refetch: refetchWeather } = useWeatherQuery();
  const { locate, locating, error: liveError } = useLiveLocation();
  const [whyCard, setWhyCard] = useState<InsightCardModel | null>(null);

  const isLiveLocation = loc?.id === LIVE_LOCATION_ID;

  const tempUnit = profile?.units.temperature ?? "celsius";
  const windUnit = profile?.units.windSpeed ?? "kmh";
  const mood = deriveWeatherMood(
    weather?.current.weatherCode,
    weather?.current.isDay ?? true,
    weather?.current.temperatureC,
  );
  const gradient = getWeatherGradient(mood, theme.scheme);
  const showStale = Boolean(feed?.fromCache) || !online;
  const WeatherIcon = getWeatherIcon(weather?.current.weatherCode, weather?.current.isDay ?? true);

  useEffect(() => {
    if (Platform.OS === "android" && UIManager.setLayoutAnimationEnabledExperimental) {
      UIManager.setLayoutAnimationEnabledExperimental(true);
    }
  }, []);

  useEffect(() => {
    if (feed?.generatedAt) {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    }
  }, [feed?.generatedAt, feed?.activePersona]);

  const onPersonaChange = (id: PersonaId) => {
    setActivePersona(id);
    void syncProfile().then(() =>
      queryClient.invalidateQueries({ queryKey: ["feed"] }),
    );
  };

  const onRefresh = () => {
    void Promise.all([refetch(), refetchWeather()]);
  };

  return (
    <>
      <Screen
        scroll
        scrollProps={{
          refreshControl: (
            <RefreshControl refreshing={isRefetching} onRefresh={onRefresh} />
          ),
        }}
        header={
          <View
            style={{
              paddingHorizontal: theme.spacing[5],
              paddingTop: theme.spacing[2],
              paddingBottom: theme.spacing[1],
            }}
          >
            <View style={styles.headerTop}>
              <ScreenTitle>{t("home.title")}</ScreenTitle>
              <View style={styles.locActions}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={loc?.name ?? "Select location"}
                  onPress={() => {
                    router.push("/(tabs)/locations");
                  }}
                  style={({ pressed }) => [
                    styles.locChip,
                    {
                      backgroundColor: theme.colors.surface,
                      borderColor: isLiveLocation ? theme.colors.accent : theme.colors.border,
                      borderRadius: theme.radii.pill,
                      paddingHorizontal: theme.spacing[3],
                      paddingVertical: 6,
                      opacity: pressed ? 0.75 : 1,
                    },
                  ]}
                >
                  {isLiveLocation ? (
                    <LocateFixed size={14} color={theme.colors.accent} strokeWidth={2} />
                  ) : (
                    <MapPin size={14} color={theme.colors.accent} strokeWidth={2} />
                  )}
                  <ThemedText variant="label" numberOfLines={1}>
                    {loc?.name ?? "—"}
                  </ThemedText>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t("home.useLiveLocation")}
                  disabled={locating}
                  onPress={() => {
                    void locate();
                  }}
                  style={({ pressed }) => [
                    styles.gpsButton,
                    {
                      backgroundColor: isLiveLocation ? theme.colors.accentMuted : theme.colors.surface,
                      borderColor: isLiveLocation ? theme.colors.accent : theme.colors.border,
                      borderRadius: theme.radii.pill,
                      opacity: pressed ? 0.75 : 1,
                    },
                  ]}
                >
                  {locating ? (
                    <ActivityIndicator size="small" color={theme.colors.accent} />
                  ) : (
                    <LocateFixed size={15} color={theme.colors.accent} strokeWidth={2} />
                  )}
                </Pressable>
              </View>
            </View>
            {profile ? (
              <PersonaSwitcher
                personas={profile.personas}
                active={profile.activePersona}
                onChange={onPersonaChange}
              />
            ) : null}
          </View>
        }
      >
        {showStale ? <OfflineBanner message={t("home.offline")} /> : null}
        {liveError ? (
          <ThemedText
            variant="bodySmall"
            style={{
              color: theme.colors.severity.severe.fg,
              marginBottom: theme.spacing[3],
            }}
          >
            {liveError}
          </ThemedText>
        ) : null}

        <LinearGradient
          colors={gradient.colors}
          locations={gradient.locations}
          style={[
            styles.heroCard,
            theme.elevation.sm,
            {
              borderRadius: theme.radii.xxl,
              borderColor: theme.colors.border,
              padding: theme.spacing[5],
              marginBottom: theme.spacing[5],
            },
          ]}
        >
          {isLoading ? (
            <Skeleton height={96} />
          ) : isError ? (
            <ErrorState
              title={t("home.feedError")}
              message={t("home.feedErrorHint")}
              onRetry={onRefresh}
            />
          ) : (
            <>
              {weather ? (
                <View style={[styles.tempRow, { marginBottom: theme.spacing[4] }]}>
                  <View>
                    <ThemedText variant="display">
                      {formatTemp(weather.current.temperatureC, tempUnit)}
                    </ThemedText>
                    <ThemedText variant="bodySmall" color="secondary" style={{ marginTop: 2 }}>
                      {weather.current.conditionText}
                    </ThemedText>
                    {isLiveLocation ? (
                      <ThemedText variant="caption" color="accent" style={{ marginTop: 2 }}>
                        {t("home.liveLabel")} · {formatCoordinates(loc.point.lat, loc.point.lon)}
                      </ThemedText>
                    ) : null}
                  </View>
                  <View
                    style={[
                      styles.heroIconWrap,
                      {
                        backgroundColor: theme.colors.heroOverlay,
                        borderRadius: theme.radii.xl,
                      },
                    ]}
                  >
                    <WeatherIcon size={34} color={theme.colors.accent} strokeWidth={1.75} />
                  </View>
                </View>
              ) : null}

              <View
                style={[
                  styles.summaryBox,
                  {
                    backgroundColor: theme.colors.heroOverlay,
                    borderRadius: theme.radii.lg,
                    padding: theme.spacing[3],
                  },
                ]}
              >
                <ThemedText variant="caption" color="secondary">
                  {t("home.hero")}
                </ThemedText>
                <ThemedText variant="title3" style={{ marginTop: 4 }}>
                  {feed?.heroSummary ?? "—"}
                </ThemedText>
              </View>

              {weather ? (
                <View style={[styles.metricsRow, { marginTop: theme.spacing[4], gap: theme.spacing[3] }]}>
                  {weather.current.feelsLikeC !== undefined ? (
                    <View style={styles.metricItem}>
                      <Thermometer size={14} color={theme.colors.textSecondary} />
                      <ThemedText variant="caption" color="secondary">
                        {t("home.feelsLike")} {formatTemp(weather.current.feelsLikeC, tempUnit)}
                      </ThemedText>
                    </View>
                  ) : null}
                  {weather.current.humidityPct !== undefined ? (
                    <View style={styles.metricItem}>
                      <Droplets size={14} color={theme.colors.textSecondary} />
                      <ThemedText variant="caption" color="secondary">
                        {String(Math.round(weather.current.humidityPct))}%
                      </ThemedText>
                    </View>
                  ) : null}
                  {weather.current.windSpeedKmh !== undefined ? (
                    <View style={styles.metricItem}>
                      <Wind size={14} color={theme.colors.textSecondary} />
                      <ThemedText variant="caption" color="secondary">
                        {formatSpeed(weather.current.windSpeedKmh, windUnit)}
                      </ThemedText>
                    </View>
                  ) : null}
                </View>
              ) : null}
            </>
          )}
        </LinearGradient>

        <SectionHeader title={t("home.forYou")} style={{ marginBottom: theme.spacing[3] }} />
        {isLoading ? (
          <View style={{ gap: theme.spacing[3] }}>
            <Skeleton height={108} />
            <Skeleton height={108} />
          </View>
        ) : (
          <View accessibilityRole="list" style={{ gap: theme.spacing[3] }}>
            {feed?.cards.map((card) => (
              <InsightCard
                key={card.id}
                card={card}
                onWhyPress={setWhyCard}
                whyLabel={t("home.whySeeThis")}
              />
            ))}
          </View>
        )}
      </Screen>

      <Sheet
        visible={whyCard !== null}
        onClose={() => { setWhyCard(null); }}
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
  headerTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  locActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  locChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderWidth: StyleSheet.hairlineWidth,
    maxWidth: 145,
  },
  gpsButton: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: StyleSheet.hairlineWidth,
  },
  heroCard: {
    borderWidth: StyleSheet.hairlineWidth,
  },
  tempRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  heroIconWrap: {
    width: 60,
    height: 60,
    alignItems: "center",
    justifyContent: "center",
  },
  summaryBox: {},
  metricsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
  },
  metricItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
});
