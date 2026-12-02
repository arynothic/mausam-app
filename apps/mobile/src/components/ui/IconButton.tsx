import * as Haptics from "expo-haptics";
import type { LucideIcon } from "lucide-react-native";
import { StyleSheet } from "react-native";
import { useTheme } from "@/theme/ThemeProvider";
import { minTouchTarget } from "@/theme/typography";
import { PressableScale } from "@/components/ui/PressableScale";

interface Props {
  icon: LucideIcon;
  onPress?: () => void;
  accessibilityLabel: string;
  selected?: boolean;
}

export function IconButton({ icon: Icon, onPress, accessibilityLabel, selected }: Props) {
  const theme = useTheme();
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={selected !== undefined ? { selected } : undefined}
      scaleTo={0.94}
      onPress={() => {
        void Haptics.selectionAsync();
        onPress?.();
      }}
      contentStyle={[
        styles.hit,
        {
          width: minTouchTarget,
          height: minTouchTarget,
          borderRadius: theme.radii.sm,
          borderCurve: "continuous",
          backgroundColor: selected ? theme.colors.accentMuted : "transparent",
        },
      ]}
    >
      <Icon
        size={20}
        color={selected ? theme.colors.accent : theme.colors.text}
        strokeWidth={1.75}
      />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  hit: { justifyContent: "center", alignItems: "center" },
});
