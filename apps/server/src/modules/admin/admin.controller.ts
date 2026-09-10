/**
 * ===================================================
 * Skripizee — Admin Controller
 * -----------------------------------------
 * Admin-only endpoints: usage overview, user list,
 * payment order management, and order verification.
 * ===================================================
 */

import { Request, Response, NextFunction } from "express";
import prisma from "../../lib/prisma";
import { createNotification } from "../../lib/notify";

export async function getOverview(req: Request, res: Response, next: NextFunction) {
  try {
    const [users, orders, pendingOrders, paidOrders, aiCost, aiCallsToday, revenue] = await Promise.all([
      prisma.user.count(),
      prisma.paymentOrder.count(),
      prisma.paymentOrder.count({ where: { status: "PENDING" } }),
      prisma.paymentOrder.count({ where: { status: "PAID" } }),
      prisma.aiUsage.aggregate({ _sum: { cost: true } }),
      prisma.aiUsage.count({
        where: {
          createdAt: { gte: new Date(new Date().setHours(0, 0, 0, 0)) },
        },
      }),
      prisma.paymentOrder.aggregate({ where: { status: "PAID" }, _sum: { amount: true } }),
    ]);

    res.json({
      success: true,
      data: {
        users,
        orders,
        pendingOrders,
        paidOrders,
        totalAiCost: aiCost._sum.cost ?? 0,
        aiCallsToday,
        totalRevenue: revenue._sum.amount ?? 0,
      },
    });
  } catch (error) { next(error); }
}

export async function getDailyUsage(req: Request, res: Response, next: NextFunction) {
  try {
    const days = Math.min(Math.max(Number(req.query.days) || 14, 1), 90);
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - (days - 1));

    const rows = await prisma.aiUsage.findMany({
      where: { createdAt: { gte: start } },
      select: { createdAt: true, totalTokens: true, cost: true },
    });

    const byDay = new Map<string, { calls: number; totalTokens: number; cost: number }>();
    for (let i = 0; i < days; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      byDay.set(d.toISOString().slice(0, 10), { calls: 0, totalTokens: 0, cost: 0 });
    }

    for (const row of rows) {
      const key = row.createdAt.toISOString().slice(0, 10);
      const entry = byDay.get(key);
      if (entry) {
        entry.calls += 1;
        entry.totalTokens += row.totalTokens;
        entry.cost += row.cost;
      }
    }

    res.json({
      success: true,
      data: Array.from(byDay.entries()).map(([date, v]) => ({
        date,
        calls: v.calls,
        totalTokens: v.totalTokens,
        cost: Math.round(v.cost * 100) / 100,
      })),
    });
  } catch (error) { next(error); }
}

export async function listUsers(req: Request, res: Response, next: NextFunction) {
  try {
    const users = await prisma.user.findMany({
      take: 50,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        email: true,
        name: true,
        university: true,
        department: true,
        role: true,
        plan: true,
        createdAt: true,
        _count: { select: { theses: true } },
      },
    });

    const usage = await prisma.aiUsage.groupBy({
      by: ["userId"],
      _sum: { cost: true, totalTokens: true },
    });
    const usageMap = new Map(usage.map((u) => [u.userId, u._sum]));

    res.json({
      success: true,
      data: users.map((u) => ({
        ...u,
        totalAiCost: usageMap.get(u.id)?.cost ?? 0,
        totalTokens: usageMap.get(u.id)?.totalTokens ?? 0,
      })),
    });
  } catch (error) { next(error); }
}

export async function listOrders(req: Request, res: Response, next: NextFunction) {
  try {
    const orders = await prisma.paymentOrder.findMany({
      take: 50,
      orderBy: { createdAt: "desc" },
      include: { user: { select: { id: true, email: true, name: true } } },
    });
    res.json({ success: true, data: orders });
  } catch (error) { next(error); }
}

export async function verifyOrder(req: Request, res: Response, next: NextFunction) {
  try {
    const adminId = (req as any).user.id;
    const { action } = req.body;
    if (action !== "approve" && action !== "reject") {
      res.status(400).json({ success: false, error: "Action must be 'approve' or 'reject'" });
      return;
    }

    const order = await prisma.paymentOrder.findUnique({
      where: { id: String(req.params.id) },
      include: { user: { select: { id: true, plan: true } } },
    });
    if (!order) {
      res.status(404).json({ success: false, error: "Order not found" });
      return;
    }

    if (action === "approve") {
      await prisma.$transaction([
        prisma.paymentOrder.update({
          where: { id: order.id },
          data: { status: "PAID", verifiedBy: adminId, verifiedAt: new Date() },
        }),
        prisma.user.update({
          where: { id: order.user.id },
          data: { plan: order.plan },
        }),
      ]);
      await createNotification(
        order.user.id,
        "Paket Diaktifkan",
        `Paket ${order.plan} Anda telah aktif. Terima kasih telah berlangganan Skripizee!`,
        "success"
      );
    } else {
      await prisma.paymentOrder.update({
        where: { id: order.id },
        data: { status: "REJECTED", verifiedBy: adminId, verifiedAt: new Date() },
      });
      await createNotification(
        order.user.id,
        "Pesanan Ditolak",
        `Pesanan ${order.plan} Anda ditolak. Hubungi admin untuk bantuan lebih lanjut.`,
        "error"
      );
    }

    res.json({ success: true, message: `Order ${action === "approve" ? "approved" : "rejected"}` });
  } catch (error) { next(error); }
}
