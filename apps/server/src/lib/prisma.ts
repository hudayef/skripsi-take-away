/**
 * ===================================================
 * Skripizee — Prisma Singleton
 * -----------------------------------------
 * Single shared PrismaClient instance to avoid
 * exhausting the database connection pool.
 * ===================================================
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export default prisma;
