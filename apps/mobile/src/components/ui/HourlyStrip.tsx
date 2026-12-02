import { ScrollView, StyleSheet, View } from "react-native";
import type { Units } from "@mausam/shared";
import { useTheme } from "@/theme/ThemeProvider";
import { ThemedText } from "@/components/ui/Text";
import { Icons } from "@/components/ui/icons";
import { formatTemp, getWeatherIcon } from "@/lib/weatherFormat";

export interface HourlyStripItem {
  timeLabel: string;
  tempC: number;
  precipPct?: number;
  weatherCode?: number;
  isDay?: boolean;
}

interface Props {
  hours: HourlyStripItem[];
  unit?: Units["temperature"];
}

/**
 * Open horizontal timeline for hourly conditions — no per-item card borders,
 * subtle tonal highlight on the current hour only.
 */
export function HourlyStrip({ hours, unit = "celsius" }: Props) {
  const theme = useTheme();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      accessibilityLabel="Hourly forecast strip"
      contentContainerStyle={{ gap: theme.spacing[1], paddingVertical: theme.spacing[1] }}
    >
      {hours.map((h, idx) => {
        const Icon = getWeatherIcon(h.weatherCode, h.isDay ?? true);
        const isFirst = idx === 0;
        const showRain = h.precipPct !== undefined && h.precipPct > 15;
        return (
          <View
            key={`${h.timeLabel}-${String(idx)}`}
            accessible
            accessibilityLabel={`${h.timeLabel}, ${formatTemp(h.tempC, unit)}${showRain ? `, ${String(Math.round(h.precipPct ?? 0))}% rain` : ""}`}
            style={[
              styles.item,
              {
                paddingVertical: theme.spacing[3],
                paddingHorizontal: theme.spacing[3],
                borderRadius: theme.radii.md,
                borderCurve: "continuous",
                backgroundColor: isFirst ? theme.colors.accentMuted : "transparent",
              },
            ]}
          >
            <ThemedText
              variant="caption"
              color={isFirst ? "accent" : "secondary"}
              style={isFirst ? { fontFamily: theme.fontFamily.semibold } : undefined}
            >
              {h.timeLabel}
            </ThemedText>

            <View style={styles.iconWrap}>
              <Icon
                size={20}
                color={isFirst ? theme.colors.accent : theme.colors.textSecondary}
                strokeWidth={1.75}
              />
            </View>

            <ThemedText variant="title3" numeric>
              {formatTemp(h.tempC, unit)}
            </ThemedText>

            {showRain ? (
              <View style={styles.precipRow}>
                <Icons.Droplets size={11} color={theme.colors.weather.rain} strokeWidth={2} />
                <ThemedText
                  variant="micro"
                  numeric
                  style={{ color: theme.colors.weather.rain }}
                >
                  {String(Math.round(h.precipPct ?? 0))}%
                </ThemedText>
              </View>
            ) : (
              <View style={styles.precipSpacer} />
            )}
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  item: {
    alignItems: "center",
    minWidth: 60,
  },
  iconWrap: {
    marginVertical: 8,
  },
  precipRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    marginTop: 4,
    minHeight: 16,
  },
  precipSpacer: {
    minHeight: 16,
    marginTop: 4,
  },
});
