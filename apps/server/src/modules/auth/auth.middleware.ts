/**
 * =========================================
 * Skripizee — Auth Middleware
 * -----------------------------------------
 * JWT authentication middleware that
 * verifies tokens and attaches user to req.
 * =========================================
 */

import { Request, Response, NextFunction } from "express";
import { AuthService } from "./auth.service";

const authService = new AuthService();

export async function authenticate(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      res.status(401).json({
        success: false,
        error: "Authentication required. Please provide a valid token.",
      });
      return;
    }

    const token = authHeader.replace("Bearer ", "");
    const user = await authService.verifyToken(token);

    (req as any).user = user;
    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      error: "Invalid or expired token",
    });
  }
}

/**
 * Admin-only middleware
 */
export function requireAdmin(
  req: Request,
  res: Response,
  next: NextFunction
) {
  if ((req as any).user?.role !== "ADMIN") {
    res.status(403).json({
      success: false,
      error: "Admin access required",
    });
    return;
  }
  next();
}
