import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";
import { registerChatRoutes } from "./replit_integrations/chat";
import { registerImageRoutes } from "./replit_integrations/image";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup Auth
  await setupAuth(app);
  registerAuthRoutes(app);
  
  // Setup AI Integrations
  registerChatRoutes(app);
  registerImageRoutes(app);

  // Protected API Routes
  
  // Settings
  app.get(api.userSettings.get.path, isAuthenticated, async (req: any, res) => {
    const settings = await storage.getUserSettings(req.user.claims.sub);
    if (!settings) return res.status(404).json({ message: "Settings not found" });
    res.json(settings);
  });

  app.post(api.userSettings.update.path, isAuthenticated, async (req: any, res) => {
    const settings = await storage.updateUserSettings(req.user.claims.sub, req.body);
    res.json(settings);
  });

  // Puffs
  app.get(api.puffs.list.path, isAuthenticated, async (req: any, res) => {
    const puffs = await storage.getPuffEntries(req.user.claims.sub);
    res.json(puffs);
  });

  app.post(api.puffs.track.path, isAuthenticated, async (req: any, res) => {
    const { count } = req.body;
    const entry = await storage.trackPuff(req.user.claims.sub, count);
    res.status(201).json(entry);
  });

  app.get(api.puffs.stats.path, isAuthenticated, async (req: any, res) => {
    const stats = await storage.getPuffStats(req.user.claims.sub);
    res.json(stats);
  });

  // Community
  app.get(api.community.posts.list.path, isAuthenticated, async (req, res) => {
    const posts = await storage.getPosts();
    res.json(posts);
  });

  app.post(api.community.posts.create.path, isAuthenticated, async (req: any, res) => {
    const post = await storage.createPost(req.user.claims.sub, req.body);
    res.status(201).json(post);
  });

  app.get(api.community.comments.list.path, isAuthenticated, async (req, res) => {
    const comments = await storage.getComments(Number(req.params.postId));
    res.json(comments);
  });

  app.post(api.community.comments.create.path, isAuthenticated, async (req: any, res) => {
    const comment = await storage.createComment(req.user.claims.sub, Number(req.params.postId), req.body.content);
    res.status(201).json(comment);
  });
  
  // Achievements
  app.get(api.achievements.list.path, isAuthenticated, async (req: any, res) => {
    const achievements = await storage.getAchievements(req.user.claims.sub);
    res.json(achievements);
  });

  return httpServer;
}
