import { Platform, Pressable, Switch } from "react-native";
import { useTheme } from "@/theme/ThemeProvider";
import { minTouchTarget } from "@/theme/typography";
import { ThemedText } from "@/components/ui/Text";

interface Props {
  value: boolean;
  onValueChange: (next: boolean) => void;
  label: string;
  accessibilityHint?: string;
}

/** Platform-native Switch row with full-row touch target and VoiceOver/TalkBack semantics. */
export function Toggle({ value, onValueChange, label, accessibilityHint }: Props) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      onPress={() => {
        onValueChange(!value);
      }}
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        minHeight: minTouchTarget,
        gap: theme.spacing[3],
      }}
    >
      <ThemedText variant="body" style={{ flex: 1 }}>
        {label}
      </ThemedText>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{
          false: theme.colors.surfaceMuted,
          true: theme.colors.accent,
        }}
        thumbColor={
          Platform.OS === "android"
            ? value
              ? theme.colors.onAccent
              : theme.colors.surface
            : undefined
        }
        ios_backgroundColor={theme.colors.surfaceMuted}
        accessibilityElementsHidden
        importantForAccessibility="no"
      />
    </Pressable>
  );
}
