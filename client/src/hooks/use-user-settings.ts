import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { z } from "zod";

export function useUserSettings() {
  return useQuery({
    queryKey: [api.userSettings.get.path],
    queryFn: async () => {
      const res = await fetch(api.userSettings.get.path, { credentials: "include" });
      if (res.status === 404) return null; // Handle 404 as default state
      if (!res.ok) throw new Error("Failed to fetch settings");
      return api.userSettings.get.responses[200].parse(await res.json());
    },
  });
}

export function useUpdateUserSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (updates: z.infer<typeof api.userSettings.update.input>) => {
      const res = await fetch(api.userSettings.update.path, {
        method: api.userSettings.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update settings");
      return api.userSettings.update.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.userSettings.get.path] });
    },
  });
}
