/**
 * ===================================================
 * Skripizee — Admin Routes
 * ===================================================
 */
import { Router } from "express";
import { authenticate, requireAdmin } from "../auth/auth.middleware";
import {
  getOverview, getDailyUsage, listUsers, listOrders, verifyOrder,
} from "./admin.controller";

const router = Router();
router.use(authenticate, requireAdmin);

router.get("/overview", getOverview);
router.get("/usage/daily", getDailyUsage);
router.get("/users", listUsers);
router.get("/orders", listOrders);
router.put("/orders/:id/verify", verifyOrder);

export default router;
