import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { z } from "zod";

export function usePosts() {
  return useQuery({
    queryKey: [api.community.posts.list.path],
    queryFn: async () => {
      const res = await fetch(api.community.posts.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch posts");
      return api.community.posts.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreatePost() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: z.infer<typeof api.community.posts.create.input>) => {
      const res = await fetch(api.community.posts.create.path, {
        method: api.community.posts.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create post");
      return api.community.posts.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.community.posts.list.path] });
    },
  });
}

export function useComments(postId: number) {
  return useQuery({
    queryKey: [api.community.comments.list.path, postId],
    queryFn: async () => {
      const url = buildUrl(api.community.comments.list.path, { postId });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch comments");
      return api.community.comments.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateComment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ postId, content }: { postId: number; content: string }) => {
      const url = buildUrl(api.community.comments.create.path, { postId });
      const res = await fetch(url, {
        method: api.community.comments.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create comment");
      return api.community.comments.create.responses[201].parse(await res.json());
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ 
        queryKey: [api.community.comments.list.path, variables.postId] 
      });
    },
  });
}
