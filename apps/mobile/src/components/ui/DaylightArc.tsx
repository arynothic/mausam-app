import Svg, { Circle, Line, Path } from "react-native-svg";
import { StyleSheet, View } from "react-native";
import { useTheme } from "@/theme/ThemeProvider";
import { ThemedText } from "@/components/ui/Text";
import { Icons } from "@/components/ui/icons";
import { formatDaylightDuration, formatSunTime } from "@/lib/weatherFormat";

interface Props {
  sunriseIso?: string;
  sunsetIso?: string;
  sunriseLabel: string;
  sunsetLabel: string;
  daylightLabel?: string;
  now?: Date;
}

export function DaylightArc({
  sunriseIso,
  sunsetIso,
  sunriseLabel,
  sunsetLabel,
  daylightLabel = "Daylight",
  now = new Date(),
}: Props) {
  const theme = useTheme();
  const riseMs = sunriseIso ? new Date(sunriseIso).getTime() : NaN;
  const setMs = sunsetIso ? new Date(sunsetIso).getTime() : NaN;
  const hasTimes = !Number.isNaN(riseMs) && !Number.isNaN(setMs) && setMs > riseMs;

  const rawProgress = hasTimes ? (now.getTime() - riseMs) / (setMs - riseMs) : 0.5;
  const isDaylight = hasTimes && rawProgress >= 0 && rawProgress <= 1;
  const clamped = Math.max(0, Math.min(1, rawProgress));
  const duration = formatDaylightDuration(sunriseIso, sunsetIso);

  const width = 280;
  const height = 84;
  const padX = 24;
  const horizonY = 64;
  const rx = (width - padX * 2) / 2;
  const ry = 46;
  const cx = width / 2;

  const angle = Math.PI * (1 - clamped);
  const sunX = cx + rx * Math.cos(angle);
  const sunY = horizonY - ry * Math.sin(angle);

  const arcPath = `M ${String(padX)} ${String(horizonY)} A ${String(rx)} ${String(ry)} 0 0 1 ${String(width - padX)} ${String(horizonY)}`;

  const progressPath =
    clamped > 0.01
      ? `M ${String(padX)} ${String(horizonY)} A ${String(rx)} ${String(ry)} 0 0 1 ${String(sunX)} ${String(sunY)}`
      : "";

  return (
    <View
      accessible
      accessibilityLabel={`${sunriseLabel} ${formatSunTime(sunriseIso)}, ${sunsetLabel} ${formatSunTime(sunsetIso)}`}
      style={[
        styles.container,
        {
          borderTopWidth: StyleSheet.hairlineWidth,
          borderTopColor: theme.colors.border,
          paddingTop: theme.spacing[4],
        },
      ]}
    >
      <View style={styles.svgWrap}>
        <Svg width="100%" height={height} viewBox={`0 0 ${String(width)} ${String(height)}`}>
          <Line
            x1={8}
            y1={horizonY}
            x2={width - 8}
            y2={horizonY}
            stroke={theme.colors.border}
            strokeWidth={1}
          />
          <Path
            d={arcPath}
            stroke={theme.colors.border}
            strokeWidth={1.75}
            strokeDasharray="4 4"
            fill="none"
          />
          {isDaylight && progressPath ? (
            <Path
              d={progressPath}
              stroke={theme.colors.weather.sun}
              strokeWidth={2.5}
              fill="none"
              strokeLinecap="round"
            />
          ) : null}
          <Circle cx={padX} cy={horizonY} r={3} fill={theme.colors.textTertiary} />
          <Circle cx={width - padX} cy={horizonY} r={3} fill={theme.colors.textTertiary} />
          {isDaylight ? (
            <>
              <Circle cx={sunX} cy={sunY} r={9} fill={theme.colors.weather.sun} opacity={0.22} />
              <Circle cx={sunX} cy={sunY} r={4.5} fill={theme.colors.weather.sun} />
            </>
          ) : null}
        </Svg>
      </View>

      <View style={styles.footerRow}>
        <View style={styles.endCol}>
          <View style={styles.labelRow}>
            <Icons.Sunrise size={14} color={theme.colors.textSecondary} strokeWidth={1.75} />
            <ThemedText variant="caption" color="secondary">
              {sunriseLabel}
            </ThemedText>
          </View>
          <ThemedText variant="title3" numeric style={{ marginTop: 2 }}>
            {formatSunTime(sunriseIso)}
          </ThemedText>
        </View>

        {duration ? (
          <View style={styles.centerCol}>
            <ThemedText variant="caption" color="tertiary">
              {daylightLabel}
            </ThemedText>
            <ThemedText variant="label" color="secondary" numeric style={{ marginTop: 2 }}>
              {duration}
            </ThemedText>
          </View>
        ) : null}

        <View style={[styles.endCol, styles.endRight]}>
          <View style={styles.labelRow}>
            <Icons.Sunset size={14} color={theme.colors.textSecondary} strokeWidth={1.75} />
            <ThemedText variant="caption" color="secondary">
              {sunsetLabel}
            </ThemedText>
          </View>
          <ThemedText variant="title3" numeric style={{ marginTop: 2 }}>
            {formatSunTime(sunsetIso)}
          </ThemedText>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
  },
  svgWrap: {
    alignItems: "center",
  },
  footerRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 8,
    marginTop: 4,
  },
  endCol: {
    flex: 1,
  },
  endRight: {
    alignItems: "flex-end",
  },
  centerCol: {
    alignItems: "center",
  },
  labelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
});
