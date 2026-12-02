import * as Haptics from "expo-haptics";
import { ScrollView, StyleSheet } from "react-native";
import { PERSONA_DEFINITIONS, type PersonaId } from "@mausam/shared";
import { useTheme } from "@/theme/ThemeProvider";
import type { HeroPalette } from "@/theme";
import { useI18n } from "@/i18n";
import { PERSONA_ICONS } from "@/components/ui/icons";
import { PressableScale } from "@/components/ui/PressableScale";
import { ThemedText } from "@/components/ui/Text";

interface Props {
  personas: PersonaId[];
  active: PersonaId;
  onChange: (id: PersonaId) => void;
  heroPalette?: HeroPalette;
}

/**
 * Minimalist horizontal persona lens bar using vector icons (no emojis).
 * Adapts smoothly to atmospheric sky surfaces when heroPalette is provided.
 */
export function PersonaSwitcher({ personas, active, onChange, heroPalette }: Props) {
  const theme = useTheme();
  const { t } = useI18n();
  const options = PERSONA_DEFINITIONS.filter((p) => personas.includes(p.id));

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      accessibilityLabel="Persona switcher"
      contentContainerStyle={{ gap: theme.spacing[2], paddingVertical: theme.spacing[1] }}
    >
      {options.map((p) => {
        const selected = p.id === active;
        const label = t(`personas.${p.id}Label`);
        const Icon = PERSONA_ICONS[p.id];

        const bg = heroPalette
          ? selected
            ? heroPalette.chipActiveBg
            : heroPalette.chipBg
          : selected
            ? theme.colors.accent
            : theme.colors.surface;
        const borderColor = heroPalette
          ? selected
            ? heroPalette.chipActiveBg
            : heroPalette.hairline
          : selected
            ? theme.colors.accent
            : theme.colors.border;
        const ink = heroPalette
          ? selected
            ? heroPalette.chipActiveInk
            : heroPalette.ink
          : selected
            ? theme.colors.onAccent
            : theme.colors.textSecondary;

        return (
          <PressableScale
            key={p.id}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            accessibilityLabel={label}
            onPress={() => {
              if (p.id !== active) {
                void Haptics.selectionAsync();
                onChange(p.id);
              }
            }}
            contentStyle={[
              styles.chip,
              {
                borderRadius: theme.radii.pill,
                borderCurve: "continuous",
                backgroundColor: bg,
                borderColor,
                paddingHorizontal: theme.spacing[3],
              },
            ]}
          >
            <Icon size={14} color={ink} strokeWidth={1.85} />
            <ThemedText
              variant="label"
              style={{
                color: ink,
                fontFamily: selected ? theme.fontFamily.semibold : theme.fontFamily.medium,
              }}
            >
              {label}
            </ThemedText>
          </PressableScale>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: 40,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderWidth: StyleSheet.hairlineWidth,
  },
});
