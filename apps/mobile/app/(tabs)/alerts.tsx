import { RefreshControl, View } from "react-native";
import {
  Screen,
  ScreenTitle,
  ThemedText,
  Card,
  AlertBanner,
  EmptyState,
  Skeleton,
  ErrorState,
} from "@/components/ui";
import { useTheme } from "@/theme/ThemeProvider";
import { useAlertsQuery } from "@/hooks/useMausamQueries";
import { useActiveLocation } from "@/store/profileStore";
import { useI18n } from "@/i18n";

function formatWindow(fromIso: string, toIso: string): string {
  const from = new Date(fromIso);
  const to = new Date(toIso);
  if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime())) return "";
  const opts: Intl.DateTimeFormatOptions = {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  };
  return `${from.toLocaleString([], opts)} – ${to.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  })}`;
}

export default function AlertsScreen() {
  const theme = useTheme();
  const { t } = useI18n();
  const loc = useActiveLocation();
  const { data, isLoading, isError, refetch, isRefetching } = useAlertsQuery();

  return (
    <Screen
      scroll
      scrollProps={{
        refreshControl: (
          <RefreshControl refreshing={isRefetching} onRefresh={() => { void refetch(); }} />
        ),
      }}
    >
      <ScreenTitle>{t("alerts.title")}</ScreenTitle>
      <ThemedText variant="bodySmall" color="secondary" style={{ marginTop: theme.spacing[1] }}>
        {loc?.name ? `${loc.name} · ${t("alerts.subtitle")}` : t("alerts.subtitle")}
      </ThemedText>

      <View style={{ marginTop: theme.spacing[6], gap: theme.spacing[3] }}>
        {isLoading ? (
          <Skeleton height={110} />
        ) : isError ? (
          <ErrorState onRetry={() => { void refetch(); }} />
        ) : !data?.alerts.length ? (
          <Card>
            <EmptyState title={t("alerts.empty")} message={t("alerts.emptyMsg")} />
          </Card>
        ) : (
          data.alerts.map((alert) => (
            <AlertBanner
              key={alert.id}
              severity={alert.severity}
              title={alert.title}
              message={alert.description}
              areas={alert.areas}
              effectiveWindow={formatWindow(alert.effectiveFrom, alert.effectiveTo)}
              recommendedActions={alert.recommendedActions}
              actionsLabel={t("alerts.actions")}
            />
          ))
        )}
      </View>
    </Screen>
  );
}
