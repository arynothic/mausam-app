import * as Haptics from "expo-haptics";
import { Pressable, StyleSheet, View } from "react-native";
import { useTheme } from "@/theme/ThemeProvider";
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
          borderRadius: theme.radii.md,
          borderCurve: "continuous",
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
              selected && theme.scheme === "light" ? theme.elevation.sm : undefined,
              {
                minHeight: 40,
                borderRadius: theme.radii.sm,
                borderCurve: "continuous",
                backgroundColor: selected ? theme.colors.surface : "transparent",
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
  wrap: { flexDirection: "row" },
  segment: { flex: 1, alignItems: "center", justifyContent: "center" },
});
