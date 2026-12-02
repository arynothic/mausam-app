import { Redirect, Tabs } from "expo-router";
import { StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "@/theme/ThemeProvider";
import { useProfileStore } from "@/store/profileStore";
import { useI18n } from "@/i18n";
import { useSevereAlertNotifications } from "@/hooks/useSevereAlertNotifications";
import { useAlertsQuery } from "@/hooks/useMausamQueries";
import { Icons } from "@/components/ui";

export default function TabLayout() {
  const theme = useTheme();
  const { t } = useI18n();
  const insets = useSafeAreaInsets();
  const onboardingComplete = useProfileStore((s) => s.onboardingComplete);
  useSevereAlertNotifications();
  const { data: alertsData } = useAlertsQuery();
  const alertCount = alertsData?.alerts.length ?? 0;

  if (!onboardingComplete) {
    return <Redirect href="/onboarding" />;
  }

  const bottomPad = Math.max(8, insets.bottom);
  const barHeight = 56 + bottomPad;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        animation: "none",
        tabBarActiveTintColor: theme.colors.accent,
        tabBarInactiveTintColor: theme.colors.textTertiary,
        tabBarLabelStyle: {
          fontFamily: theme.fontFamily.medium,
          fontSize: 11,
          marginTop: 2,
        },
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
          borderTopWidth: StyleSheet.hairlineWidth,
          height: barHeight,
          paddingTop: 6,
          paddingBottom: bottomPad,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t("tabs.home"),
          tabBarIcon: ({ color, size, focused }) => (
            <Icons.Home color={color} size={size - 2} strokeWidth={focused ? 2.2 : 1.75} />
          ),
        }}
      />
      <Tabs.Screen
        name="forecast"
        options={{
          title: t("tabs.forecast"),
          tabBarIcon: ({ color, size, focused }) => (
            <Icons.CloudSun color={color} size={size - 2} strokeWidth={focused ? 2.2 : 1.75} />
          ),
        }}
      />
      <Tabs.Screen
        name="alerts"
        options={{
          title: t("tabs.alerts"),
          tabBarBadge: alertCount > 0 ? alertCount : undefined,
          tabBarBadgeStyle: {
            backgroundColor: theme.colors.severity.severe.fg,
            color: theme.colors.onAccent,
            fontSize: 10,
          },
          tabBarIcon: ({ color, size, focused }) => (
            <Icons.Bell color={color} size={size - 2} strokeWidth={focused ? 2.2 : 1.75} />
          ),
        }}
      />
      <Tabs.Screen
        name="locations"
        options={{
          title: t("tabs.places"),
          tabBarIcon: ({ color, size, focused }) => (
            <Icons.MapPin color={color} size={size - 2} strokeWidth={focused ? 2.2 : 1.75} />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: t("tabs.settings"),
          tabBarIcon: ({ color, size, focused }) => (
            <Icons.Settings color={color} size={size - 2} strokeWidth={focused ? 2.2 : 1.75} />
          ),
        }}
      />
    </Tabs>
  );
}
