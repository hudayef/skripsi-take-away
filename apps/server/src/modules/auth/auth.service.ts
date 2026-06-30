/**
 * =========================================
 * Skripizee — Auth Service
 * -----------------------------------------
 * Business logic for authentication:
 * password hashing, JWT generation,
 * token validation, and session management.
 * =========================================
 */

import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const JWT_SECRET = process.env.JWT_SECRET || "skripizee-secret-key";
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || "skripizee-refresh-secret";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "15m";
const JWT_REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || "7d";

interface RegisterInput {
  email: string;
  password: string;
  name: string;
  university?: string;
  department?: string;
}

export class AuthService {
  /**
   * Register a new user
   */
  async register(input: RegisterInput) {
    const existingUser = await prisma.user.findUnique({
      where: { email: input.email },
    });

    if (existingUser) {
      throw new Error("EMAIL_EXISTS");
    }

    const hashedPassword = await bcrypt.hash(input.password, 12);

    const user = await prisma.user.create({
      data: {
        email: input.email,
        password: hashedPassword,
        name: input.name,
        university: input.university,
        department: input.department,
      },
      select: {
        id: true,
        email: true,
        name: true,
        university: true,
        department: true,
        role: true,
        plan: true,
        createdAt: true,
      },
    });

    const tokens = this.generateTokens(user.id);

    return {
      user,
      ...tokens,
    };
  }

  /**
   * Login with email and password
   */
  async login(email: string, password: string) {
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user || !user.password) {
      throw new Error("INVALID_CREDENTIALS");
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new Error("INVALID_CREDENTIALS");
    }

    const tokens = this.generateTokens(user.id);

    // Store session
    await prisma.session.create({
      data: {
        token: tokens.accessToken,
        userId: user.id,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      },
    });

    const { password: _, ...userWithoutPassword } = user;

    return {
      user: userWithoutPassword,
      ...tokens,
    };
  }

  /**
   * Refresh access token
   */
  async refreshToken(refreshToken: string) {
    const payload = jwt.verify(refreshToken, JWT_REFRESH_SECRET) as {
      userId: string;
    };

    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        plan: true,
      },
    });

    if (!user) {
      throw new Error("USER_NOT_FOUND");
    }

    const tokens = this.generateTokens(user.id);

    return {
      user,
      ...tokens,
    };
  }

  /**
   * Logout and invalidate session
   */
  async logout(token: string) {
    await prisma.session.deleteMany({
      where: { token },
    });
  }

  /**
   * Verify access token and return user
   */
  async verifyToken(token: string) {
    const payload = jwt.verify(token, JWT_SECRET) as { userId: string };

    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: {
        id: true,
        email: true,
        name: true,
        avatar: true,
        university: true,
        faculty: true,
        department: true,
        studentId: true,
        role: true,
        plan: true,
        createdAt: true,
      },
    });

    if (!user) {
      throw new Error("USER_NOT_FOUND");
    }

    return user;
  }

  /**
   * Generate access and refresh tokens
   */
  private generateTokens(userId: string) {
    const accessToken = jwt.sign({ userId }, JWT_SECRET, {
      expiresIn: JWT_EXPIRES_IN,
    } as jwt.SignOptions);

    const refreshToken = jwt.sign({ userId }, JWT_REFRESH_SECRET, {
      expiresIn: JWT_REFRESH_EXPIRES_IN,
    } as jwt.SignOptions);

    return { accessToken, refreshToken };
  }
}
