/**
 * ===================================================
 * Skripizee — Midtrans Helper
 * -----------------------------------------
 * Reads Midtrans credentials from environment and
 * verifies webhook signatures (SHA-512 of
 * orderId + statusCode + grossAmount + serverKey).
 * ===================================================
 */

import crypto from "crypto";

export function isMidtransConfigured(): boolean {
  return Boolean(process.env.MIDTRANS_SERVER_KEY);
}

export function midtransSignature(orderId: string, statusCode: string, grossAmount: string): string {
  return crypto
    .createHash("sha512")
    .update(`${orderId}${statusCode}${grossAmount}${process.env.MIDTRANS_SERVER_KEY ?? ""}`)
    .digest("hex");
}

export function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}
