/**
 * =========================================
 * Skripizee — User Controller
 * =========================================
 */
import { Request, Response, NextFunction } from "express";
import prisma from "../../lib/prisma";

export async function getProfile(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user.id;
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true, email: true, name: true, avatar: true,
        university: true, faculty: true, department: true,
        studentId: true, role: true, plan: true, createdAt: true,
      },
    });
    res.json({ success: true, data: user });
  } catch (error) { next(error); }
}

export async function updateProfile(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user.id;
    const { name, university, faculty, department, studentId } = req.body;
    const user = await prisma.user.update({
      where: { id: userId },
      data: { name, university, faculty, department, studentId },
      select: {
        id: true, email: true, name: true, avatar: true,
        university: true, faculty: true, department: true,
        studentId: true, role: true, plan: true,
      },
    });
    res.json({ success: true, data: user, message: "Profile updated" });
  } catch (error) { next(error); }
}

export async function createTitleSuggestion(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user.id;
    const { department, interests, method, keywords, suggestions } = req.body;

    if (!department || !interests) {
      res.status(400).json({ success: false, error: "Department and interests are required" });
      return;
    }

    const record = await prisma.titleSuggestion.create({
      data: {
        userId,
        department: String(department),
        interests: String(interests),
        method: method !== undefined ? String(method) : null,
        keywords: String(keywords ?? ""),
        suggestions: Array.isArray(suggestions) ? suggestions : [],
      },
    });

    res.status(201).json({ success: true, data: record });
  } catch (error) { next(error); }
}

export async function getTitleSuggestions(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user.id;
    const records = await prisma.titleSuggestion.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 10,
    });
    res.json({ success: true, data: records });
  } catch (error) { next(error); }
}

export async function getNotifications(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user.id;
    const notifications = await prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 20,
    });
    res.json({ success: true, data: notifications });
  } catch (error) { next(error); }
}

export async function markNotificationRead(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user.id;
    const id = String(req.params.id);
    const notification = await prisma.notification.findFirst({
      where: { id, userId },
      select: { id: true },
    });

    if (!notification) {
      res.status(404).json({ success: false, error: "Notification not found" });
      return;
    }

    await prisma.notification.update({
      where: { id: notification.id },
      data: { read: true },
    });
    res.json({ success: true, message: "Notification marked as read" });
  } catch (error) { next(error); }
}

export async function markAllNotificationsRead(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user.id;
    await prisma.notification.updateMany({
      where: { userId, read: false },
      data: { read: true },
    });
    res.json({ success: true, message: "All notifications marked as read" });
  } catch (error) { next(error); }
}
