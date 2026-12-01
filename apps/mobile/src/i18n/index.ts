import { useProfileStore } from "@/store/profileStore";
import { en, type MessageTree } from "@/i18n/en";
import { hi } from "@/i18n/hi";

function getByPath(tree: MessageTree, path: string): string {
  const parts = path.split(".");
  let node: unknown = tree;
  for (const p of parts) {
    if (typeof node !== "object" || node === null || !(p in node)) {
      return path;
    }
    node = (node as Record<string, unknown>)[p];
  }
  return typeof node === "string" ? node : path;
}

export function useI18n() {
  const language = useProfileStore((s) => s.profile?.language ?? "en");
  const messages: MessageTree = language === "hi" ? hi : en;
  const t = (path: string) => getByPath(messages, path);
  return { t, language, messages };
}
