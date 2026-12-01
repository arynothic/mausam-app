import * as Haptics from "expo-haptics";
import { ScrollView } from "react-native";
import { PERSONA_DEFINITIONS, type PersonaId } from "@mausam/shared";
import { useTheme } from "@/theme/ThemeProvider";
import { useI18n } from "@/i18n";
import { Pill } from "@/components/ui/Pill";

interface Props {
  personas: PersonaId[];
  active: PersonaId;
  onChange: (id: PersonaId) => void;
}

export function PersonaSwitcher({ personas, active, onChange }: Props) {
  const theme = useTheme();
  const { t } = useI18n();
  const options = PERSONA_DEFINITIONS.filter((p) => personas.includes(p.id));

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      accessibilityLabel="Persona switcher"
      contentContainerStyle={{ gap: theme.spacing[2], paddingVertical: theme.spacing[2] }}
    >
      {options.map((p) => {
        const label = t(`personas.${p.id}Label`);
        return (
          <Pill
            key={p.id}
            label={`${p.emoji} ${label}`}
            selected={p.id === active}
            onPress={() => {
              if (p.id !== active) {
                void Haptics.selectionAsync();
                onChange(p.id);
              }
            }}
          />
        );
      })}
    </ScrollView>
  );
}
