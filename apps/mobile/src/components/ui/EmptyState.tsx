import { View } from "react-native";
import { useTheme } from "@/theme/ThemeProvider";
import { ThemedText } from "@/components/ui/Text";
import { Button } from "@/components/ui/Button";
import { Icons } from "@/components/ui/icons";

interface Props {
  title?: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  title = "Nothing here yet",
  message = "When data is available, it will show up in this space.",
  actionLabel,
  onAction,
}: Props) {
  const theme = useTheme();
  return (
    <View
      style={{
        alignItems: "center",
        paddingVertical: theme.spacing[8],
        paddingHorizontal: theme.spacing[4],
      }}
      accessibilityRole="text"
    >
      <Icons.Cloud size={36} color={theme.colors.textTertiary} strokeWidth={1.5} />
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
      {actionLabel && onAction ? (
        <View style={{ marginTop: theme.spacing[5], alignSelf: "stretch" }}>
          <Button label={actionLabel} onPress={onAction} />
        </View>
      ) : null}
    </View>
  );
}
