import * as Haptics from "expo-haptics";
import { Pressable, StyleSheet, View } from "react-native";
import { useTheme } from "@/theme/ThemeProvider";
import { elevation } from "@/theme/elevation";
import { minTouchTarget } from "@/theme/typography";
import { ThemedText } from "@/components/ui/Text";

interface Props<T extends string> {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  accessibilityLabel?: string;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  accessibilityLabel = "Segmented control",
}: Props<T>) {
  const theme = useTheme();
  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel={accessibilityLabel}
      style={[
        styles.wrap,
        {
          backgroundColor: theme.colors.surfaceMuted,
          borderRadius: theme.radii.lg,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: theme.colors.border,
          padding: 3,
        },
      ]}
    >
      {options.map((opt) => {
        const selected = opt.value === value;
        return (
          <Pressable
            key={opt.value}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => {
              if (!selected) {
                void Haptics.selectionAsync();
                onChange(opt.value);
              }
            }}
            style={[
              styles.segment,
              selected ? elevation.sm : undefined,
              {
                minHeight: minTouchTarget - 6,
                borderRadius: theme.radii.md - 2,
                backgroundColor: selected ? theme.colors.surface : "transparent",
              },
            ]}
          >
            <ThemedText variant="label" color={selected ? "primary" : "secondary"}>
              {opt.label}
            </ThemedText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: "row" },
  segment: { flex: 1, alignItems: "center", justifyContent: "center" },
});
