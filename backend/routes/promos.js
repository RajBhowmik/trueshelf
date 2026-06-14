import { Router } from "express";
import prisma from "../config/db.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

// Elasticity tags + promo lift per SKU.
router.get("/", requireAuth, async (req, res) => {
  try {
    const { category, tag } = req.query;
    const where = {};
    if (category && category !== "all") where.category = category;
    if (tag && tag !== "all") where.tag = tag;
    const tags = await prisma.elasticityTag.findMany({
      where,
      orderBy: [{ promoLift: "desc" }],
    });
    const categories = [...new Set((await prisma.elasticityTag.findMany({ select: { category: true } })).map((t) => t.category))].sort();
    res.json({ tags, categories });
  } catch (err) {
    res.status(500).json({ error: (process.env.NODE_ENV === "production" ? "Internal server error" : err.message) });
  }
});

export default router;