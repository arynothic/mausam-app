import { useState } from "react";
import { Pressable, StyleSheet, TextInput, View, type TextInputProps } from "react-native";
import { Search, X } from "lucide-react-native";
import { useTheme } from "@/theme/ThemeProvider";
import { minTouchTarget, typography } from "@/theme/typography";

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
          minHeight: minTouchTarget + 4,
          backgroundColor: theme.colors.surface,
          borderRadius: theme.radii.lg,
          borderColor: focused ? theme.colors.accent : theme.colors.border,
          paddingHorizontal: theme.spacing[3],
          gap: theme.spacing[2],
        },
      ]}
    >
      <Search
        size={18}
        color={focused ? theme.colors.accent : theme.colors.textTertiary}
        strokeWidth={2}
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
          hitSlop={8}
          onPress={() => {
            onChangeText("");
            onClear?.();
          }}
          style={[
            styles.clearBtn,
            { backgroundColor: theme.colors.surfaceMuted },
          ]}
        >
          <X size={14} color={theme.colors.textSecondary} strokeWidth={2.25} />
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
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
});
