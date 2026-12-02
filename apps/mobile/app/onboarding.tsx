import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import {
  INDIA_SEED_LOCATIONS,
  PERSONA_DEFINITIONS,
  seedToNamedLocation,
  type NamedLocation,
  type PersonaId,
} from "@mausam/shared";
import {
  AlertBanner,
  Button,
  Icons,
  ListRow,
  PERSONA_ICONS,
  Pill,
  Screen,
  ScreenTitle,
  SearchInput,
  SectionHeader,
  Skeleton,
  ThemedText,
} from "@/components/ui";
import { useTheme } from "@/theme/ThemeProvider";
import { useProfileStore } from "@/store/profileStore";
import { useLocationController } from "@/hooks/useLocationController";
import { useLocationSearch } from "@/hooks/useMausamQueries";
import { describeLocationError } from "@/lib/locationErrorMessage";
import { useI18n } from "@/i18n";

export default function OnboardingScreen() {
  const theme = useTheme();
  const { t } = useI18n();
  const completeOnboarding = useProfileStore((s) => s.completeOnboarding);
  const {
    detecting,
    gpsError,
    detectAndUseCurrentLocation,
    openSettings,
    clearGpsError,
  } = useLocationController();

  const seeds = INDIA_SEED_LOCATIONS.slice(0, 6).map(seedToNamedLocation);
  const fallbackLocation: NamedLocation = seeds[0] ?? {
    id: "in-delhi",
    name: "New Delhi",
    district: "Central Delhi",
    state: "Delhi",
    country: "IN",
    point: { lat: 28.6139, lon: 77.209 },
  };
  const [persona, setPersona] = useState<PersonaId>("general");
  const [selectedLocation, setSelectedLocation] = useState<NamedLocation>(fallbackLocation);
  const [selectedViaGps, setSelectedViaGps] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { data: searchData, isFetching: searching } = useLocationSearch(searchQuery);
  const locationErrInfo = describeLocationError(gpsError, t);

  const handleUseGps = async () => {
    setError(null);
    const detected = await detectAndUseCurrentLocation({
      requestPermission: true,
      activate: false,
    });
    if (detected) {
      setSelectedLocation(detected);
      setSelectedViaGps(true);
      setSearchQuery("");
    }
  };

  const finish = async () => {
    setLoading(true);
    setError(null);
    try {
      await completeOnboarding(persona, selectedLocation, { isGps: selectedViaGps });
      router.replace("/(tabs)");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save profile");
    } finally {
      setLoading(false);
    }
  };

  const hasQuery = searchQuery.trim().length >= 2;

  return (
    <Screen
      scroll
      accessibilityLabel="Onboarding"
      scrollProps={{ keyboardShouldPersistTaps: "handled" }}
    >
      <View style={{ paddingTop: theme.spacing[2], paddingBottom: theme.spacing[6] }}>
        <ScreenTitle>{t("onboarding.title")}</ScreenTitle>
        <ThemedText color="secondary" style={{ marginTop: theme.spacing[2] }}>
          {t("onboarding.subtitle")}
        </ThemedText>
      </View>

      <SectionHeader title={t("onboarding.lens")} />
      <View
        style={{
          marginTop: theme.spacing[3],
          borderTopWidth: StyleSheet.hairlineWidth,
          borderBottomWidth: StyleSheet.hairlineWidth,
          borderColor: theme.colors.border,
        }}
      >
        {PERSONA_DEFINITIONS.map((p, idx) => {
          const selected = persona === p.id;
          const Icon = PERSONA_ICONS[p.id];
          const isLast = idx === PERSONA_DEFINITIONS.length - 1;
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
                styles.personaRow,
                {
                  paddingVertical: theme.spacing[4],
                  borderBottomWidth: isLast ? 0 : StyleSheet.hairlineWidth,
                  borderBottomColor: theme.colors.border,
                  opacity: pressed ? 0.72 : 1,
                },
              ]}
            >
              <View
                style={[
                  styles.personaIconWrap,
                  {
                    borderRadius: theme.radii.sm,
                    borderCurve: "continuous",
                    backgroundColor: selected
                      ? theme.colors.accentMuted
                      : theme.colors.surfaceSubtle,
                  },
                ]}
              >
                <Icon
                  size={20}
                  color={selected ? theme.colors.accent : theme.colors.textSecondary}
                  strokeWidth={1.85}
                />
              </View>
              <View style={styles.personaText}>
                <ThemedText
                  variant="title3"
                  color={selected ? "accent" : "primary"}
                >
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
                  <Icons.Check size={14} color={theme.colors.onAccent} strokeWidth={2.5} />
                </View>
              ) : (
                <View
                  style={[
                    styles.radioRing,
                    { borderColor: theme.colors.borderStrong },
                  ]}
                />
              )}
            </Pressable>
          );
        })}
      </View>

      <SectionHeader
        title={t("onboarding.city")}
        trailing={<Icons.MapPin size={16} color={theme.colors.textTertiary} strokeWidth={1.75} />}
        style={{ marginTop: theme.spacing[7] }}
      />

      <ThemedText variant="bodySmall" color="secondary" style={{ marginTop: theme.spacing[2] }}>
        {t("onboarding.locationExplain")}
      </ThemedText>

      <View style={{ marginTop: theme.spacing[3], gap: theme.spacing[2] }}>
        <Button
          variant="secondary"
          label={detecting ? t("onboarding.detectingLocation") : t("onboarding.useCurrentLocation")}
          loading={detecting}
          onPress={() => {
            void handleUseGps();
          }}
        />

        {selectedViaGps ? (
          <View
            style={[
              styles.detectedNotice,
              {
                borderColor: theme.colors.accent,
                backgroundColor: theme.colors.accentMuted,
                borderRadius: theme.radii.sm,
                paddingHorizontal: theme.spacing[3],
                paddingVertical: theme.spacing[2] + 2,
              },
            ]}
          >
            <Icons.LocateFixed size={16} color={theme.colors.accent} strokeWidth={2} />
            <ThemedText variant="bodySmall" style={{ flex: 1 }}>
              {t("onboarding.detectedPrefix")} {selectedLocation.name} (
              {selectedLocation.point.lat.toFixed(2)}°, {selectedLocation.point.lon.toFixed(2)}°)
            </ThemedText>
          </View>
        ) : null}

        {locationErrInfo ? (
          <View style={{ gap: theme.spacing[2] }}>
            <AlertBanner
              severity="caution"
              title={t("places.gpsSection")}
              message={locationErrInfo.message}
            />
            {locationErrInfo.canOpenSettings ? (
              <Button
                variant="ghost"
                label={t("places.openSettings")}
                onPress={() => {
                  void openSettings();
                }}
              />
            ) : null}
          </View>
        ) : null}
      </View>

      <ThemedText
        variant="label"
        color="tertiary"
        style={{ marginTop: theme.spacing[5], marginBottom: theme.spacing[2] }}
      >
        {t("onboarding.orChooseCity")}
      </ThemedText>

      <SearchInput
        value={searchQuery}
        onChangeText={setSearchQuery}
        placeholder={t("places.search")}
        accessibilityLabel={t("places.search")}
      />

      {hasQuery ? (
        <View
          style={{
            marginTop: theme.spacing[3],
            borderTopWidth: StyleSheet.hairlineWidth,
            borderBottomWidth: StyleSheet.hairlineWidth,
            borderColor: theme.colors.border,
          }}
        >
          {searching ? (
            <View style={{ paddingVertical: theme.spacing[2], gap: theme.spacing[2] }}>
              <Skeleton height={48} />
            </View>
          ) : searchData && searchData.locations.length > 0 ? (
            searchData.locations.slice(0, 4).map((loc, idx, arr) => (
              <ListRow
                key={loc.id}
                icon={Icons.MapPin}
                title={loc.name}
                subtitle={
                  [loc.district, loc.state].filter(Boolean).join(" · ") || loc.country
                }
                selected={selectedLocation.id === loc.id && !selectedViaGps}
                divider={idx < arr.length - 1}
                onPress={() => {
                  void Haptics.selectionAsync();
                  clearGpsError();
                  setSelectedLocation(loc);
                  setSelectedViaGps(false);
                }}
              />
            ))
          ) : (
            <ThemedText
              variant="bodySmall"
              color="secondary"
              style={{ paddingVertical: theme.spacing[3] }}
            >
              {t("places.noResults")}
            </ThemedText>
          )}
        </View>
      ) : (
        <View style={[styles.cityGrid, { gap: theme.spacing[2], marginTop: theme.spacing[3] }]}>
          {seeds.map((s) => (
            <Pill
              key={s.id}
              label={s.name}
              selected={selectedLocation.id === s.id && !selectedViaGps}
              onPress={() => {
                void Haptics.selectionAsync();
                clearGpsError();
                setSelectedLocation(s);
                setSelectedViaGps(false);
              }}
            />
          ))}
        </View>
      )}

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
  personaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  personaIconWrap: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  personaText: {
    flex: 1,
  },
  checkCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  radioRing: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
  },
  detectedNotice: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderWidth: StyleSheet.hairlineWidth,
  },
  cityGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
});
