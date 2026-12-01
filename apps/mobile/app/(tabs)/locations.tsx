import { useState } from "react";
import { View } from "react-native";
import { MapPin } from "lucide-react-native";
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
import { useActiveLocation, useProfileStore } from "@/store/profileStore";
import { useI18n } from "@/i18n";

export default function LocationsScreen() {
  const theme = useTheme();
  const { t } = useI18n();
  const [q, setQ] = useState("");
  const loc = useActiveLocation();
  const savedLocations = useProfileStore((s) => s.profile?.locations ?? []);
  const setPrimaryLocation = useProfileStore((s) => s.setPrimaryLocation);
  const syncProfile = useProfileStore((s) => s.syncProfile);
  const { data, isFetching, isError, refetch } = useLocationSearch(q);

  const select = (location: NamedLocation) => {
    setPrimaryLocation(location);
    void syncProfile();
  };

  const hasQuery = q.trim().length >= 2;

  return (
    <Screen
      scroll
      scrollProps={{ keyboardShouldPersistTaps: "handled" }}
    >
      <ScreenTitle>{t("places.title")}</ScreenTitle>
      <ThemedText variant="bodySmall" color="secondary" style={{ marginTop: theme.spacing[1] }}>
        {t("places.current")}: {loc?.name ?? "—"}
      </ThemedText>

      <View style={{ marginTop: theme.spacing[5] }}>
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
            {savedLocations.map((location, index) => (
              <ListRow
                key={location.id}
                icon={MapPin}
                title={location.name}
                subtitle={[location.district, location.state].filter(Boolean).join(" · ") || location.country}
                selected={location.id === loc?.id}
                divider={index < savedLocations.length - 1}
                onPress={() => { select(location); }}
              />
            ))}
          </Card>
        </View>
      ) : null}
    </Screen>
  );
}
