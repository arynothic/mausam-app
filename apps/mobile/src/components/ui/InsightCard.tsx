import { Pressable, StyleSheet, View } from "react-native";
import type { InsightCard as InsightCardModel } from "@mausam/shared";
import { useTheme } from "@/theme/ThemeProvider";
import { getSeverityStyles } from "@/components/ui/severity";
import { ThemedText } from "@/components/ui/Text";
import { Badge } from "@/components/ui/Badge";
import { Gauge } from "@/components/ui/Gauge";
import { Icons } from "@/components/ui/icons";

interface Props {
  card: InsightCardModel;
  variant?: "featured" | "row";
  divider?: boolean;
  onWhyPress?: (card: InsightCardModel) => void;
  whyLabel?: string;
}

export function InsightCard({
  card,
  variant = "featured",
  divider = false,
  onWhyPress,
  whyLabel = "Why am I seeing this?",
}: Props) {
  const theme = useTheme();
  const meta = getSeverityStyles(card.severity, theme.colors);
  const { Icon } = meta;
  const rawScore = card.data.score;
  const hasGauge =
    variant === "featured" &&
    card.type === "run_suitability" &&
    typeof rawScore === "number" &&
    Number.isFinite(rawScore);

  if (variant === "row") {
    return (
      <View
        accessibilityLabel={`${card.title}. ${card.headline}`}
        style={[
          styles.rowWrap,
          {
            paddingVertical: theme.spacing[4],
            borderBottomWidth: divider ? StyleSheet.hairlineWidth : 0,
            borderBottomColor: theme.colors.border,
          },
        ]}
      >
        <View style={styles.rowHeader}>
          <View style={styles.rowTitleGroup}>
            <Icon size={15} color={meta.fg} strokeWidth={1.9} accessibilityElementsHidden />
            <ThemedText variant="label" color="secondary" numberOfLines={1} style={styles.flex1}>
              {card.title}
            </ThemedText>
          </View>

          {card.severity !== "info" ? (
            <ThemedText
              variant="micro"
              style={{ color: meta.fg, fontFamily: theme.fontFamily.semibold }}
            >
              {meta.label}
            </ThemedText>
          ) : null}

          {onWhyPress ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${whyLabel}: ${card.title}`}
              onPress={() => {
                onWhyPress(card);
              }}
              hitSlop={10}
              style={({ pressed }) => [
                styles.whyIconBtn,
                { opacity: pressed ? 0.6 : 1 },
              ]}
            >
              <Icons.HelpCircle size={16} color={theme.colors.textTertiary} strokeWidth={1.75} />
            </Pressable>
          ) : null}
        </View>

        <ThemedText variant="body" style={{ marginTop: theme.spacing[1], fontFamily: theme.fontFamily.medium }}>
          {card.headline}
        </ThemedText>

        {card.actionHint ? (
          <ThemedText variant="bodySmall" color="accent" style={{ marginTop: theme.spacing[1] }}>
            {card.actionHint}
          </ThemedText>
        ) : null}
      </View>
    );
  }

  return (
    <View
      accessibilityLabel={`${card.title}. ${card.headline}`}
      style={[
        styles.featured,
        {
          backgroundColor: theme.colors.surface,
          borderRadius: theme.radii.md,
          borderCurve: "continuous",
          borderColor: theme.colors.border,
          padding: theme.spacing[4],
        },
      ]}
    >
      <View style={styles.featuredTop}>
        <View style={styles.featuredTextCol}>
          <View style={styles.featuredMeta}>
            <ThemedText variant="label" color="secondary" numberOfLines={1} style={styles.flex1}>
              {card.title}
            </ThemedText>
            <Badge severity={card.severity} label={meta.label} />
          </View>

          <ThemedText variant="title2" style={{ marginTop: theme.spacing[2] }}>
            {card.headline}
          </ThemedText>

          {card.actionHint ? (
            <ThemedText variant="bodySmall" color="accent" style={{ marginTop: theme.spacing[2] }}>
              {card.actionHint}
            </ThemedText>
          ) : null}
        </View>

        {hasGauge ? (
          <View style={styles.gaugeCol}>
            <Gauge value={rawScore} label="" size={88} />
          </View>
        ) : null}
      </View>

      {onWhyPress ? (
        <View
          style={[
            styles.featuredFooter,
            {
              marginTop: theme.spacing[3],
              paddingTop: theme.spacing[3],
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
            hitSlop={10}
            style={({ pressed }) => [styles.whyTextBtn, { opacity: pressed ? 0.65 : 1 }]}
          >
            <Icons.HelpCircle size={14} color={theme.colors.accent} strokeWidth={1.85} />
            <ThemedText variant="caption" color="accent" style={{ fontFamily: theme.fontFamily.medium }}>
              {whyLabel}
            </ThemedText>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  flex1: {
    flex: 1,
  },
  rowWrap: {
    width: "100%",
  },
  rowHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  rowTitleGroup: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    minWidth: 0,
  },
  whyIconBtn: {
    minWidth: 32,
    minHeight: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  featured: {
    borderWidth: StyleSheet.hairlineWidth,
  },
  featuredTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  featuredTextCol: {
    flex: 1,
    minWidth: 0,
  },
  featuredMeta: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  gaugeCol: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 2,
  },
  featuredFooter: {
    borderTopWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    alignItems: "center",
  },
  whyTextBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    minHeight: 32,
  },
});
