import { useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { LocateFixed, MapPin } from "lucide-react-native";
import type { NamedLocation } from "@mausam/shared";
import {
  Screen,
  ScreenTitle,
  ThemedText,
  Card,
  ListRow,
  SearchInput,
  SectionHeader,
  EmptyState,
  Skeleton,
  ErrorState,
} from "@/components/ui";
import { useTheme } from "@/theme/ThemeProvider";
import { useLocationSearch } from "@/hooks/useMausamQueries";
import { useLiveLocation } from "@/hooks/useLiveLocation";
import { useActiveLocation, useProfileStore } from "@/store/profileStore";
import { useI18n } from "@/i18n";
import { formatCoordinates, LIVE_LOCATION_ID } from "@/lib/location";

export default function LocationsScreen() {
  const theme = useTheme();
  const { t } = useI18n();
  const [q, setQ] = useState("");
  const loc = useActiveLocation();
  const savedLocations = useProfileStore((s) => s.profile?.locations ?? []);
  const setPrimaryLocation = useProfileStore((s) => s.setPrimaryLocation);
  const syncProfile = useProfileStore((s) => s.syncProfile);
  const { data, isFetching, isError, refetch } = useLocationSearch(q);
  const { locate, locating, error: liveError, clearError } = useLiveLocation();

  const select = (location: NamedLocation) => {
    clearError();
    setPrimaryLocation(location);
    void syncProfile();
  };

  const isLiveActive = loc?.id === LIVE_LOCATION_ID;
  const hasQuery = q.trim().length >= 2;

  return (
    <Screen
      scroll
      scrollProps={{ keyboardShouldPersistTaps: "handled" }}
    >
      <ScreenTitle>{t("places.title")}</ScreenTitle>
      <ThemedText variant="bodySmall" color="secondary" style={{ marginTop: theme.spacing[1] }}>
        {t("places.current")}: {loc?.name ?? "—"}
        {isLiveActive ? ` · ${formatCoordinates(loc.point.lat, loc.point.lon)}` : ""}
      </ThemedText>

      <View style={{ marginTop: theme.spacing[5], gap: theme.spacing[2] }}>
        <Card>
          <ListRow
            icon={LocateFixed}
            title={locating ? t("places.locating") : t("places.useLiveLocation")}
            subtitle={
              isLiveActive
                ? `${loc.name} · ${formatCoordinates(loc.point.lat, loc.point.lon)}`
                : t("places.useLiveHint")
            }
            selected={isLiveActive && !locating}
            trailing={
              locating ? (
                <ActivityIndicator size="small" color={theme.colors.accent} />
              ) : undefined
            }
            onPress={() => {
              if (!locating) void locate();
            }}
          />
        </Card>
        {liveError ? (
          <ThemedText
            variant="bodySmall"
            style={{ color: theme.colors.severity.severe.fg, paddingHorizontal: theme.spacing[1] }}
          >
            {liveError}
          </ThemedText>
        ) : null}
      </View>

      <View style={{ marginTop: theme.spacing[4] }}>
        <SearchInput
          value={q}
          onChangeText={setQ}
          placeholder={t("places.search")}
          accessibilityLabel={t("places.search")}
        />
      </View>

      {hasQuery ? (
        <View style={{ marginTop: theme.spacing[6] }}>
          <SectionHeader title={t("places.results")} style={{ marginBottom: theme.spacing[3] }} />
          {isFetching ? (
            <View style={{ gap: theme.spacing[2] }}>
              <Skeleton height={56} />
              <Skeleton height={56} />
            </View>
          ) : isError ? (
            <ErrorState onRetry={() => { void refetch(); }} />
          ) : data && data.locations.length > 0 ? (
            <Card>
              {data.locations.map((location, index) => (
                <ListRow
                  key={location.id}
                  icon={MapPin}
                  title={location.name}
                  subtitle={[location.district, location.state].filter(Boolean).join(" · ") || location.country}
                  selected={location.id === loc?.id}
                  divider={index < data.locations.length - 1}
                  onPress={() => { select(location); }}
                />
              ))}
            </Card>
          ) : (
            <Card>
              <EmptyState title={t("places.noResults")} message={t("places.search")} />
            </Card>
          )}
        </View>
      ) : null}

      {savedLocations.length > 0 ? (
        <View style={{ marginTop: theme.spacing[6] }}>
          <SectionHeader title={t("places.saved")} style={{ marginBottom: theme.spacing[3] }} />
          <Card>
            {savedLocations.map((location, index) => {
              const isLive = location.id === LIVE_LOCATION_ID;
              const placeText = [location.district, location.state].filter(Boolean).join(" · ");
              const subtitle = isLive
                ? [t("places.liveBadge"), placeText, formatCoordinates(location.point.lat, location.point.lon)]
                    .filter(Boolean)
                    .join(" · ")
                : placeText || location.country;
              return (
                <ListRow
                  key={location.id}
                  icon={isLive ? LocateFixed : MapPin}
                  title={location.name}
                  subtitle={subtitle}
                  selected={location.id === loc?.id}
                  divider={index < savedLocations.length - 1}
                  onPress={() => { select(location); }}
                />
              );
            })}
          </Card>
        </View>
      ) : null}
    </Screen>
  );
}
