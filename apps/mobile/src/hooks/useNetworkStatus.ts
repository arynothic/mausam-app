import { useEffect, useState } from "react";
import NetInfo from "@react-native-community/netinfo";
import { Platform } from "react-native";

export function useIsOnline(): boolean {
  const [online, setOnline] = useState(Platform.OS === "web" ? typeof navigator !== "undefined" && navigator.onLine : true);

  useEffect(() => {
    const sub = NetInfo.addEventListener((state) => {
      setOnline(state.isConnected !== false && state.isInternetReachable !== false);
    });
    void NetInfo.fetch().then((state) => {
      setOnline(state.isConnected !== false && state.isInternetReachable !== false);
    });
    return () => { sub(); };
  }, []);

  return online;
}
