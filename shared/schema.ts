import { pgTable, text, serial, integer, boolean, timestamp, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Export Auth and Chat models
export * from "./models/auth";
export * from "./models/chat";

import { users } from "./models/auth";

// App specific tables
export const userSettings = pgTable("user_settings", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  costPerPod: integer("cost_per_pod").default(500), // in cents
  puffsPerPod: integer("puffs_per_pod").default(300),
  quitDate: timestamp("quit_date"),
  currency: text("currency").default("USD"),
});

export const puffEntries = pgTable("puff_entries", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  count: integer("count").notNull(), // Number of puffs in this entry (usually 1, or accumulated)
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

export const posts = pgTable("posts", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  content: text("content").notNull(),
  likes: integer("likes").default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const comments = pgTable("comments", {
  id: serial("id").primaryKey(),
  postId: integer("post_id").notNull().references(() => posts.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const achievements = pgTable("achievements", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  type: text("type").notNull(), // e.g., '1_day_clean', 'saved_100_dollars'
  unlockedAt: timestamp("unlocked_at").defaultNow().notNull(),
});

// Zod Schemas
export const insertUserSettingsSchema = createInsertSchema(userSettings).omit({ id: true });
export const insertPuffEntrySchema = createInsertSchema(puffEntries).omit({ id: true, timestamp: true });
export const insertPostSchema = createInsertSchema(posts).omit({ id: true, createdAt: true, likes: true });
export const insertCommentSchema = createInsertSchema(comments).omit({ id: true, createdAt: true });

// Types
export type UserSettings = typeof userSettings.$inferSelect;
export type InsertUserSettings = z.infer<typeof insertUserSettingsSchema>;
export type PuffEntry = typeof puffEntries.$inferSelect;
export type InsertPuffEntry = z.infer<typeof insertPuffEntrySchema>;
export type Post = typeof posts.$inferSelect;
export type InsertPost = z.infer<typeof insertPostSchema>;
export type Comment = typeof comments.$inferSelect;
export type InsertComment = z.infer<typeof insertCommentSchema>;
export type Achievement = typeof achievements.$inferSelect;
