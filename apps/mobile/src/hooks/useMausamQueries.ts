import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { buildHomeFeed, type HomeFeed, type WeatherSnapshot } from "@mausam/shared";
import {
  classifyWeatherError,
  fetchWeatherForLocation,
  searchWeatherLocations,
  type WeatherServiceError,
} from "@/services/weatherService";
import { useActiveLocation, useProfileStore } from "@/store/profileStore";
import {
  cacheHomeFeed,
  cacheWeatherSnapshot,
  getCachedWeatherSnapshot,
  getSyncCachedWeatherSnapshot,
} from "@/store/offlineCache";

export type CachedWeatherSnapshot = WeatherSnapshot & {
  fromCache?: boolean;
  syncError?: WeatherServiceError | null;
};

export type CachedHomeFeed = HomeFeed & {
  fromCache?: boolean;
  syncError?: WeatherServiceError | null;
};

export function useWeatherQuery() {
  const loc = useActiveLocation();
  const locationKey = loc
    ? `${loc.id}:${loc.point.lat.toFixed(3)}:${loc.point.lon.toFixed(3)}`
    : "none";

  const [cachedSnapshot, setCachedSnapshot] = useState<CachedWeatherSnapshot | undefined>(() => {
    if (!loc) return undefined;
    const sync = getSyncCachedWeatherSnapshot(loc.id);
    return sync ? { ...sync, fromCache: true, syncError: null } : undefined;
  });

  useEffect(() => {
    let active = true;
    if (!loc) {
      setCachedSnapshot(undefined);
      return;
    }
    const sync = getSyncCachedWeatherSnapshot(loc.id);
    if (sync) {
      setCachedSnapshot({ ...sync, fromCache: true, syncError: null });
      return;
    }
    setCachedSnapshot(undefined);
    void getCachedWeatherSnapshot(loc.id).then((persisted) => {
      if (active && persisted) {
        setCachedSnapshot({ ...persisted, fromCache: true, syncError: null });
      }
    });
    return () => {
      active = false;
    };
  }, [loc, locationKey]);

  return useQuery<CachedWeatherSnapshot, WeatherServiceError>({
    queryKey: ["weather", locationKey],
    placeholderData: cachedSnapshot,
    queryFn: async (): Promise<CachedWeatherSnapshot> => {
      if (!loc) {
        throw classifyWeatherError(new Error("No active location selected"));
      }
      try {
        const snapshot = await fetchWeatherForLocation(loc);
        await cacheWeatherSnapshot(loc.id, snapshot);
        return { ...snapshot, fromCache: false, syncError: null };
      } catch (err) {
        const classified = classifyWeatherError(err);
        // Never hide invalid coordinate bugs behind stale cache.
        if (classified.code !== "INVALID_COORDINATES") {
          const cached =
            getSyncCachedWeatherSnapshot(loc.id) ?? (await getCachedWeatherSnapshot(loc.id));
          if (cached) {
            return { ...cached, fromCache: true, syncError: classified };
          }
        }
        throw classified;
      }
    },
    enabled: Boolean(loc),
    staleTime: 60_000,
    retry: 1,
  });
}

export function useHomeFeedQuery() {
  const profile = useProfileStore((s) => s.profile);
  const loc = useActiveLocation();
  const weatherQuery = useWeatherQuery();

  const data = useMemo<CachedHomeFeed | undefined>(() => {
    if (!profile || !loc || !weatherQuery.data) return undefined;
    const feed = buildHomeFeed(weatherQuery.data, profile, { location: loc });
    return {
      ...feed,
      fromCache: weatherQuery.data.fromCache,
      syncError: weatherQuery.data.syncError,
    };
  }, [profile, loc, weatherQuery.data]);

  useEffect(() => {
    if (!profile || !loc || !data || data.fromCache) return;
    void cacheHomeFeed(loc.id, profile.activePersona, data);
  }, [profile, loc, data]);

  return {
    data,
    isLoading: weatherQuery.isLoading,
    isError: weatherQuery.isError,
    error: weatherQuery.error,
    refetch: weatherQuery.refetch,
    isRefetching: weatherQuery.isRefetching,
  };
}

export function useAlertsQuery() {
  const weatherQuery = useWeatherQuery();
  const loc = useActiveLocation();

  const data = useMemo(() => {
    if (!weatherQuery.data) return undefined;
    return {
      alerts: weatherQuery.data.alerts,
      fetchedAt: weatherQuery.data.fetchedAt,
      location: loc ?? weatherQuery.data.location,
    };
  }, [weatherQuery.data, loc]);

  return {
    data,
    isLoading: weatherQuery.isLoading,
    isError: weatherQuery.isError,
    error: weatherQuery.error,
    refetch: weatherQuery.refetch,
    isRefetching: weatherQuery.isRefetching,
  };
}

export function useLocationSearch(query: string) {
  const trimmed = query.trim();
  return useQuery({
    queryKey: ["locations", trimmed.toLowerCase()],
    queryFn: async () => {
      const locations = await searchWeatherLocations(trimmed, 10);
      return { locations };
    },
    enabled: trimmed.length >= 2,
    staleTime: 5 * 60_000,
    retry: 1,
  });
}
