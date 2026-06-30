/**
 * =========================================
 * Skripizee — Auth Controller
 * -----------------------------------------
 * Handles authentication logic: registration,
 * login with email/password, token management.
 * =========================================
 */

import { Request, Response, NextFunction } from "express";
import { AuthService } from "./auth.service";

const authService = new AuthService();

export async function register(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, password, name, university, department } = req.body;

    if (!email || !password || !name) {
      res.status(400).json({
        success: false,
        error: "Email, password, and name are required",
      });
      return;
    }

    const result = await authService.register({
      email,
      password,
      name,
      university,
      department,
    });

    res.status(201).json({
      success: true,
      data: result,
      message: "Registration successful",
    });
  } catch (error: any) {
    if (error.message === "EMAIL_EXISTS") {
      res.status(409).json({
        success: false,
        error: "Email already registered",
      });
      return;
    }
    next(error);
  }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({
        success: false,
        error: "Email and password are required",
      });
      return;
    }

    const result = await authService.login(email, password);

    res.json({
      success: true,
      data: result,
      message: "Login successful",
    });
  } catch (error: any) {
    if (error.message === "INVALID_CREDENTIALS") {
      res.status(401).json({
        success: false,
        error: "Invalid email or password",
      });
      return;
    }
    next(error);
  }
}

export async function refreshToken(req: Request, res: Response, next: NextFunction) {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      res.status(400).json({
        success: false,
        error: "Refresh token is required",
      });
      return;
    }

    const result = await authService.refreshToken(refreshToken);

    res.json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    res.status(401).json({
      success: false,
      error: "Invalid or expired refresh token",
    });
  }
}

export async function logout(req: Request, res: Response, next: NextFunction) {
  try {
    const token = req.headers.authorization?.replace("Bearer ", "");
    if (token) {
      await authService.logout(token);
    }
    res.json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error) {
    next(error);
  }
}

export async function getMe(req: Request, res: Response, next: NextFunction) {
  try {
    res.json({
      success: true,
      data: (req as any).user,
    });
  } catch (error) {
    next(error);
  }
}
