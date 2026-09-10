/**
 * ===================================================
 * Skripizee — Payment Routes
 * ===================================================
 */
import { Router } from "express";
import { authenticate } from "../auth/auth.middleware";
import {
  createOrder, getMyOrders, uploadProof, uploadProofMiddleware, midtransWebhook,
} from "./payment.controller";

const router = Router();

// Public webhook — called by Midtrans (no JWT). Signature verified inside.
router.post("/webhook/midtrans", midtransWebhook);

router.use(authenticate);

router.post("/orders", createOrder);
router.get("/orders", getMyOrders);
router.post(
  "/orders/:id/proof",
  (req, res, next) => {
    uploadProofMiddleware(req, res, (err: any) => {
      if (err) {
        res.status(400).json({ success: false, error: "File harus berupa gambar (maks 5MB)" });
        return;
      }
      next();
    });
  },
  uploadProof
);

export default router;
