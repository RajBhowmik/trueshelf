import { Router } from "express";
import prisma from "../config/db.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

// List current user's overrides (user-scoped).
router.get("/", requireAuth, async (req, res) => {
  try {
    const overrides = await prisma.override.findMany({
      where: { userId: req.user.id },
      orderBy: [{ createdAt: "desc" }],
    });
    res.json({ overrides });
  } catch (err) {
    res.status(500).json({ error: (process.env.NODE_ENV === "production" ? "Internal server error" : err.message) });
  }
});

// Capture a new override / outcome annotation.
router.post("/", requireAuth, async (req, res) => {
  try {
    const { recommendationId, productId, storeId, type, adjustedQty, reason } = req.body;
    if (!productId || !storeId || !type || !reason) {
      return res.status(400).json({ error: "Product, store, type and reason are required." });
    }
    const allowedTypes = ["substitution", "lost-sale", "manual-buy", "annotation"];
    if (!allowedTypes.includes(type)) {
      return res.status(400).json({ error: "Unknown override type." });
    }
    const override = await prisma.override.create({
      data: {
        userId: req.user.id,
        recommendationId: recommendationId || null,
        productId,
        storeId,
        type,
        adjustedQty: typeof adjustedQty === "number" ? Math.round(adjustedQty) : null,
        reason,
        outcome: "pending",
      },
    });
    res.status(201).json({ override });
  } catch (err) {
    res.status(500).json({ error: (process.env.NODE_ENV === "production" ? "Internal server error" : err.message) });
  }
});

// Update outcome (user-scoped via findFirst).
router.put("/:id", requireAuth, async (req, res) => {
  try {
    const { outcome } = req.body;
    const allowed = ["pending", "confirmed", "resolved", "fed-to-retraining"];
    if (outcome && !allowed.includes(outcome)) {
      return res.status(400).json({ error: "Unknown outcome." });
    }
    const existing = await prisma.override.findFirst({
      where: { id: req.params.id, userId: req.user.id },
    });
    if (!existing) return res.status(404).json({ error: "Override not found." });
    const updated = await prisma.override.update({
      where: { id: existing.id, userId: req.user.id },
      data: { outcome: outcome || existing.outcome },
    });
    res.json({ override: updated });
  } catch (err) {
    res.status(500).json({ error: (process.env.NODE_ENV === "production" ? "Internal server error" : err.message) });
  }
});

export default router;