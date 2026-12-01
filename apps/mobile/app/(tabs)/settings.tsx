import { router } from "expo-router";
import { View } from "react-native";
import { Globe, Palette, Smartphone } from "lucide-react-native";
import {
  Screen,
  ScreenTitle,
  ThemedText,
  Card,
  ListRow,
  Button,
  SegmentedControl,
  SectionHeader,
  Toggle,
} from "@/components/ui";
import { useTheme } from "@/theme/ThemeProvider";
import { useProfileStore } from "@/store/profileStore";
import { useSettingsStore } from "@/store/settingsStore";
import { getApiBaseUrl } from "@/lib/api";
import { ensureNotificationPermissions } from "@/lib/notifications";
import { useI18n } from "@/i18n";
import type { UserProfile } from "@mausam/shared";

export default function SettingsScreen() {
  const theme = useTheme();
  const { t } = useI18n();
  const profile = useProfileStore((s) => s.profile);
  const syncProfile = useProfileStore((s) => s.syncProfile);
  const setLanguage = useProfileStore((s) => s.setLanguage);
  const resetOnboarding = useProfileStore((s) => s.resetOnboarding);
  const notificationsEnabled = useSettingsStore((s) => s.notificationsEnabled);
  const setNotificationsEnabled = useSettingsStore((s) => s.setNotificationsEnabled);

  const units = profile?.units.temperature ?? "celsius";
  const language = profile?.language ?? "en";

  const setTempUnit = (next: "celsius" | "fahrenheit") => {
    if (!profile) return;
    const updated: UserProfile = {
      ...profile,
      units: { ...profile.units, temperature: next },
    };
    useProfileStore.setState({ profile: updated });
    void syncProfile();
  };

  const onLanguage = (next: "en" | "hi") => {
    setLanguage(next);
    void syncProfile();
  };

  const onNotifications = async (on: boolean) => {
    if (on) {
      const ok = await ensureNotificationPermissions();
      if (!ok) return;
    }
    setNotificationsEnabled(on);
  };

  return (
    <Screen scroll>
      <ScreenTitle>{t("settings.title")}</ScreenTitle>

      <SectionHeader
        title={t("settings.preferences")}
        style={{ marginTop: theme.spacing[6], marginBottom: theme.spacing[3] }}
      />
      <Card style={{ gap: theme.spacing[4] }}>
        <View style={{ gap: theme.spacing[2] }}>
          <ThemedText variant="label" color="secondary">
            {t("settings.language")}
          </ThemedText>
          <SegmentedControl<"en" | "hi">
            options={[
              { value: "en", label: "English" },
              { value: "hi", label: "हिंदी" },
            ]}
            value={language === "hi" ? "hi" : "en"}
            onChange={(v) => { onLanguage(v); }}
          />
        </View>

        <View style={{ gap: theme.spacing[2] }}>
          <ThemedText variant="label" color="secondary">
            {t("settings.units")}
          </ThemedText>
          <SegmentedControl<"celsius" | "fahrenheit">
            options={[
              { value: "celsius", label: "°C (Celsius)" },
              { value: "fahrenheit", label: "°F (Fahrenheit)" },
            ]}
            value={units}
            onChange={(v) => { setTempUnit(v); }}
          />
        </View>
      </Card>

      <SectionHeader
        title={t("settings.notificationsSection")}
        style={{ marginTop: theme.spacing[6], marginBottom: theme.spacing[3] }}
      />
      <Card>
        <Toggle
          label={t("settings.notifications")}
          accessibilityHint={t("settings.notificationsHint")}
          value={notificationsEnabled}
          onValueChange={(v) => { onNotifications(v).catch(() => undefined); }}
        />
        <ThemedText variant="caption" color="secondary" style={{ marginTop: theme.spacing[1] }}>
          {t("settings.notificationsHint")}
        </ThemedText>
      </Card>

      <SectionHeader
        title={t("settings.diagnostics")}
        style={{ marginTop: theme.spacing[6], marginBottom: theme.spacing[3] }}
      />
      <Card>
        <ListRow
          icon={Globe}
          title={t("settings.apiBase")}
          subtitle={getApiBaseUrl()}
          divider
        />
        <ListRow
          icon={Smartphone}
          title={t("settings.deviceId")}
          subtitle={profile?.deviceId ?? "—"}
          divider
        />
        <ListRow
          icon={Palette}
          title={t("settings.gallery")}
          onPress={() => {
            router.push("/dev/gallery");
          }}
        />
      </Card>

      <View style={{ marginTop: theme.spacing[6] }}>
        <Button
          label={t("settings.reset")}
          variant="secondary"
          onPress={() => {
            resetOnboarding();
            router.replace("/onboarding");
          }}
        />
      </View>
    </Screen>
  );
}
