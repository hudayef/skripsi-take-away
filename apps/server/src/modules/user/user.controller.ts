/**
 * =========================================
 * Skripizee — User Controller
 * =========================================
 */
import { Request, Response, NextFunction } from "express";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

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
