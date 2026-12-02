import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import {
  Button,
  Icons,
  ListRow,
  Screen,
  ScreenTitle,
  SectionHeader,
  SegmentedControl,
  ThemedText,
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
    void syncProfile().catch(() => undefined);
  };

  const onLanguage = (next: "en" | "hi") => {
    setLanguage(next);
    void syncProfile().catch(() => undefined);
  };

  const onNotifications = async (on: boolean) => {
    if (on) {
      const ok = await ensureNotificationPermissions();
      if (!ok) return;
    }
    setNotificationsEnabled(on);
  };

  return (
    <Screen scroll edges={["top"]}>
      <ScreenTitle>{t("settings.title")}</ScreenTitle>

      <SectionHeader
        title={t("settings.preferences")}
        style={{ marginTop: theme.spacing[6], marginBottom: theme.spacing[3] }}
      />
      <View
        style={[
          styles.sectionGroup,
          {
            borderTopColor: theme.colors.border,
            borderBottomColor: theme.colors.border,
            paddingVertical: theme.spacing[4],
            gap: theme.spacing[4],
          },
        ]}
      >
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
            onChange={(v) => {
              onLanguage(v);
            }}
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
            onChange={(v) => {
              setTempUnit(v);
            }}
          />
        </View>
      </View>

      <SectionHeader
        title={t("settings.notificationsSection")}
        style={{ marginTop: theme.spacing[6], marginBottom: theme.spacing[3] }}
      />
      <View
        style={[
          styles.sectionGroup,
          {
            borderTopColor: theme.colors.border,
            borderBottomColor: theme.colors.border,
            paddingVertical: theme.spacing[3],
          },
        ]}
      >
        <Toggle
          label={t("settings.notifications")}
          accessibilityHint={t("settings.notificationsHint")}
          value={notificationsEnabled}
          onValueChange={(v) => {
            onNotifications(v).catch(() => undefined);
          }}
        />
        <ThemedText variant="caption" color="secondary" style={{ marginTop: theme.spacing[1] }}>
          {t("settings.notificationsHint")}
        </ThemedText>
      </View>

      <SectionHeader
        title={t("settings.diagnostics")}
        style={{ marginTop: theme.spacing[6], marginBottom: theme.spacing[2] }}
      />
      <View
        style={{
          borderTopWidth: StyleSheet.hairlineWidth,
          borderBottomWidth: StyleSheet.hairlineWidth,
          borderColor: theme.colors.border,
        }}
      >
        <ListRow
          icon={Icons.Globe}
          title={t("settings.apiBase")}
          subtitle={getApiBaseUrl()}
          divider
        />
        <ListRow
          icon={Icons.Smartphone}
          title={t("settings.deviceId")}
          subtitle={profile?.deviceId ?? "—"}
          divider={__DEV__}
        />
        {__DEV__ ? (
          <ListRow
            icon={Icons.Palette}
            title={t("settings.gallery")}
            onPress={() => {
              router.push("/dev/gallery");
            }}
          />
        ) : null}
      </View>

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

const styles = StyleSheet.create({
  sectionGroup: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
});
