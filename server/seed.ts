import { db } from "./db";
import { users, posts, comments, puffEntries, achievements } from "@shared/schema";
import { eq } from "drizzle-orm";

export async function seed() {
  // Create a system user for announcements
  const systemUserId = "system-coach";
  let [systemUser] = await db.select().from(users).where(eq(users.id, systemUserId));
  
  if (!systemUser) {
    [systemUser] = await db.insert(users).values({
      id: systemUserId,
      email: "coach@aicqd.app",
      firstName: "AI",
      lastName: "Coach",
      profileImageUrl: "https://api.dicebear.com/7.x/bottts/svg?seed=Coach",
    }).returning();
  }

  // Check for existing posts
  const existingPosts = await db.select().from(posts);
  if (existingPosts.length === 0) {
    // Seed Welcome Post
    const [post] = await db.insert(posts).values({
      userId: systemUserId,
      content: "Welcome to AICQD! We're here to help you on your journey to quit vaping. Share your progress and support each other!",
      likes: 10,
    }).returning();

    // Seed Comment
    await db.insert(comments).values({
      postId: post.id,
      userId: systemUserId,
      content: "Let's do this together! 💪",
    });
    
    console.log("Seeded welcome post");
  }

  console.log("Database seeded successfully");
}
