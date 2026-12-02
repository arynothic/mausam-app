import { useEffect, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import * as Haptics from "expo-haptics";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useTheme } from "@/theme/ThemeProvider";
import { ThemedText } from "@/components/ui/Text";

interface Props<T extends string> {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  accessibilityLabel?: string;
}

const EASE_IN_OUT = Easing.bezier(0.77, 0, 0.175, 1);

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  accessibilityLabel = "Segmented control",
}: Props<T>) {
  const theme = useTheme();
  const reducedMotion = useReducedMotion();
  const [layouts, setLayouts] = useState<Partial<Record<T, { x: number; width: number }>>>({});

  const indicatorX = useSharedValue(0);
  const indicatorW = useSharedValue(0);
  const hasMeasured = Boolean(layouts[value]);

  useEffect(() => {
    const activeLayout = layouts[value];
    if (!activeLayout) return;
    if (reducedMotion || indicatorW.get() === 0) {
      indicatorX.set(activeLayout.x);
      indicatorW.set(activeLayout.width);
      return;
    }
    indicatorX.set(withTiming(activeLayout.x, { duration: 210, easing: EASE_IN_OUT }));
    indicatorW.set(withTiming(activeLayout.width, { duration: 210, easing: EASE_IN_OUT }));
  }, [value, layouts, reducedMotion, indicatorX, indicatorW]);

  const indicatorAnimStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: indicatorX.get() }],
    width: indicatorW.get(),
  }));

  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel={accessibilityLabel}
      style={[
        styles.wrap,
        {
          backgroundColor: theme.colors.surfaceMuted,
          borderRadius: theme.radii.md,
          borderCurve: "continuous",
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: theme.colors.border,
          padding: 3,
        },
      ]}
    >
      {hasMeasured ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.indicator,
            indicatorAnimStyle,
            theme.scheme === "light" ? theme.elevation.sm : undefined,
            {
              borderRadius: theme.radii.sm,
              borderCurve: "continuous",
              backgroundColor: theme.colors.surface,
            },
          ]}
        />
      ) : null}

      {options.map((opt) => {
        const selected = opt.value === value;
        return (
          <Pressable
            key={opt.value}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onLayout={(e) => {
              const { x, width } = e.nativeEvent.layout;
              setLayouts((prev) => {
                const existing = prev[opt.value];
                if (existing && Math.abs(existing.x - x) < 0.5 && Math.abs(existing.width - width) < 0.5) {
                  return prev;
                }
                return { ...prev, [opt.value]: { x, width } };
              });
            }}
            onPress={() => {
              if (!selected) {
                void Haptics.selectionAsync();
                onChange(opt.value);
              }
            }}
            style={[
              styles.segment,
              !hasMeasured && selected ? { backgroundColor: theme.colors.surface } : undefined,
              {
                minHeight: 40,
                borderRadius: theme.radii.sm,
                borderCurve: "continuous",
                paddingHorizontal: theme.spacing[2],
              },
            ]}
          >
            <ThemedText
              variant="label"
              color={selected ? "primary" : "secondary"}
              style={selected ? { fontFamily: theme.fontFamily.semibold } : undefined}
              numberOfLines={1}
            >
              {opt.label}
            </ThemedText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: "row",
    position: "relative",
  },
  indicator: {
    position: "absolute",
    top: 3,
    bottom: 3,
    left: 0,
  },
  segment: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
  },
});
