import { Router } from "express";
import prisma from "../config/db.js";
import { requireAuth } from "../middleware/auth.js";
import { recomputeBuyQueue } from "../services/analytics.js";

const router = Router();

// Each planner owns their own buy queue — every query is scoped by req.user.id.

// Weekly buy queue. Generates the planner's queue on first access if empty.
router.get("/", requireAuth, async (req, res) => {
  try {
    const existing = await prisma.buyRecommendation.count({ where: { userId: req.user.id } });
    if (existing === 0) {
      await recomputeBuyQueue(prisma, req.user.id);
    }

    const { status, category } = req.query;
    const where = { userId: req.user.id };
    if (status && status !== "all") where.status = status;
    if (category && category !== "all") where.category = category;

    const recommendations = await prisma.buyRecommendation.findMany({
      where,
      orderBy: [{ recommendedQty: "desc" }],
    });
    res.json({ recommendations });
  } catch (err) {
    res.status(500).json({ error: (process.env.NODE_ENV === "production" ? "Internal server error" : err.message) });
  }
});

// Regenerate the planner's recommendations from corrected demand.
router.post("/recompute", requireAuth, async (req, res) => {
  try {
    const result = await recomputeBuyQueue(prisma, req.user.id);
    res.json({ ok: true, recs: result.recs });
  } catch (err) {
    res.status(500).json({ error: (process.env.NODE_ENV === "production" ? "Internal server error" : err.message) });
  }
});

// Approve or adjust a single recommendation — scoped to the owning planner.
router.put("/:id", requireAuth, async (req, res) => {
  try {
    const { status, recommendedQty } = req.body;
    const allowed = ["pending", "approved", "adjusted", "skipped"];
    if (status && !allowed.includes(status)) {
      return res.status(400).json({ error: "Unknown status." });
    }
    const existing = await prisma.buyRecommendation.findFirst({
      where: { id: req.params.id, userId: req.user.id },
    });
    if (!existing) return res.status(404).json({ error: "Recommendation not found." });

    const data = {};
    if (status) data.status = status;
    if (typeof recommendedQty === "number") {
      data.recommendedQty = Math.max(0, Math.round(recommendedQty));
      data.status = status || "adjusted";
    }
    const updated = await prisma.buyRecommendation.update({
      where: { id: existing.id, userId: req.user.id },
      data,
    });
    res.json({ recommendation: updated });
  } catch (err) {
    res.status(500).json({ error: (process.env.NODE_ENV === "production" ? "Internal server error" : err.message) });
  }
});

export default router;