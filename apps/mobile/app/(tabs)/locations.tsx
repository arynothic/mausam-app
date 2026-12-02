import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import type { NamedLocation } from "@mausam/shared";
import {
  AlertBanner,
  Button,
  EmptyState,
  ErrorState,
  Icons,
  ListRow,
  Screen,
  ScreenTitle,
  SearchInput,
  SectionHeader,
  Skeleton,
  ThemedText,
} from "@/components/ui";
import { useTheme } from "@/theme/ThemeProvider";
import { useLocationController } from "@/hooks/useLocationController";
import { useLocationSearch } from "@/hooks/useMausamQueries";
import { useActiveLocation, useProfileStore } from "@/store/profileStore";
import { describeLocationError } from "@/lib/locationErrorMessage";
import { minTouchTarget } from "@/theme/typography";
import { useI18n } from "@/i18n";

export default function LocationsScreen() {
  const theme = useTheme();
  const { t } = useI18n();
  const [q, setQ] = useState("");
  const loc = useActiveLocation();
  const savedLocations = useProfileStore((s) => s.profile?.locations ?? []);
  const gpsLocation = useProfileStore((s) => s.gpsLocation);
  const gpsSource = useProfileStore((s) => s.gpsSource);
  const useGpsLocation = useProfileStore((s) => s.useGpsLocation);
  const setPrimaryLocation = useProfileStore((s) => s.setPrimaryLocation);
  const setUseGpsLocation = useProfileStore((s) => s.setUseGpsLocation);
  const toggleSavedLocation = useProfileStore((s) => s.toggleSavedLocation);
  const removeSavedLocation = useProfileStore((s) => s.removeSavedLocation);
  const syncProfile = useProfileStore((s) => s.syncProfile);

  const {
    detecting,
    gpsError,
    detectAndUseCurrentLocation,
    openSettings,
  } = useLocationController();
  const { data, isFetching, isError, refetch } = useLocationSearch(q);

  const locationErrInfo = describeLocationError(gpsError, t);

  const selectSavedOrSearched = (location: NamedLocation) => {
    void Haptics.selectionAsync();
    setPrimaryLocation(location);
    void syncProfile().catch(() => undefined);
    router.navigate("/(tabs)");
  };

  const handleActivateGps = async () => {
    void Haptics.selectionAsync();
    const detected = await detectAndUseCurrentLocation({
      requestPermission: true,
      activate: true,
    });
    if (detected) {
      router.navigate("/(tabs)");
    }
  };

  const handleUseCachedGps = () => {
    if (!gpsLocation) return;
    void Haptics.selectionAsync();
    setUseGpsLocation(true);
    router.navigate("/(tabs)");
  };

  const hasQuery = q.trim().length >= 2;

  return (
    <Screen
      scroll
      edges={["top"]}
      scrollProps={{ keyboardShouldPersistTaps: "handled" }}
    >
      <ScreenTitle>{t("places.title")}</ScreenTitle>
      <ThemedText variant="bodySmall" color="secondary" style={{ marginTop: theme.spacing[1] }}>
        {t("places.current")}: {loc?.name ?? "—"}
        {useGpsLocation && gpsLocation ? ` (${t("home.gpsBadge")})` : ""}
      </ThemedText>

      {/* Current GPS Location */}
      <View style={{ marginTop: theme.spacing[6] }}>
        <SectionHeader
          title={t("places.gpsSection")}
          trailing={
            <Icons.Navigation size={15} color={theme.colors.textTertiary} strokeWidth={1.8} />
          }
          style={{ marginBottom: theme.spacing[2] }}
        />

        {gpsLocation ? (
          <View
            style={{
              borderTopWidth: StyleSheet.hairlineWidth,
              borderBottomWidth: StyleSheet.hairlineWidth,
              borderColor: theme.colors.border,
            }}
          >
            <ListRow
              icon={Icons.LocateFixed}
              title={gpsLocation.name}
              subtitle={`${[gpsLocation.district, gpsLocation.state].filter(Boolean).join(" · ") || gpsLocation.country} · ${gpsLocation.point.lat.toFixed(2)}°, ${gpsLocation.point.lon.toFixed(2)}°${gpsSource === "last_known" ? ` · ${t("places.gpsLastKnown")}` : ""}`}
              selected={useGpsLocation}
              onPress={handleUseCachedGps}
            />
          </View>
        ) : (
          <ThemedText variant="bodySmall" color="secondary" style={{ marginBottom: theme.spacing[3] }}>
            {t("places.gpsExplain")}
          </ThemedText>
        )}

        <View style={{ marginTop: theme.spacing[3], gap: theme.spacing[2] }}>
          <Button
            variant={gpsLocation ? "secondary" : "primary"}
            label={
              detecting
                ? t("onboarding.detectingLocation")
                : gpsLocation
                  ? t("places.refreshGps")
                  : t("places.useGps")
            }
            loading={detecting}
            onPress={() => {
              void handleActivateGps();
            }}
          />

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
      </View>

      {/* City Search */}
      <View style={{ marginTop: theme.spacing[6] }}>
        <SearchInput
          value={q}
          onChangeText={setQ}
          placeholder={t("places.search")}
          accessibilityLabel={t("places.search")}
        />
      </View>

      {hasQuery ? (
        <View style={{ marginTop: theme.spacing[6] }}>
          <SectionHeader title={t("places.results")} style={{ marginBottom: theme.spacing[2] }} />
          {isFetching ? (
            <View style={{ gap: theme.spacing[2], marginTop: theme.spacing[2] }}>
              <Skeleton height={56} />
              <Skeleton height={56} />
            </View>
          ) : isError ? (
            <ErrorState
              message={t("places.networkError")}
              onRetry={() => {
                void refetch();
              }}
            />
          ) : data && data.locations.length > 0 ? (
            <View
              style={{
                borderTopWidth: StyleSheet.hairlineWidth,
                borderBottomWidth: StyleSheet.hairlineWidth,
                borderColor: theme.colors.border,
              }}
            >
              {data.locations.map((location, index) => {
                const isSaved = savedLocations.some((s) => s.id === location.id);
                return (
                  <ListRow
                    key={location.id}
                    icon={Icons.MapPin}
                    title={location.name}
                    subtitle={
                      [location.district, location.state, location.country]
                        .filter(Boolean)
                        .join(" · ")
                    }
                    selected={!useGpsLocation && location.id === loc?.id}
                    divider={index < data.locations.length - 1}
                    trailing={
                      <Pressable
                        hitSlop={10}
                        accessibilityRole="button"
                        accessibilityLabel={
                          isSaved ? t("places.savedFavourite") : t("places.saveFavourite")
                        }
                        onPress={() => {
                          void Haptics.selectionAsync();
                          toggleSavedLocation(location);
                          void syncProfile().catch(() => undefined);
                        }}
                        style={styles.trailingIconBtn}
                      >
                        <Icons.Star
                          size={18}
                          color={isSaved ? theme.colors.accent : theme.colors.textTertiary}
                          fill={isSaved ? theme.colors.accent : "none"}
                          strokeWidth={1.85}
                        />
                      </Pressable>
                    }
                    onPress={() => {
                      selectSavedOrSearched(location);
                    }}
                  />
                );
              })}
            </View>
          ) : (
            <EmptyState title={t("places.noResults")} message={t("places.search")} />
          )}
        </View>
      ) : null}

      {/* Saved Favourites */}
      {savedLocations.length > 0 ? (
        <View style={{ marginTop: theme.spacing[6] }}>
          <SectionHeader title={t("places.saved")} style={{ marginBottom: theme.spacing[2] }} />
          <View
            style={{
              borderTopWidth: StyleSheet.hairlineWidth,
              borderBottomWidth: StyleSheet.hairlineWidth,
              borderColor: theme.colors.border,
            }}
          >
            {savedLocations.map((location, index) => {
              const isSelected = !useGpsLocation && location.id === loc?.id;
              return (
                <ListRow
                  key={location.id}
                  icon={Icons.Bookmark}
                  title={location.name}
                  subtitle={
                    [location.district, location.state].filter(Boolean).join(" · ") ||
                    location.country
                  }
                  selected={isSelected}
                  divider={index < savedLocations.length - 1}
                  trailing={
                    <View style={styles.savedTrailing}>
                      {isSelected ? (
                        <Icons.Check
                          size={18}
                          color={theme.colors.accent}
                          strokeWidth={2.25}
                        />
                      ) : null}
                      {savedLocations.length > 1 ? (
                        <Pressable
                          hitSlop={10}
                          accessibilityRole="button"
                          accessibilityLabel={t("places.removeFavourite")}
                          onPress={() => {
                            void Haptics.selectionAsync();
                            removeSavedLocation(location.id);
                            void syncProfile().catch(() => undefined);
                          }}
                          style={styles.trailingIconBtn}
                        >
                          <Icons.X
                            size={16}
                            color={theme.colors.textTertiary}
                            strokeWidth={1.85}
                          />
                        </Pressable>
                      ) : null}
                    </View>
                  }
                  onPress={() => {
                    selectSavedOrSearched(location);
                  }}
                />
              );
            })}
          </View>
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  trailingIconBtn: {
    minWidth: minTouchTarget,
    minHeight: minTouchTarget,
    alignItems: "center",
    justifyContent: "center",
  },
  savedTrailing: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
});
