import { z } from 'zod';
import { 
  insertUserSettingsSchema, 
  insertPuffEntrySchema, 
  insertPostSchema, 
  insertCommentSchema,
  userSettings,
  puffEntries,
  posts,
  comments,
  achievements,
  users 
} from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  })
};

export const api = {
  userSettings: {
    get: {
      method: 'GET' as const,
      path: '/api/settings',
      responses: {
        200: z.custom<typeof userSettings.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    update: {
      method: 'POST' as const,
      path: '/api/settings',
      input: insertUserSettingsSchema.partial(),
      responses: {
        200: z.custom<typeof userSettings.$inferSelect>(),
      },
    },
  },
  puffs: {
    list: {
      method: 'GET' as const,
      path: '/api/puffs',
      responses: {
        200: z.array(z.custom<typeof puffEntries.$inferSelect>()),
      },
    },
    track: {
      method: 'POST' as const,
      path: '/api/puffs',
      input: z.object({ count: z.number().default(1) }),
      responses: {
        201: z.custom<typeof puffEntries.$inferSelect>(),
      },
    },
    stats: {
      method: 'GET' as const,
      path: '/api/puffs/stats',
      responses: {
        200: z.object({
          today: z.number(),
          total: z.number(),
          weeklyAverage: z.number(),
          moneySaved: z.number(),
        }),
      },
    },
  },
  community: {
    posts: {
      list: {
        method: 'GET' as const,
        path: '/api/posts',
        responses: {
          200: z.array(z.custom<typeof posts.$inferSelect & { author: typeof users.$inferSelect }>()),
        },
      },
      create: {
        method: 'POST' as const,
        path: '/api/posts',
        input: insertPostSchema,
        responses: {
          201: z.custom<typeof posts.$inferSelect>(),
        },
      },
    },
    comments: {
      list: {
        method: 'GET' as const,
        path: '/api/posts/:postId/comments',
        responses: {
          200: z.array(z.custom<typeof comments.$inferSelect & { author: typeof users.$inferSelect }>()),
        },
      },
      create: {
        method: 'POST' as const,
        path: '/api/posts/:postId/comments',
        input: z.object({ content: z.string() }),
        responses: {
          201: z.custom<typeof comments.$inferSelect>(),
        },
      },
    },
  },
  achievements: {
    list: {
      method: 'GET' as const,
      path: '/api/achievements',
      responses: {
        200: z.array(z.custom<typeof achievements.$inferSelect>()),
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
