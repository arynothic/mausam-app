import { useEffect, useState } from "react";
import { View } from "react-native";
import { Redirect, type Href } from "expo-router";
import { useProfileStore } from "@/store/profileStore";
import { useTheme } from "@/theme/ThemeProvider";

export default function Index() {
  const theme = useTheme();
  const [hydrated, setHydrated] = useState(() => useProfileStore.persist.hasHydrated());
  const done = useProfileStore((s) => s.onboardingComplete);

  useEffect(() => {
    if (hydrated) return;
    const unsub = useProfileStore.persist.onFinishHydration(() => {
      setHydrated(true);
    });
    return unsub;
  }, [hydrated]);

  if (!hydrated) {
    return <View style={{ flex: 1, backgroundColor: theme.colors.background }} />;
  }

  const href: Href = done ? "/(tabs)" : "/onboarding";
  return <Redirect href={href} />;
}
