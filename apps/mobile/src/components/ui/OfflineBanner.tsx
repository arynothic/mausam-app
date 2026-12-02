import { View } from "react-native";
import { useTheme } from "@/theme/ThemeProvider";
import { ThemedText } from "@/components/ui/Text";
import { Icons } from "@/components/ui/icons";

interface Props {
  message: string;
}

export function OfflineBanner({ message }: Props) {
  const theme = useTheme();
  return (
    <View
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: theme.spacing[2],
        paddingHorizontal: theme.spacing[3],
        paddingVertical: theme.spacing[2] + 2,
        borderRadius: theme.radii.sm,
        borderCurve: "continuous",
        backgroundColor: theme.colors.surfaceSubtle,
        borderWidth: StyleSheetHairline,
        borderColor: theme.colors.border,
      }}
    >
      <Icons.WifiOff size={16} color={theme.colors.textSecondary} strokeWidth={1.75} />
      <ThemedText variant="bodySmall" color="secondary" style={{ flex: 1 }}>
        {message}
      </ThemedText>
    </View>
  );
}

const StyleSheetHairline = 1;
