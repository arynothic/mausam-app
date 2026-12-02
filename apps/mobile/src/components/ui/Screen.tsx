import type { PropsWithChildren, ReactNode } from "react";
import {
  ScrollView,
  StyleSheet,
  View,
  type ScrollViewProps,
  type ViewStyle,
} from "react-native";
import { SafeAreaView, type Edge } from "react-native-safe-area-context";
import { useTheme } from "@/theme/ThemeProvider";

type Props = PropsWithChildren<{
  scroll?: boolean;
  edges?: Edge[];
  padded?: boolean;
  style?: ViewStyle;
  contentContainerStyle?: ViewStyle;
  scrollProps?: ScrollViewProps;
  header?: ReactNode;
  accessibilityLabel?: string;
}>;

export function Screen({
  children,
  scroll = false,
  edges = ["top", "bottom"],
  padded = true,
  style,
  contentContainerStyle,
  scrollProps,
  header,
  accessibilityLabel,
}: Props) {
  const theme = useTheme();
  const horizontal = padded ? theme.spacing[5] : 0;
  const topPad = padded ? (header ? theme.spacing[2] : theme.spacing[4]) : 0;

  const body = scroll ? (
    <ScrollView
      contentContainerStyle={[
        styles.scrollContent,
        {
          paddingHorizontal: horizontal,
          paddingTop: topPad,
        },
        contentContainerStyle,
      ]}
      showsVerticalScrollIndicator={false}
      {...scrollProps}
    >
      {children}
    </ScrollView>
  ) : (
    <View
      style={[
        styles.fill,
        { paddingHorizontal: horizontal, paddingTop: topPad },
        contentContainerStyle,
      ]}
    >
      {children}
    </View>
  );

  return (
    <SafeAreaView
      edges={edges}
      accessibilityLabel={accessibilityLabel}
      style={[styles.fill, { backgroundColor: theme.colors.background }, style]}
    >
      {header}
      {body}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  scrollContent: { paddingBottom: 40 },
});
