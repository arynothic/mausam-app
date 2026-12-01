import { Redirect, type Href } from "expo-router";
import { useProfileStore } from "@/store/profileStore";

export default function Index() {
  const done = useProfileStore((s) => s.onboardingComplete);
  const href: Href = done ? "/(tabs)" : "/onboarding";
  return <Redirect href={href} />;
}
