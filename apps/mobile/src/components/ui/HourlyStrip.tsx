import { ScrollView, StyleSheet, View } from "react-native";
import type { Units } from "@mausam/shared";
import { Droplets } from "lucide-react-native";
import { useTheme } from "@/theme/ThemeProvider";
import { ThemedText } from "@/components/ui/Text";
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

export function HourlyStrip({ hours, unit = "celsius" }: Props) {
  const theme = useTheme();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      accessibilityLabel="Hourly forecast strip"
      contentContainerStyle={{ gap: theme.spacing[2], paddingVertical: theme.spacing[2] }}
    >
      {hours.map((h, idx) => {
        const Icon = getWeatherIcon(h.weatherCode, h.isDay ?? true);
        const isFirst = idx === 0;
        return (
          <View
            key={`${h.timeLabel}-${String(idx)}`}
            style={[
              styles.item,
              {
                paddingVertical: theme.spacing[3],
                paddingHorizontal: theme.spacing[3],
                borderRadius: theme.radii.lg,
                backgroundColor: isFirst ? theme.colors.accentMuted : theme.colors.surface,
                borderColor: isFirst ? theme.colors.accent : theme.colors.border,
              },
            ]}
          >
            <ThemedText variant="caption" color={isFirst ? "accent" : "secondary"}>
              {h.timeLabel}
            </ThemedText>
            <View style={styles.iconWrap}>
              <Icon
                size={20}
                color={isFirst ? theme.colors.accent : theme.colors.textSecondary}
                strokeWidth={1.75}
              />
            </View>
            <ThemedText variant="title3">
              {formatTemp(h.tempC, unit)}
            </ThemedText>
            {h.precipPct !== undefined && h.precipPct > 15 ? (
              <View style={styles.precipRow}>
                <Droplets size={11} color={theme.colors.accent} strokeWidth={2} />
                <ThemedText variant="caption" color="accent">
                  {String(Math.round(h.precipPct))}%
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
    minWidth: 66,
    borderWidth: StyleSheet.hairlineWidth,
  },
  iconWrap: {
    marginVertical: 6,
  },
  precipRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    marginTop: 4,
  },
  precipSpacer: {
    height: 16,
    marginTop: 4,
  },
});
