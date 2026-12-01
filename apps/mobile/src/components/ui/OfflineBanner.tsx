import { View } from "react-native";
import { WifiOff } from "lucide-react-native";
import { useTheme } from "@/theme/ThemeProvider";
import { ThemedText } from "@/components/ui/Text";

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
        padding: theme.spacing[3],
        marginBottom: theme.spacing[3],
        borderRadius: theme.radii.lg,
        backgroundColor: theme.colors.surfaceMuted,
        borderWidth: 1,
        borderColor: theme.colors.border,
      }}
    >
      <WifiOff size={18} color={theme.colors.textSecondary} />
      <ThemedText variant="bodySmall" color="secondary" style={{ flex: 1 }}>
        {message}
      </ThemedText>
    </View>
  );
}
