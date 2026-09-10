/**
 * =========================================
 * Skripizee — User Routes
 * =========================================
 */
import { Router } from "express";
import { authenticate } from "../auth/auth.middleware";
import {
  getProfile, updateProfile,
  createTitleSuggestion, getTitleSuggestions,
  getNotifications, markNotificationRead, markAllNotificationsRead,
} from "./user.controller";

const router = Router();
router.use(authenticate);
router.get("/me", getProfile);
router.put("/me", updateProfile);
router.post("/title-suggestions", createTitleSuggestion);
router.get("/title-suggestions", getTitleSuggestions);
router.get("/notifications", getNotifications);
router.put("/notifications/read-all", markAllNotificationsRead);
router.put("/notifications/:id/read", markNotificationRead);

export default router;
