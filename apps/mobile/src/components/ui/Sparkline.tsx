import Svg, { Circle, Defs, LinearGradient, Path, Stop } from "react-native-svg";
import { View } from "react-native";
import { useTheme } from "@/theme/ThemeProvider";

interface Props {
  values: number[];
  width?: number;
  height?: number;
  accessibilityLabel?: string;
}

/** Editorial temperature/trend curve with soft tonal area fill. */
export function Sparkline({ values, width = 280, height = 52, accessibilityLabel }: Props) {
  const theme = useTheme();
  if (values.length < 2) return null;
  const padY = 6;
  const padX = 4;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;

  const coords = values.map((v, i) => ({
    x: padX + (i / (values.length - 1)) * innerW,
    y: padY + innerH - ((v - min) / range) * innerH,
  }));

  const lineD = coords
    .map((pt, idx) => `${idx === 0 ? "M" : "L"} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(" ");
  const last = coords[coords.length - 1];
  const first = coords[0];
  const areaD =
    first && last
      ? `${lineD} L ${last.x.toFixed(1)} ${String(height)} L ${first.x.toFixed(1)} ${String(height)} Z`
      : lineD;

  return (
    <View accessibilityLabel={accessibilityLabel ?? "Temperature trend"}>
      <Svg width="100%" height={height} viewBox={`0 0 ${String(width)} ${String(height)}`}>
        <Defs>
          <LinearGradient id="sparkFill" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={theme.colors.accent} stopOpacity="0.18" />
            <Stop offset="1" stopColor={theme.colors.accent} stopOpacity="0" />
          </LinearGradient>
        </Defs>
        <Path d={areaD} fill="url(#sparkFill)" />
        <Path
          d={lineD}
          fill="none"
          stroke={theme.colors.accent}
          strokeWidth={2}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {first ? <Circle cx={first.x} cy={first.y} r={3} fill={theme.colors.accent} /> : null}
        {last ? <Circle cx={last.x} cy={last.y} r={3} fill={theme.colors.accent} /> : null}
      </Svg>
    </View>
  );
}
