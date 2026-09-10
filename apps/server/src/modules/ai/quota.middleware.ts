/**
 * ===================================================
 * Skripizee — AI Quota Middleware
 * -----------------------------------------
 * Enforces daily AI generation limits per plan using
 * the AiUsage table. Admins are unlimited.
 * ===================================================
 */

import { Request, Response, NextFunction } from "express";
import prisma from "../../lib/prisma";
import { DAILY_AI_LIMITS } from "../../lib/plans";

const startOfToday = (): Date => {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  return start;
};

export async function getQuota(req: Request, res: Response, next: NextFunction) {
  try {
    const user = (req as any).user;
    const limit = user.role === "ADMIN" ? null : DAILY_AI_LIMITS[user.plan] ?? 0;
    const used = await prisma.aiUsage.count({
      where: { userId: user.id, createdAt: { gte: startOfToday() } },
    });
    res.json({ success: true, data: { limit, used } });
  } catch (error) { next(error); }
}

export async function enforceQuota(req: Request, res: Response, next: NextFunction) {
  try {
    const user = (req as any).user;
    if (user.role === "ADMIN") return next();

    const limit = DAILY_AI_LIMITS[user.plan];
    if (!limit) return next();

    const used = await prisma.aiUsage.count({
      where: { userId: user.id, createdAt: { gte: startOfToday() } },
    });

    if (used >= limit) {
      res.status(429).json({
        success: false,
        error: `Kuota AI harian tercapai (${limit} panggilan/hari). Upgrade paket untuk limit yang lebih besar.`,
        data: { limit, used },
      });
      return;
    }

    next();
  } catch (error) { next(error); }
}
