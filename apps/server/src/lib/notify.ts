/**
 * ===================================================
 * Skripizee — Notification Helper
 * -----------------------------------------
 * Creates a notification row for a user. Failures are
 * logged and swallowed so they never break the flow.
 * ===================================================
 */

import prisma from "./prisma";

export async function createNotification(
  userId: string,
  title: string,
  message: string,
  type = "info"
): Promise<void> {
  try {
    await prisma.notification.create({
      data: { userId, title, message, type },
    });
  } catch (error) {
    console.error("Failed to create notification:", error);
  }
}
