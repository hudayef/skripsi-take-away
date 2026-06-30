/**
 * =========================================
 * Skripizee — User Routes
 * =========================================
 */
import { Router } from "express";
import { authenticate } from "../auth/auth.middleware";
import { getProfile, updateProfile } from "./user.controller";

const router = Router();
router.use(authenticate);
router.get("/me", getProfile);
router.put("/me", updateProfile);

export default router;
