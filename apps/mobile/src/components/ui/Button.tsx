import * as Haptics from "expo-haptics";
import { ActivityIndicator, StyleSheet } from "react-native";
import { useTheme } from "@/theme/ThemeProvider";
import { minTouchTarget } from "@/theme/typography";
import { PressableScale } from "@/components/ui/PressableScale";
import { ThemedText } from "@/components/ui/Text";

type Variant = "primary" | "secondary" | "ghost";

interface Props {
  label: string;
  onPress?: () => void;
  variant?: Variant;
  loading?: boolean;
  disabled?: boolean;
  accessibilityLabel?: string;
  haptic?: boolean;
}

export function Button({
  label,
  onPress,
  variant = "primary",
  loading,
  disabled,
  accessibilityLabel,
  haptic = true,
}: Props) {
  const theme = useTheme();
  const isPrimary = variant === "primary";
  const isGhost = variant === "ghost";

  const bg = isPrimary
    ? theme.colors.accent
    : isGhost
      ? "transparent"
      : theme.colors.surface;
  const border = isPrimary
    ? theme.colors.accent
    : isGhost
      ? "transparent"
      : theme.colors.borderStrong;
  const textColor = isPrimary ? theme.colors.onAccent : theme.colors.text;

  return (
    <PressableScale
      disabled={(disabled ?? false) || (loading ?? false)}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: !!disabled || !!loading, busy: !!loading }}
      onPress={() => {
        if (haptic) void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onPress?.();
      }}
      contentStyle={[
        styles.btn,
        {
          minHeight: minTouchTarget,
          borderRadius: theme.radii.md,
          borderCurve: "continuous",
          backgroundColor: bg,
          borderColor: border,
          opacity: disabled ? 0.45 : 1,
        },
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <ThemedText
          variant="label"
          style={{
            color: textColor,
            textAlign: "center",
            fontFamily: theme.fontFamily.semibold,
          }}
        >
          {label}
        </ThemedText>
      )}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  btn: {
    borderWidth: 1,
    paddingHorizontal: 20,
    paddingVertical: 12,
    justifyContent: "center",
    alignItems: "center",
  },
});
