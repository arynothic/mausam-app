import { RefreshControl, View } from "react-native";
import {
  Screen,
  ScreenTitle,
  ThemedText,
  Card,
  DayRow,
  HourlyStrip,
  SectionHeader,
  Skeleton,
  ErrorState,
} from "@/components/ui";
import { useTheme } from "@/theme/ThemeProvider";
import { useWeatherQuery } from "@/hooks/useMausamQueries";
import { useActiveLocation, useProfileStore } from "@/store/profileStore";
import { useI18n } from "@/i18n";
import { formatCoordinates, LIVE_LOCATION_ID } from "@/lib/location";
import { formatDayLabel, formatTemp } from "@/lib/weatherFormat";

export default function ForecastScreen() {
  const theme = useTheme();
  const { t } = useI18n();
  const loc = useActiveLocation();
  const tempUnit = useProfileStore((s) => s.profile?.units.temperature ?? "celsius");
  const { data, isLoading, isError, refetch, isRefetching } = useWeatherQuery();
  const isLiveLocation = loc?.id === LIVE_LOCATION_ID;

  const dailySlice = data?.daily.slice(0, 7) ?? [];
  const weekMinC = dailySlice.length
    ? Math.min(...dailySlice.map((d) => d.tempMinC))
    : undefined;
  const weekMaxC = dailySlice.length
    ? Math.max(...dailySlice.map((d) => d.tempMaxC))
    : undefined;

  return (
    <Screen
      scroll
      scrollProps={{
        refreshControl: (
          <RefreshControl refreshing={isRefetching} onRefresh={() => { void refetch(); }} />
        ),
      }}
    >
      <ScreenTitle>{t("forecast.title")}</ScreenTitle>
      <ThemedText variant="bodySmall" color="secondary" style={{ marginTop: theme.spacing[1] }}>
        {loc?.name ?? "—"}
        {isLiveLocation ? ` (${formatCoordinates(loc.point.lat, loc.point.lon)})` : ""}
        {data
          ? ` · ${formatTemp(data.current.temperatureC, tempUnit, true)} · ${data.current.conditionText}`
          : ""}
      </ThemedText>

      {isLoading ? (
        <View style={{ marginTop: theme.spacing[6], gap: theme.spacing[4] }}>
          <Skeleton height={116} />
          <Skeleton height={260} />
        </View>
      ) : isError ? (
        <View style={{ marginTop: theme.spacing[6] }}>
          <ErrorState onRetry={() => { void refetch(); }} />
        </View>
      ) : data ? (
        <View style={{ marginTop: theme.spacing[6], gap: theme.spacing[6] }}>
          <View>
            <SectionHeader title={t("forecast.hours")} style={{ marginBottom: theme.spacing[2] }} />
            <HourlyStrip
              unit={tempUnit}
              hours={data.hourly.slice(0, 12).map((h) => ({
                timeLabel: new Date(h.time).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                }),
                tempC: h.temperatureC,
                precipPct: h.precipitationProbabilityPct,
                weatherCode: h.weatherCode,
                isDay: h.isDay,
              }))}
            />
          </View>

          <View>
            <SectionHeader title={t("forecast.days")} style={{ marginBottom: theme.spacing[3] }} />
            <Card>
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
            </Card>
          </View>
        </View>
      ) : null}
    </Screen>
  );
}
