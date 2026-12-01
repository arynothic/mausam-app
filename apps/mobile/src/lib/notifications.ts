import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
import type { WeatherAlert } from "@mausam/shared";

Notifications.setNotificationHandler({
  handleNotification: () =>
    Promise.resolve({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
});

function isGranted(status: Notifications.PermissionStatus): boolean {
  return status === Notifications.PermissionStatus.GRANTED;
}

export async function ensureNotificationPermissions(): Promise<boolean> {
  if (Platform.OS === "web") return false;
  const { status: existing } = await Notifications.getPermissionsAsync();
  if (isGranted(existing)) return true;
  const { status } = await Notifications.requestPermissionsAsync();
  return isGranted(status);
}

export async function presentSevereAlertNotifications(
  alerts: WeatherAlert[],
  alreadyNotified: string[],
): Promise<string[]> {
  if (Platform.OS === "web") return alreadyNotified;
  const fresh = alerts.filter(
    (a) =>
      (a.severity === "severe" || a.severity === "warning") &&
      !alreadyNotified.includes(a.id),
  );
  if (fresh.length === 0) return alreadyNotified;

  for (const alert of fresh) {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: alert.title,
        body: alert.description.slice(0, 180),
        data: { alertId: alert.id },
      },
      trigger: null,
    });
  }
  return [...alreadyNotified, ...fresh.map((a) => a.id)];
}
