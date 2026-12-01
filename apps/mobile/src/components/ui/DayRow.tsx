import { StyleSheet, View } from "react-native";
import type { Units } from "@mausam/shared";
import { Droplets } from "lucide-react-native";
import { useTheme } from "@/theme/ThemeProvider";
import { ThemedText } from "@/components/ui/Text";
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
  const widthPct = Math.max(8, Math.min(100 - leftPct, ((tempMaxC - tempMinC) / span) * 100));

  return (
    <View
      accessibilityLabel={`${dayLabel}, high ${formatTemp(tempMaxC, unit)}, low ${formatTemp(tempMinC, unit)}`}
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
      <ThemedText variant="bodySmall" style={styles.dayLabel} numberOfLines={1}>
        {dayLabel}
      </ThemedText>

      <View style={styles.iconCol}>
        <Icon size={20} color={theme.colors.textSecondary} strokeWidth={1.75} />
      </View>

      {precipPct !== undefined && precipPct > 20 ? (
        <View style={styles.precipCol}>
          <Droplets size={11} color={theme.colors.accent} strokeWidth={2} />
          <ThemedText variant="caption" color="accent">
            {String(Math.round(precipPct))}%
          </ThemedText>
        </View>
      ) : (
        <View style={styles.precipCol} />
      )}

      <ThemedText variant="bodySmall" color="secondary" style={styles.tempCol}>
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

      <ThemedText variant="body" style={[styles.tempCol, styles.tempRight]}>
        {formatTemp(tempMaxC, unit)}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  dayLabel: {
    width: 96,
  },
  iconCol: {
    width: 26,
    alignItems: "center",
  },
  precipCol: {
    width: 44,
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  tempCol: {
    width: 34,
  },
  tempRight: {
    textAlign: "right",
  },
  barTrack: {
    flex: 1,
    height: 6,
    position: "relative",
    overflow: "hidden",
  },
  barFill: {
    position: "absolute",
    top: 0,
    bottom: 0,
  },
});
