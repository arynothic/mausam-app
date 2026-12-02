import { StyleSheet } from "react-native";
import { useTheme } from "@/theme/ThemeProvider";
import { PressableScale } from "@/components/ui/PressableScale";
import { ThemedText } from "@/components/ui/Text";

interface Props {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  accessibilityLabel?: string;
}

export function Pill({ label, selected, onPress, accessibilityLabel }: Props) {
  const theme = useTheme();
  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected }}
      accessibilityLabel={accessibilityLabel ?? label}
      contentStyle={[
        styles.pill,
        {
          minHeight: 44,
          borderRadius: theme.radii.pill,
          paddingHorizontal: theme.spacing[4],
          paddingVertical: theme.spacing[2],
          backgroundColor: selected ? theme.colors.accentMuted : theme.colors.surface,
          borderColor: selected ? theme.colors.accent : theme.colors.borderStrong,
        },
      ]}
    >
      <ThemedText
        variant="label"
        color={selected ? "accent" : "secondary"}
        style={selected ? { fontFamily: theme.fontFamily.semibold } : undefined}
      >
        {label}
      </ThemedText>
    </PressableScale>
  );
}

/** Alias */
export const Chip = Pill;

const styles = StyleSheet.create({
  pill: {
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
