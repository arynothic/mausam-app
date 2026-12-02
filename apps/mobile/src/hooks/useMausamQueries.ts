import { useQuery } from "@tanstack/react-query";
import {
  buildHomeFeed,
  searchIndiaSeeds,
  seedToNamedLocation,
  type HomeFeed,
} from "@mausam/shared";
import { fetchAlerts, fetchHomeFeed, fetchWeather, searchLocations } from "@/lib/api";
import { useActiveLocation, useProfileStore } from "@/store/profileStore";
import {
  cacheHomeFeed,
  cacheWeatherSnapshot,
  getCachedHomeFeed,
  getCachedWeatherSnapshot,
} from "@/store/offlineCache";

export type CachedHomeFeed = HomeFeed & { fromCache?: boolean };

export function useHomeFeedQuery() {
  const profile = useProfileStore((s) => s.profile);
  const loc = useActiveLocation();
  return useQuery({
    queryKey: [
      "feed",
      profile?.deviceId,
      profile?.activePersona,
      profile?.primaryLocationId,
      loc?.point.lat,
      loc?.point.lon,
    ],
    queryFn: async (): Promise<CachedHomeFeed> => {
      if (!profile) throw new Error("No profile");
      const locationId = loc?.id ?? profile.primaryLocationId;
      try {
        const feed = await fetchHomeFeed(profile);
        await cacheHomeFeed(locationId, profile.activePersona, feed);
        return feed;
      } catch (networkErr) {
        const snap = await getCachedWeatherSnapshot(locationId);
        if (snap && loc) {
          const local = buildHomeFeed(snap, profile, { location: loc });
          return { ...local, fromCache: true };
        }
        const cached = await getCachedHomeFeed(locationId, profile.activePersona);
        if (cached) return { ...cached, fromCache: true };
        throw networkErr;
      }
    },
    enabled: Boolean(profile),
  });
}

export function useWeatherQuery() {
  const loc = useActiveLocation();
  return useQuery({
    queryKey: ["weather", loc?.id, loc?.point.lat, loc?.point.lon],
    queryFn: async () => {
      if (!loc) throw new Error("No location");
      try {
        const snapshot = await fetchWeather(loc.point.lat, loc.point.lon, loc.name);
        await cacheWeatherSnapshot(loc.id, snapshot);
        return snapshot;
      } catch (err) {
        const cached = await getCachedWeatherSnapshot(loc.id);
        if (cached) return cached;
        throw err;
      }
    },
    enabled: Boolean(loc),
  });
}

export function useAlertsQuery() {
  const loc = useActiveLocation();
  return useQuery({
    queryKey: ["alerts", loc?.id, loc?.point.lat, loc?.point.lon],
    queryFn: () => {
      if (!loc) throw new Error("No location");
      return fetchAlerts(loc.point.lat, loc.point.lon, loc.name);
    },
    enabled: Boolean(loc),
    retry: 1,
  });
}

export function useLocationSearch(query: string) {
  return useQuery({
    queryKey: ["locations", query],
    queryFn: async () => {
      try {
        return await searchLocations(query);
      } catch {
        const seeds = searchIndiaSeeds(query, 8);
        return {
          locations: seeds.map(seedToNamedLocation),
        };
      }
    },
    enabled: query.trim().length >= 2,
  });
}
