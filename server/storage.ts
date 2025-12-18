import { 
  userSettings, puffEntries, posts, comments, achievements, users,
  type UserSettings, type InsertUserSettings,
  type PuffEntry, type InsertPuffEntry,
  type Post, type InsertPost,
  type Comment, type InsertComment,
  type Achievement,
  type User
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, sql, and } from "drizzle-orm";

export interface IStorage {
  // Settings
  getUserSettings(userId: string): Promise<UserSettings | undefined>;
  updateUserSettings(userId: string, settings: Partial<InsertUserSettings>): Promise<UserSettings>;
  
  // Puffs
  getPuffEntries(userId: string): Promise<PuffEntry[]>;
  trackPuff(userId: string, count: number): Promise<PuffEntry>;
  getPuffStats(userId: string): Promise<any>;

  // Community
  getPosts(): Promise<(Post & { author: User })[]>;
  createPost(userId: string, post: InsertPost): Promise<Post>;
  getComments(postId: number): Promise<(Comment & { author: User })[]>;
  createComment(userId: string, postId: number, content: string): Promise<Comment>;
  
  // Achievements
  getAchievements(userId: string): Promise<Achievement[]>;
}

export class DatabaseStorage implements IStorage {
  async getUserSettings(userId: string): Promise<UserSettings | undefined> {
    const [settings] = await db.select().from(userSettings).where(eq(userSettings.userId, userId));
    return settings;
  }

  async updateUserSettings(userId: string, settings: Partial<InsertUserSettings>): Promise<UserSettings> {
    const existing = await this.getUserSettings(userId);
    if (existing) {
      const [updated] = await db.update(userSettings)
        .set(settings)
        .where(eq(userSettings.id, existing.id))
        .returning();
      return updated;
    } else {
      const [created] = await db.insert(userSettings)
        .values({ ...settings, userId } as any)
        .returning();
      return created;
    }
  }

  async getPuffEntries(userId: string): Promise<PuffEntry[]> {
    return db.select().from(puffEntries)
      .where(eq(puffEntries.userId, userId))
      .orderBy(desc(puffEntries.timestamp));
  }

  async trackPuff(userId: string, count: number): Promise<PuffEntry> {
    const [entry] = await db.insert(puffEntries)
      .values({ userId, count })
      .returning();
    return entry;
  }

  async getPuffStats(userId: string): Promise<any> {
    const entries = await this.getPuffEntries(userId);
    const settings = await this.getUserSettings(userId);
    
    // Simple stats calculation
    const today = new Date();
    today.setHours(0,0,0,0);
    
    const todayPuffs = entries
      .filter(e => e.timestamp >= today)
      .reduce((acc, curr) => acc + curr.count, 0);
      
    const totalPuffs = entries.reduce((acc, curr) => acc + curr.count, 0);
    
    // Money saved logic would go here based on settings (puffs per pod / cost per pod)
    let moneySaved = 0;
    if (settings) {
        // Example: cost per puff
        const costPerPuff = settings.costPerPod! / settings.puffsPerPod!;
        // Assuming quit date, money saved = (days since quit * expected daily puffs * cost) - (actual puffs * cost)
        // For MVP just showing "Spent" vs "Saved" is tricky without historical baseline.
        // Let's just return raw numbers for now.
    }

    return {
      today: todayPuffs,
      total: totalPuffs,
      weeklyAverage: 0, // Implement properly
      moneySaved: 0
    };
  }

  async getPosts(): Promise<(Post & { author: User })[]> {
    const rows = await db.select({
      post: posts,
      author: users
    })
    .from(posts)
    .innerJoin(users, eq(posts.userId, users.id))
    .orderBy(desc(posts.createdAt));
    
    return rows.map(r => ({ ...r.post, author: r.author }));
  }

  async createPost(userId: string, post: InsertPost): Promise<Post> {
    const [newPost] = await db.insert(posts)
      .values({ ...post, userId })
      .returning();
    return newPost;
  }

  async getComments(postId: number): Promise<(Comment & { author: User })[]> {
    const rows = await db.select({
      comment: comments,
      author: users
    })
    .from(comments)
    .innerJoin(users, eq(comments.userId, users.id))
    .where(eq(comments.postId, postId))
    .orderBy(comments.createdAt);
    
    return rows.map(r => ({ ...r.comment, author: r.author }));
  }

  async createComment(userId: string, postId: number, content: string): Promise<Comment> {
    const [comment] = await db.insert(comments)
      .values({ userId, postId, content })
      .returning();
    return comment;
  }

  async getAchievements(userId: string): Promise<Achievement[]> {
    return db.select().from(achievements).where(eq(achievements.userId, userId));
  }
}

export const storage = new DatabaseStorage();
