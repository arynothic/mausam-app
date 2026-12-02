import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { Check, CloudSun, LocateFixed, MapPin } from "lucide-react-native";
import {
  INDIA_SEED_LOCATIONS,
  PERSONA_DEFINITIONS,
  seedToNamedLocation,
  type NamedLocation,
  type PersonaId,
} from "@mausam/shared";
import { Screen, Button, ScreenTitle, ThemedText, Pill, SectionHeader } from "@/components/ui";
import { useTheme } from "@/theme/ThemeProvider";
import { useProfileStore } from "@/store/profileStore";
import { useLiveLocation } from "@/hooks/useLiveLocation";
import { useI18n } from "@/i18n";

export default function OnboardingScreen() {
  const theme = useTheme();
  const { t } = useI18n();
  const completeOnboarding = useProfileStore((s) => s.completeOnboarding);
  const { locate, locating, error: liveError, clearError } = useLiveLocation();
  const [persona, setPersona] = useState<PersonaId>("general");
  const [cityIndex, setCityIndex] = useState(0);
  const [detectedLocation, setDetectedLocation] = useState<NamedLocation | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const seeds = INDIA_SEED_LOCATIONS.slice(0, 6);

  const onUseLive = async () => {
    void Haptics.selectionAsync();
    const detected = await locate({ applyToProfile: false });
    if (detected) {
      setDetectedLocation(detected);
    }
  };

  const finish = async () => {
    const seed = seeds[cityIndex];
    const targetLocation = detectedLocation ?? (seed ? seedToNamedLocation(seed) : null);
    if (!targetLocation) return;
    setLoading(true);
    setError(null);
    try {
      await completeOnboarding(persona, targetLocation);
      router.replace("/(tabs)");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save profile");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen scroll accessibilityLabel="Onboarding">
      <View
        style={[
          styles.heroHeader,
          {
            backgroundColor: theme.colors.accentMuted,
            borderRadius: theme.radii.xl,
            padding: theme.spacing[5],
            marginBottom: theme.spacing[6],
          },
        ]}
      >
        <View
          style={[
            styles.brandBadge,
            { backgroundColor: theme.colors.surface, borderRadius: theme.radii.md },
          ]}
        >
          <CloudSun size={24} color={theme.colors.accent} strokeWidth={2} />
        </View>
        <ScreenTitle style={{ marginTop: theme.spacing[3] }}>{t("onboarding.title")}</ScreenTitle>
        <ThemedText color="secondary" style={{ marginTop: theme.spacing[2] }}>
          {t("onboarding.subtitle")}
        </ThemedText>
      </View>

      <SectionHeader title={t("onboarding.lens")} />
      <View style={{ gap: theme.spacing[2], marginTop: theme.spacing[3] }}>
        {PERSONA_DEFINITIONS.map((p) => {
          const selected = persona === p.id;
          return (
            <Pressable
              key={p.id}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              onPress={() => {
                void Haptics.selectionAsync();
                setPersona(p.id);
              }}
              style={({ pressed }) => [
                styles.personaCard,
                {
                  padding: theme.spacing[4],
                  borderRadius: theme.radii.lg,
                  backgroundColor: selected ? theme.colors.accentMuted : theme.colors.surface,
                  borderColor: selected ? theme.colors.accent : theme.colors.border,
                  opacity: pressed ? 0.9 : 1,
                },
              ]}
            >
              <ThemedText style={styles.emoji}>{p.emoji}</ThemedText>
              <View style={styles.personaText}>
                <ThemedText variant="title3" color={selected ? "accent" : "primary"}>
                  {t(`personas.${p.id}Label`)}
                </ThemedText>
                <ThemedText variant="bodySmall" color="secondary" style={{ marginTop: 2 }}>
                  {t(`personas.${p.id}Desc`)}
                </ThemedText>
              </View>
              {selected ? (
                <View
                  style={[
                    styles.checkCircle,
                    { backgroundColor: theme.colors.accent },
                  ]}
                >
                  <Check size={14} color={theme.colors.surface} strokeWidth={2.5} />
                </View>
              ) : null}
            </Pressable>
          );
        })}
      </View>

      <SectionHeader
        title={t("onboarding.city")}
        trailing={<MapPin size={18} color={theme.colors.textTertiary} />}
        style={{ marginTop: theme.spacing[7] }}
      />
      <View style={{ marginTop: theme.spacing[3], gap: theme.spacing[2] }}>
        <Button
          label={
            locating
              ? t("onboarding.locating")
              : detectedLocation
                ? `${t("places.liveBadge")}: ${detectedLocation.name}`
                : t("onboarding.useLiveLocation")
          }
          variant={detectedLocation ? "primary" : "secondary"}
          loading={locating}
          onPress={() => {
            void onUseLive();
          }}
        />
        {liveError ? (
          <ThemedText
            variant="bodySmall"
            style={{ color: theme.colors.severity.severe.fg }}
          >
            {liveError}
          </ThemedText>
        ) : null}
      </View>
      <View style={[styles.cityGrid, { gap: theme.spacing[2], marginTop: theme.spacing[3] }]}>
        {seeds.map((s, i) => (
          <Pill
            key={s.id}
            label={s.name}
            selected={!detectedLocation && cityIndex === i}
            onPress={() => {
              void Haptics.selectionAsync();
              clearError();
              setDetectedLocation(null);
              setCityIndex(i);
            }}
          />
        ))}
      </View>

      {detectedLocation ? (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginTop: theme.spacing[2] }}>
          <LocateFixed size={14} color={theme.colors.accent} />
          <ThemedText variant="caption" color="accent">
            {[detectedLocation.name, detectedLocation.state].filter(Boolean).join(", ")}
          </ThemedText>
        </View>
      ) : null}

      {error ? (
        <ThemedText
          variant="bodySmall"
          style={{ color: theme.colors.severity.severe.fg, marginTop: theme.spacing[4] }}
        >
          {error}
        </ThemedText>
      ) : null}

      <View style={{ marginTop: theme.spacing[8] }}>
        <Button
          label={t("onboarding.cta")}
          loading={loading}
          onPress={() => {
            void finish();
          }}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  heroHeader: {},
  brandBadge: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  personaCard: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    gap: 14,
  },
  emoji: {
    fontSize: 26,
    lineHeight: 32,
  },
  personaText: {
    flex: 1,
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  cityGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
});
