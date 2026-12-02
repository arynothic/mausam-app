import type { ReactNode } from "react";
import { StyleSheet, View, type ViewStyle } from "react-native";
import { ThemedText } from "@/components/ui/Text";

interface Props {
  title: string;
  trailing?: ReactNode;
  style?: ViewStyle;
}

export function SectionHeader({ title, trailing, style }: Props) {
  return (
    <View style={[styles.row, style]}>
      <ThemedText variant="title3" accessibilityRole="header" style={styles.title}>
        {title}
      </ThemedText>
      {trailing}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  title: {
    flexShrink: 1,
  },
});
