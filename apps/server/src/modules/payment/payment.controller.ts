/**
 * ===================================================
 * Skripizee — Payment Controller
 * -----------------------------------------
 * Paid plan orders. Payment is manual for now:
 * the user selects a method (bank transfer or QR
 * scan via Midtrans QRIS image) and an admin
 * verifies the order.
 * ===================================================
 */

import { Request, Response, NextFunction } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import prisma from "../../lib/prisma";
import { createNotification } from "../../lib/notify";
import { PLAN_PRICES, PAYMENT_METHODS, PLANS } from "../../lib/plans";
import { isMidtransConfigured, midtransSignature, safeEqual } from "../../lib/midtrans";

// Proof-of-payment uploads (multer, disk storage)
const uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname) || ".png";
    cb(null, `proof-${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`);
  },
});

export const uploadProofMiddleware = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith("image/")) cb(null, true);
    else cb(new Error("ONLY_IMAGES"));
  },
}).single("proof");

export async function createOrder(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user.id;
    const { plan, method } = req.body;

    if (!PLANS.includes(plan)) {
      res.status(400).json({ success: false, error: "Invalid plan" });
      return;
    }
    if (!PAYMENT_METHODS.includes(method)) {
      res.status(400).json({ success: false, error: "Invalid payment method" });
      return;
    }

    const order = await prisma.paymentOrder.create({
      data: {
        userId,
        plan,
        amount: PLAN_PRICES[plan],
        method,
      },
    });

    await createNotification(
      userId,
      "Pesanan Dibuat",
      `Pesanan paket ${plan} (${method === "qris" ? "QRIS" : "Transfer"}) menunggu verifikasi admin. ID: ${order.id}`,
      "info"
    );

    res.status(201).json({ success: true, data: order });
  } catch (error) { next(error); }
}

export async function getMyOrders(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user.id;
    const orders = await prisma.paymentOrder.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 20,
    });
    res.json({ success: true, data: orders });
  } catch (error) { next(error); }
}

export async function uploadProof(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user.id;
    const order = await prisma.paymentOrder.findFirst({
      where: { id: String(req.params.id), userId },
      select: { id: true, status: true },
    });

    if (!order) {
      res.status(404).json({ success: false, error: "Order not found" });
      return;
    }
    if (order.status !== "PENDING") {
      res.status(400).json({ success: false, error: "Hanya pesanan PENDING yang dapat diunggah buktinya" });
      return;
    }

    const file = (req as any).file;
    if (!file) {
      res.status(400).json({ success: false, error: "File bukti wajib diunggah" });
      return;
    }

    const proofUrl = `/uploads/${file.filename}`;
    await prisma.paymentOrder.update({
      where: { id: order.id },
      data: { proofUrl },
    });

    res.json({ success: true, message: "Bukti pembayaran diunggah", data: { proofUrl } });
  } catch (error) { next(error); }
}

/**
 * Midtrans webhook — automatically verifies payment and activates the plan.
 * `order_id` from Midtrans must match the Skripizee payment order id.
 * Only active when MIDTRANS_SERVER_KEY is set in the environment.
 */
export async function midtransWebhook(req: Request, res: Response, next: NextFunction) {
  try {
    if (!isMidtransConfigured()) {
      res.status(503).json({ success: false, error: "Midtrans belum dikonfigurasi. Isi MIDTRANS_SERVER_KEY di .env." });
      return;
    }

    const {
      order_id,
      status_code,
      gross_amount,
      signature_key,
      transaction_status,
      payment_type,
    } = req.body ?? {};

    const orderId = String(order_id ?? "");
    const statusCode = String(status_code ?? "");
    const grossAmount = String(gross_amount ?? "");
    const receivedSignature = String(signature_key ?? "");

    if (!receivedSignature) {
      res.status(403).json({ success: false, error: "Signature wajib dikirim" });
      return;
    }

    const expected = midtransSignature(orderId, statusCode, grossAmount);
    if (!safeEqual(receivedSignature, expected)) {
      res.status(403).json({ success: false, error: "Signature tidak valid" });
      return;
    }

    const order = await prisma.paymentOrder.findUnique({
      where: { id: orderId },
      include: { user: { select: { id: true } } },
    });
    if (!order) {
      res.status(404).json({ success: false, error: "Order not found" });
      return;
    }

    const status = String(transaction_status ?? "");
    if (status === "capture" || status === "settlement") {
      await prisma.$transaction([
        prisma.paymentOrder.update({
          where: { id: order.id },
          data: {
            status: "PAID",
            verifiedAt: new Date(),
            notes: payment_type ? `Midtrans ${payment_type}` : "Midtrans",
          },
        }),
        prisma.user.update({
          where: { id: order.user.id },
          data: { plan: order.plan },
        }),
      ]);
      await createNotification(
        order.user.id,
        "Paket Diaktifkan",
        `Pembayaran paket ${order.plan} terverifikasi otomatis via Midtrans.`,
        "success"
      );
    } else if (status === "deny" || status === "cancel" || status === "expire") {
      await prisma.paymentOrder.update({
        where: { id: order.id },
        data: { status: "REJECTED", verifiedAt: new Date() },
      });
      await createNotification(
        order.user.id,
        "Pesanan Gagal",
        `Pembayaran paket ${order.plan} tidak terselesaikan (${status}).`,
        "error"
      );
    }

    res.json({ success: true });
  } catch (error) { next(error); }
}
