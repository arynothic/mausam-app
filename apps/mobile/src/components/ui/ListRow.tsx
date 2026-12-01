import type { ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import type { LucideIcon } from "lucide-react-native";
import { Check, ChevronRight } from "lucide-react-native";
import { useTheme } from "@/theme/ThemeProvider";
import { minTouchTarget } from "@/theme/typography";
import { ThemedText } from "@/components/ui/Text";

interface Props {
  title: string;
  subtitle?: string;
  icon?: LucideIcon;
  onPress?: () => void;
  trailing?: ReactNode;
  selected?: boolean;
  divider?: boolean;
}

export function ListRow({
  title,
  subtitle,
  icon: Icon,
  onPress,
  trailing,
  selected,
  divider,
}: Props) {
  const theme = useTheme();
  const content = (
    <View
      style={[
        styles.row,
        {
          minHeight: minTouchTarget + 4,
          paddingVertical: theme.spacing[3],
          gap: theme.spacing[3],
          borderBottomWidth: divider ? StyleSheet.hairlineWidth : 0,
          borderBottomColor: theme.colors.border,
        },
      ]}
    >
      {Icon ? (
        <View
          style={[
            styles.iconWrap,
            {
              backgroundColor: theme.colors.accentMuted,
              borderRadius: theme.radii.sm,
            },
          ]}
        >
          <Icon size={18} color={theme.colors.accent} strokeWidth={2} />
        </View>
      ) : null}
      <View style={styles.textWrap}>
        <ThemedText variant="body" color={selected ? "accent" : "primary"}>
          {title}
        </ThemedText>
        {subtitle ? (
          <ThemedText variant="bodySmall" color="secondary" style={{ marginTop: 2 }}>
            {subtitle}
          </ThemedText>
        ) : null}
      </View>
      {trailing ??
        (selected ? (
          <Check size={20} color={theme.colors.accent} strokeWidth={2.25} />
        ) : onPress ? (
          <ChevronRight size={18} color={theme.colors.textTertiary} />
        ) : null)}
    </View>
  );

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityState={selected !== undefined ? { selected } : undefined}
        accessibilityLabel={subtitle ? `${title}, ${subtitle}` : title}
        style={({ pressed }) => ({ opacity: pressed ? 0.72 : 1 })}
      >
        {content}
      </Pressable>
    );
  }
  return content;
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  iconWrap: {
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
  },
  textWrap: {
    flex: 1,
  },
});
