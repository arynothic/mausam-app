import { View } from "react-native";
import type { Severity } from "@mausam/shared";
import { useTheme } from "@/theme/ThemeProvider";
import { getSeverityStyles } from "@/components/ui/severity";
import { ThemedText } from "@/components/ui/Text";

interface Props {
  label: string;
  severity?: Severity;
}

export function Badge({ label, severity = "info" }: Props) {
  const theme = useTheme();
  const meta = getSeverityStyles(severity, theme.colors);
  const { Icon } = meta;
  return (
    <View
      accessibilityLabel={`${meta.label}: ${label}`}
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 5,
        alignSelf: "flex-start",
        paddingHorizontal: theme.spacing[2] + 2,
        paddingVertical: 4,
        borderRadius: theme.radii.pill,
        backgroundColor: meta.bg,
        borderWidth: StyleSheetBorder,
        borderColor: meta.border,
      }}
    >
      <Icon size={13} color={meta.fg} strokeWidth={1.9} />
      <ThemedText
        variant="micro"
        style={{ color: meta.fg, fontFamily: theme.fontFamily.semibold }}
      >
        {label}
      </ThemedText>
    </View>
  );
}

const StyleSheetBorder = 1;
