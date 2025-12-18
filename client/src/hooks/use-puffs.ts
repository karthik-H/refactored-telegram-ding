import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";

export function usePuffHistory() {
  return useQuery({
    queryKey: [api.puffs.list.path],
    queryFn: async () => {
      const res = await fetch(api.puffs.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch puff history");
      return api.puffs.list.responses[200].parse(await res.json());
    },
  });
}

export function usePuffStats() {
  return useQuery({
    queryKey: [api.puffs.stats.path],
    queryFn: async () => {
      const res = await fetch(api.puffs.stats.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch stats");
      return api.puffs.stats.responses[200].parse(await res.json());
    },
  });
}

export function useTrackPuff() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: { count: number } = { count: 1 }) => {
      const res = await fetch(api.puffs.track.path, {
        method: api.puffs.track.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to track puff");
      return api.puffs.track.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.puffs.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.puffs.stats.path] });
    },
  });
}
