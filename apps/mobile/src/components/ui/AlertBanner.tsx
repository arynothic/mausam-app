import { Pressable, StyleSheet, View } from "react-native";
import type { Severity } from "@mausam/shared";
import { useTheme } from "@/theme/ThemeProvider";
import { getSeverityStyles } from "@/components/ui/severity";
import { ThemedText } from "@/components/ui/Text";
import { Badge } from "@/components/ui/Badge";

interface Props {
  title: string;
  message: string;
  severity?: Severity;
  onPress?: () => void;
  areas?: string[];
  effectiveWindow?: string;
  recommendedActions?: string[];
  actionsLabel?: string;
}

export function AlertBanner({
  title,
  message,
  severity = "warning",
  onPress,
  areas,
  effectiveWindow,
  recommendedActions,
  actionsLabel = "Recommended actions",
}: Props) {
  const theme = useTheme();
  const meta = getSeverityStyles(severity, theme.colors);
  const { Icon } = meta;

  const inner = (
    <View
      style={[
        styles.container,
        {
          gap: theme.spacing[3],
          padding: theme.spacing[4],
          borderRadius: theme.radii.md,
          borderCurve: "continuous",
          backgroundColor: meta.bg,
          borderColor: meta.border,
        },
      ]}
    >
      <View style={[styles.headerRow, { gap: theme.spacing[3] }]}>
        <Icon size={20} color={meta.fg} strokeWidth={1.9} accessibilityElementsHidden />
        <View style={styles.headerText}>
          <View style={styles.titleLine}>
            <ThemedText variant="title3" style={[styles.title, { color: meta.fg }]}>
              {title}
            </ThemedText>
            <Badge severity={severity} label={meta.label} />
          </View>
          {effectiveWindow ? (
            <ThemedText variant="caption" style={{ color: meta.fg, marginTop: 2 }}>
              {effectiveWindow}
            </ThemedText>
          ) : null}
          <ThemedText variant="bodySmall" style={{ color: meta.fg, marginTop: theme.spacing[2] }}>
            {message}
          </ThemedText>
        </View>
      </View>

      {areas && areas.length > 0 ? (
        <ThemedText variant="caption" style={{ color: meta.fg }}>
          {areas.join(" · ")}
        </ThemedText>
      ) : null}

      {recommendedActions && recommendedActions.length > 0 ? (
        <View
          style={[
            styles.actionsBox,
            {
              borderTopColor: meta.border,
              paddingTop: theme.spacing[2],
              gap: 4,
            },
          ]}
        >
          <ThemedText variant="label" style={{ color: meta.fg }}>
            {actionsLabel}
          </ThemedText>
          {recommendedActions.map((act, i) => (
            <ThemedText key={i} variant="bodySmall" style={{ color: meta.fg }}>
              • {act}
            </ThemedText>
          ))}
        </View>
      ) : null}
    </View>
  );

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`${meta.label} alert: ${title}. ${message}`}
        style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1 })}
      >
        {inner}
      </Pressable>
    );
  }
  return (
    <View accessibilityRole="alert" accessibilityLabel={`${title}. ${message}`}>
      {inner}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  headerText: {
    flex: 1,
    minWidth: 0,
  },
  titleLine: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  title: {
    flex: 1,
  },
  actionsBox: {
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
