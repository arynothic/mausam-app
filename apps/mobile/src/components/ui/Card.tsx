import type { ReactNode } from "react";
import { Pressable, StyleSheet, View, type ViewStyle } from "react-native";
import { useTheme } from "@/theme/ThemeProvider";

interface Props {
  children: ReactNode;
  onPress?: () => void;
  style?: ViewStyle;
  padded?: boolean;
  elevated?: boolean;
  accessibilityLabel?: string;
}

export function Card({
  children,
  onPress,
  style,
  padded = true,
  elevated = false,
  accessibilityLabel,
}: Props) {
  const theme = useTheme();
  const shadowStyle =
    elevated && theme.scheme === "light" ? theme.elevation.sm : theme.elevation.none;

  const inner = (
    <View
      style={[
        styles.card,
        shadowStyle,
        {
          backgroundColor: theme.colors.surface,
          borderRadius: theme.radii.md,
          borderCurve: "continuous",
          borderColor: theme.colors.border,
          padding: padded ? theme.spacing[4] : 0,
        },
        style,
      ]}
    >
      {children}
    </View>
  );

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1 })}
      >
        {inner}
      </Pressable>
    );
  }
  return (
    <View accessibilityLabel={accessibilityLabel} accessible={!!accessibilityLabel}>
      {inner}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: StyleSheet.hairlineWidth },
});
