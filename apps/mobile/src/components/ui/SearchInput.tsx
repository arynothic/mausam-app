import { useState } from "react";
import { Pressable, StyleSheet, TextInput, View, type TextInputProps } from "react-native";
import { useTheme } from "@/theme/ThemeProvider";
import { minTouchTarget, typography } from "@/theme/typography";
import { Icons } from "@/components/ui/icons";

interface Props extends Omit<TextInputProps, "style"> {
  value: string;
  onChangeText: (text: string) => void;
  onClear?: () => void;
}

export function SearchInput({ value, onChangeText, onClear, placeholder, ...rest }: Props) {
  const theme = useTheme();
  const [focused, setFocused] = useState(false);

  return (
    <View
      style={[
        styles.container,
        {
          minHeight: minTouchTarget,
          backgroundColor: theme.colors.surface,
          borderRadius: theme.radii.md,
          borderCurve: "continuous",
          borderColor: focused ? theme.colors.accent : theme.colors.borderStrong,
          paddingHorizontal: theme.spacing[3],
          gap: theme.spacing[2],
        },
      ]}
    >
      <Icons.Search
        size={18}
        color={focused ? theme.colors.accent : theme.colors.textTertiary}
        strokeWidth={1.85}
      />
      <TextInput
        {...rest}
        value={value}
        onChangeText={onChangeText}
        onFocus={(e) => {
          setFocused(true);
          rest.onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          rest.onBlur?.(e);
        }}
        placeholder={placeholder}
        placeholderTextColor={theme.colors.textTertiary}
        returnKeyType="search"
        autoCorrect={false}
        style={[
          styles.input,
          typography.body,
          { color: theme.colors.text },
        ]}
      />
      {value.length > 0 ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          hitSlop={10}
          onPress={() => {
            onChangeText("");
            onClear?.();
          }}
          style={[
            styles.clearBtn,
            { backgroundColor: theme.colors.surfaceMuted },
          ]}
        >
          <Icons.X size={14} color={theme.colors.textSecondary} strokeWidth={2} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
  },
  input: {
    flex: 1,
    paddingVertical: 10,
  },
  clearBtn: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
});
