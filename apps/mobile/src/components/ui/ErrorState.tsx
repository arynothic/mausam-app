import { View } from "react-native";
import { useTheme } from "@/theme/ThemeProvider";
import { ThemedText } from "@/components/ui/Text";
import { Button } from "@/components/ui/Button";
import { Icons } from "@/components/ui/icons";

interface Props {
  title?: string;
  message?: string;
  onRetry?: () => void;
}

export function ErrorState({
  title = "Unable to load",
  message = "Check your connection and try again.",
  onRetry,
}: Props) {
  const theme = useTheme();
  return (
    <View
      style={{
        alignItems: "center",
        paddingVertical: theme.spacing[8],
        paddingHorizontal: theme.spacing[4],
      }}
      accessibilityRole="alert"
    >
      <Icons.WifiOff size={34} color={theme.colors.severity.warning.fg} strokeWidth={1.6} />
      <ThemedText
        variant="title2"
        accessibilityRole="header"
        style={{ marginTop: theme.spacing[4], textAlign: "center" }}
      >
        {title}
      </ThemedText>
      <ThemedText color="secondary" style={{ marginTop: theme.spacing[2], textAlign: "center" }}>
        {message}
      </ThemedText>
      {onRetry ? (
        <View style={{ marginTop: theme.spacing[5], alignSelf: "stretch" }}>
          <Button label="Try again" onPress={onRetry} />
        </View>
      ) : null}
    </View>
  );
}
