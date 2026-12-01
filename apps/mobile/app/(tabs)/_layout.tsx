import { Redirect, Tabs } from "expo-router";
import { Platform } from "react-native";
import { Bell, CloudSun, Home, MapPin, Settings } from "lucide-react-native";
import { useTheme } from "@/theme/ThemeProvider";
import { useProfileStore } from "@/store/profileStore";
import { useI18n } from "@/i18n";
import { useSevereAlertNotifications } from "@/hooks/useSevereAlertNotifications";
import { useAlertsQuery } from "@/hooks/useMausamQueries";

export default function TabLayout() {
  const theme = useTheme();
  const { t } = useI18n();
  const onboardingComplete = useProfileStore((s) => s.onboardingComplete);
  useSevereAlertNotifications();
  const { data: alertsData } = useAlertsQuery();
  const alertCount = alertsData?.alerts.length ?? 0;

  if (!onboardingComplete) {
    return <Redirect href="/onboarding" />;
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.accent,
        tabBarInactiveTintColor: theme.colors.textTertiary,
        tabBarLabelStyle: {
          fontFamily: theme.fontFamily.medium,
          fontSize: 11,
        },
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
          height: Platform.OS === "ios" ? 84 : 64,
          paddingTop: 6,
          paddingBottom: Platform.OS === "ios" ? 24 : 8,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t("tabs.home"),
          tabBarIcon: ({ color, size }) => <Home color={color} size={size} strokeWidth={1.9} />,
        }}
      />
      <Tabs.Screen
        name="forecast"
        options={{
          title: t("tabs.forecast"),
          tabBarIcon: ({ color, size }) => <CloudSun color={color} size={size} strokeWidth={1.9} />,
        }}
      />
      <Tabs.Screen
        name="alerts"
        options={{
          title: t("tabs.alerts"),
          tabBarBadge: alertCount > 0 ? alertCount : undefined,
          tabBarBadgeStyle: {
            backgroundColor: theme.colors.severity.severe.fg,
            color: theme.colors.surface,
            fontSize: 10,
          },
          tabBarIcon: ({ color, size }) => <Bell color={color} size={size} strokeWidth={1.9} />,
        }}
      />
      <Tabs.Screen
        name="locations"
        options={{
          title: t("tabs.places"),
          tabBarIcon: ({ color, size }) => <MapPin color={color} size={size} strokeWidth={1.9} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: t("tabs.settings"),
          tabBarIcon: ({ color, size }) => <Settings color={color} size={size} strokeWidth={1.9} />,
        }}
      />
    </Tabs>
  );
}
