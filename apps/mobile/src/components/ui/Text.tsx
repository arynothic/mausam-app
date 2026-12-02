import { Text, type TextProps } from "react-native";
import { useTheme } from "@/theme/ThemeProvider";
import { typography } from "@/theme/typography";

type Variant = keyof typeof typography;
export type TextColorRole = "primary" | "secondary" | "tertiary" | "accent" | "onAccent";

type Props = TextProps & {
  variant?: Variant;
  color?: TextColorRole;
  numeric?: boolean;
};

export function ThemedText({
  variant = "body",
  color = "primary",
  numeric = false,
  style,
  ...rest
}: Props) {
  const theme = useTheme();
  const colorMap: Record<TextColorRole, string> = {
    primary: theme.colors.text,
    secondary: theme.colors.textSecondary,
    tertiary: theme.colors.textTertiary,
    accent: theme.colors.accent,
    onAccent: theme.colors.onAccent,
  };

  return (
    <Text
      {...rest}
      style={[
        typography[variant],
        { color: colorMap[color] },
        numeric ? { fontVariant: ["tabular-nums"] } : undefined,
        style,
      ]}
    />
  );
}

export function ScreenTitle(props: TextProps) {
  return <ThemedText variant="title1" accessibilityRole="header" {...props} />;
}
