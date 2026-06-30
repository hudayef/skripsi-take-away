/**
 * =========================================
 * Skripizee — Auth Routes
 * -----------------------------------------
 * Authentication routes: register, login,
 * refresh token, and logout endpoints.
 * =========================================
 */

import { Router } from "express";
import { register, login, refreshToken, logout, getMe } from "./auth.controller";
import { authenticate } from "./auth.middleware";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.post("/refresh", refreshToken);
router.post("/logout", authenticate, logout);
router.get("/me", authenticate, getMe);

export default router;
