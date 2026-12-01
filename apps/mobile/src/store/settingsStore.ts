import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { zustandPersistStorage } from "@/lib/persistStorage";

const storage = createJSONStorage(() => zustandPersistStorage);

interface SettingsState {
  notificationsEnabled: boolean;
  lastAlertIds: string[];
  setNotificationsEnabled: (on: boolean) => void;
  markAlertsNotified: (ids: string[]) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      notificationsEnabled: false,
      lastAlertIds: [],
      setNotificationsEnabled: (on) => { set({ notificationsEnabled: on }); },
      markAlertsNotified: (ids) => { set({ lastAlertIds: ids }); },
    }),
    { name: "mausam-settings", storage },
  ),
);
