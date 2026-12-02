import type { ComponentType } from "react";
import { StyleSheet, View } from "react-native";
import type { SvgProps } from "react-native-svg";
import { useTheme } from "@/theme/ThemeProvider";
import { ThemedText } from "@/components/ui/Text";
import { Icons } from "@/components/ui/icons";

export interface WeatherMetricItem {
  id: string;
  label: string;
  value: string;
  detail?: string;
  icon: ComponentType<SvgProps & { size?: number | string; color?: string; strokeWidth?: number | string }>;
}

interface Props {
  items: WeatherMetricItem[];
}

/**
 * Quiet two-column editorial metrics grid separated by hairlines —
 * visually subordinate to the hero temperature and forecast timeline.
 */
export function WeatherMetricsGrid({ items }: Props) {
  const theme = useTheme();
  const rows: WeatherMetricItem[][] = [];
  for (let i = 0; i < items.length; i += 2) {
    rows.push(items.slice(i, i + 2));
  }

  return (
    <View
      style={[
        styles.wrap,
        {
          borderTopWidth: StyleSheet.hairlineWidth,
          borderTopColor: theme.colors.border,
        },
      ]}
    >
      {rows.map((pair, rowIdx) => (
        <View
          key={pair.map((p) => p.id).join("-")}
          style={[
            styles.row,
            {
              borderBottomWidth: rowIdx < rows.length - 1 ? StyleSheet.hairlineWidth : 0,
              borderBottomColor: theme.colors.border,
            },
          ]}
        >
          {pair.map((item, colIdx) => {
            const Icon = item.icon;
            return (
              <View
                key={item.id}
                accessible
                accessibilityLabel={`${item.label}: ${item.value}${item.detail ? `, ${item.detail}` : ""}`}
                style={[
                  styles.cell,
                  {
                    paddingVertical: theme.spacing[4],
                    paddingRight: colIdx === 0 ? theme.spacing[3] : 0,
                    paddingLeft: colIdx === 1 ? theme.spacing[4] : 0,
                    borderLeftWidth: colIdx === 1 ? StyleSheet.hairlineWidth : 0,
                    borderLeftColor: theme.colors.border,
                  },
                ]}
              >
                <View style={styles.labelRow}>
                  <Icon size={14} color={theme.colors.textTertiary} strokeWidth={1.75} />
                  <ThemedText variant="label" color="secondary" numberOfLines={1}>
                    {item.label}
                  </ThemedText>
                </View>
                <ThemedText variant="title2" numeric style={{ marginTop: theme.spacing[1] }}>
                  {item.value}
                </ThemedText>
                {item.detail ? (
                  <ThemedText
                    variant="caption"
                    color="tertiary"
                    style={{ marginTop: 2 }}
                  >
                    {item.detail}
                  </ThemedText>
                ) : null}
              </View>
            );
          })}
          {pair.length === 1 ? <View style={styles.cell} /> : null}
        </View>
      ))}
    </View>
  );
}

export { Icons as WeatherMetricIcons };

const styles = StyleSheet.create({
  wrap: {
    width: "100%",
  },
  row: {
    flexDirection: "row",
  },
  cell: {
    flex: 1,
    minWidth: 0,
  },
  labelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
});
