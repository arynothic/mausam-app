import { RefreshControl, StyleSheet, View } from "react-native";
import {
  DayRow,
  ErrorState,
  HourlyStrip,
  Screen,
  ScreenTitle,
  SectionHeader,
  Skeleton,
  Sparkline,
  ThemedText,
} from "@/components/ui";
import { useTheme } from "@/theme/ThemeProvider";
import { useWeatherQuery } from "@/hooks/useMausamQueries";
import { useActiveLocation, useProfileStore } from "@/store/profileStore";
import { describeWeatherError } from "@/lib/locationErrorMessage";
import { useI18n } from "@/i18n";
import {
  convertTemp,
  formatDayLabel,
  formatHourLabel,
  formatTemp,
  selectUpcomingHours,
} from "@/lib/weatherFormat";

export default function ForecastScreen() {
  const theme = useTheme();
  const { t } = useI18n();
  const loc = useActiveLocation();
  const tempUnit = useProfileStore((s) => s.profile?.units.temperature ?? "celsius");
  const { data, isLoading, isError, error, refetch, isRefetching } = useWeatherQuery();

  const dailySlice = data?.daily.slice(0, 7) ?? [];
  const weekMinC = dailySlice.length
    ? Math.min(...dailySlice.map((d) => d.tempMinC))
    : undefined;
  const weekMaxC = dailySlice.length
    ? Math.max(...dailySlice.map((d) => d.tempMaxC))
    : undefined;
  const upcomingHours = data ? selectUpcomingHours(data.hourly, 24) : [];
  const sparkValues = upcomingHours.slice(0, 12).map((h) => convertTemp(h.temperatureC, tempUnit));
  const sparkMin = upcomingHours.length
    ? Math.min(...upcomingHours.slice(0, 12).map((h) => h.temperatureC))
    : undefined;
  const sparkMax = upcomingHours.length
    ? Math.max(...upcomingHours.slice(0, 12).map((h) => h.temperatureC))
    : undefined;

  return (
    <Screen
      scroll
      edges={["top"]}
      scrollProps={{
        refreshControl: (
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => {
              void refetch();
            }}
          />
        ),
      }}
    >
      <ScreenTitle>{t("forecast.title")}</ScreenTitle>
      <ThemedText variant="bodySmall" color="secondary" numeric style={{ marginTop: theme.spacing[1] }}>
        {loc?.name ?? "—"}
        {data
          ? `  ·  ${formatTemp(data.current.temperatureC, tempUnit, true)}  ·  ${data.current.conditionText}`
          : ""}
      </ThemedText>

      {isLoading ? (
        <View style={{ marginTop: theme.spacing[6], gap: theme.spacing[5] }}>
          <Skeleton height={116} />
          <Skeleton height={280} />
        </View>
      ) : isError ? (
        <View style={{ marginTop: theme.spacing[6] }}>
          <ErrorState
            message={describeWeatherError(error, t)}
            onRetry={() => {
              void refetch();
            }}
          />
        </View>
      ) : data ? (
        <View style={{ marginTop: theme.spacing[6], gap: theme.spacing[7] }}>
          <View style={{ gap: theme.spacing[2] }}>
            <SectionHeader title={t("forecast.hours")} />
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

          {sparkValues.length >= 2 && sparkMin !== undefined && sparkMax !== undefined ? (
            <View
              style={[
                styles.trendBlock,
                {
                  borderTopWidth: StyleSheet.hairlineWidth,
                  borderBottomWidth: StyleSheet.hairlineWidth,
                  borderColor: theme.colors.border,
                  paddingVertical: theme.spacing[4],
                  gap: theme.spacing[3],
                },
              ]}
            >
              <SectionHeader
                title={t("forecast.trend")}
                trailing={
                  <ThemedText variant="caption" color="secondary" numeric>
                    {`${t("home.low")} ${formatTemp(sparkMin, tempUnit)}  ·  ${t("home.high")} ${formatTemp(sparkMax, tempUnit)}`}
                  </ThemedText>
                }
              />
              <Sparkline values={sparkValues} accessibilityLabel={t("forecast.trend")} />
            </View>
          ) : null}

          <View style={{ gap: theme.spacing[2] }}>
            <SectionHeader title={t("forecast.days")} />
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
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  trendBlock: {
    width: "100%",
  },
});
