import { StyleSheet, View } from "react-native";
import type { Units } from "@mausam/shared";
import { useTheme } from "@/theme/ThemeProvider";
import { ThemedText } from "@/components/ui/Text";
import { Icons } from "@/components/ui/icons";
import { formatTemp, getWeatherIcon } from "@/lib/weatherFormat";

interface Props {
  dayLabel: string;
  tempMinC: number;
  tempMaxC: number;
  precipPct?: number;
  weatherCode?: number;
  unit?: Units["temperature"];
  weekMinC?: number;
  weekMaxC?: number;
  divider?: boolean;
}

export function DayRow({
  dayLabel,
  tempMinC,
  tempMaxC,
  precipPct,
  weatherCode,
  unit = "celsius",
  weekMinC,
  weekMaxC,
  divider,
}: Props) {
  const theme = useTheme();
  const Icon = getWeatherIcon(weatherCode, true);

  const rangeMin = weekMinC ?? tempMinC;
  const rangeMax = weekMaxC ?? tempMaxC;
  const span = Math.max(1, rangeMax - rangeMin);
  const leftPct = Math.max(0, Math.min(100, ((tempMinC - rangeMin) / span) * 100));
  const widthPct = Math.max(10, Math.min(100 - leftPct, ((tempMaxC - tempMinC) / span) * 100));
  const roundedPrecip =
    precipPct !== undefined && precipPct > 20 ? Math.round(precipPct) : null;

  return (
    <View
      accessible
      accessibilityLabel={`${dayLabel}, high ${formatTemp(tempMaxC, unit)}, low ${formatTemp(tempMinC, unit)}${roundedPrecip !== null ? `, ${String(roundedPrecip)}% chance of rain` : ""}`}
      style={[
        styles.row,
        {
          paddingVertical: theme.spacing[3],
          gap: theme.spacing[2],
          borderBottomWidth: divider ? StyleSheet.hairlineWidth : 0,
          borderBottomColor: theme.colors.border,
        },
      ]}
    >
      <View style={styles.dayCol}>
        <ThemedText variant="bodySmall" numberOfLines={1} style={styles.dayText}>
          {dayLabel}
        </ThemedText>
      </View>

      <View style={styles.conditionCol}>
        <Icon size={18} color={theme.colors.textSecondary} strokeWidth={1.75} />
        {roundedPrecip !== null ? (
          <View style={styles.precipTag}>
            <Icons.Droplets size={10} color={theme.colors.weather.rain} strokeWidth={2} />
            <ThemedText
              variant="micro"
              numeric
              style={{ color: theme.colors.weather.rain }}
            >
              {String(roundedPrecip)}%
            </ThemedText>
          </View>
        ) : null}
      </View>

      <View style={styles.rangeWrap}>
        <ThemedText variant="bodySmall" color="secondary" numeric style={styles.tempMin}>
          {formatTemp(tempMinC, unit)}
        </ThemedText>

        <View
          style={[
            styles.barTrack,
            { backgroundColor: theme.colors.surfaceMuted, borderRadius: theme.radii.pill },
          ]}
        >
          <View
            style={[
              styles.barFill,
              {
                left: `${String(leftPct)}%`,
                width: `${String(widthPct)}%`,
                backgroundColor: theme.colors.accent,
                borderRadius: theme.radii.pill,
              },
            ]}
          />
        </View>

        <ThemedText
          variant="bodySmall"
          numeric
          style={[styles.tempMax, { fontFamily: theme.fontFamily.semibold }]}
        >
          {formatTemp(tempMaxC, unit)}
        </ThemedText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 44,
  },
  dayCol: {
    flexBasis: "30%",
    flexShrink: 1,
    minWidth: 78,
  },
  dayText: {
    fontWeight: "500",
  },
  conditionCol: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    width: 60,
  },
  precipTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 1,
  },
  rangeWrap: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  tempMin: {
    minWidth: 30,
    textAlign: "right",
  },
  tempMax: {
    minWidth: 30,
    textAlign: "right",
  },
  barTrack: {
    flex: 1,
    height: 4,
    position: "relative",
    overflow: "hidden",
  },
  barFill: {
    position: "absolute",
    top: 0,
    bottom: 0,
  },
});
