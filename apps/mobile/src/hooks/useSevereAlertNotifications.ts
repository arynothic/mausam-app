import { useEffect } from "react";
import { useAlertsQuery } from "@/hooks/useMausamQueries";
import { useSettingsStore } from "@/store/settingsStore";
import { ensureNotificationPermissions, presentSevereAlertNotifications } from "@/lib/notifications";

/** Fires local notifications for new severe/warning alerts when user opted in. */
export function useSevereAlertNotifications(): void {
  const enabled = useSettingsStore((s) => s.notificationsEnabled);
  const lastAlertIds = useSettingsStore((s) => s.lastAlertIds);
  const markAlertsNotified = useSettingsStore((s) => s.markAlertsNotified);
  const { data } = useAlertsQuery();

  useEffect(() => {
    if (!enabled || !data?.alerts.length) return;
    void (async () => {
      const ok = await ensureNotificationPermissions();
      if (!ok) return;
      const next = await presentSevereAlertNotifications(data.alerts, lastAlertIds);
      if (next.length !== lastAlertIds.length) {
        markAlertsNotified(next);
      }
    })();
  }, [enabled, data, lastAlertIds, markAlertsNotified]);
}
