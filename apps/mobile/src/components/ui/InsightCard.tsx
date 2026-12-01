import { Pressable, StyleSheet, View } from "react-native";
import type { InsightCard as InsightCardModel } from "@mausam/shared";
import { HelpCircle } from "lucide-react-native";
import { useTheme } from "@/theme/ThemeProvider";
import { getSeverityStyles } from "@/components/ui/severity";
import { Card } from "@/components/ui/Card";
import { ThemedText } from "@/components/ui/Text";
import { Badge } from "@/components/ui/Badge";

interface Props {
  card: InsightCardModel;
  onWhyPress?: (card: InsightCardModel) => void;
  whyLabel?: string;
}

export function InsightCard({ card, onWhyPress, whyLabel = "Why am I seeing this?" }: Props) {
  const theme = useTheme();
  const meta = getSeverityStyles(card.severity, theme.colors);
  const { Icon } = meta;

  return (
    <Card
      accessibilityLabel={`${card.title}. ${card.headline}`}
      style={{
        borderLeftWidth: 3,
        borderLeftColor: meta.fg,
      }}
    >
      <View style={[styles.topRow, { gap: theme.spacing[3] }]}>
        <View
          style={[
            styles.iconBox,
            {
              borderRadius: theme.radii.md,
              backgroundColor: meta.bg,
              borderColor: meta.border,
            },
          ]}
        >
          <Icon size={20} color={meta.fg} strokeWidth={2} />
        </View>
        <View style={styles.content}>
          <View style={styles.titleRow}>
            <ThemedText variant="label" color="secondary" style={styles.titleText}>
              {card.title}
            </ThemedText>
            <Badge severity={card.severity} label={meta.label} />
          </View>
          <ThemedText variant="title3" style={{ marginTop: theme.spacing[1] }}>
            {card.headline}
          </ThemedText>
          {card.actionHint ? (
            <ThemedText variant="bodySmall" color="accent" style={{ marginTop: theme.spacing[2] }}>
              {card.actionHint}
            </ThemedText>
          ) : null}
        </View>
      </View>

      {onWhyPress ? (
        <View
          style={[
            styles.footer,
            {
              marginTop: theme.spacing[3],
              paddingTop: theme.spacing[2],
              borderTopColor: theme.colors.border,
            },
          ]}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${whyLabel}: ${card.whyExplanation}`}
            onPress={() => {
              onWhyPress(card);
            }}
            hitSlop={8}
            style={({ pressed }) => [
              styles.whyBtn,
              { opacity: pressed ? 0.65 : 1 },
            ]}
          >
            <HelpCircle size={14} color={theme.colors.accent} strokeWidth={2} />
            <ThemedText variant="caption" color="accent">
              {whyLabel}
            </ThemedText>
          </Pressable>
        </View>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  topRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  iconBox: {
    padding: 10,
    borderWidth: 1,
  },
  content: {
    flex: 1,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  titleText: {
    flex: 1,
  },
  footer: {
    borderTopWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    alignItems: "center",
  },
  whyBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 2,
  },
});
