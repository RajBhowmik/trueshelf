import { Router } from "express";
import prisma from "../config/db.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

// Shared read-only weekly sales (NOT user-scoped — these are the user's uploaded rows).
router.get("/", requireAuth, async (req, res) => {
  try {
    const { sku, store, category, limit } = req.query;
    const where = {};
    if (sku) where.productId = sku;
    if (store) where.storeId = store;
    if (category) where.category = category;
    const rows = await prisma.retailWeeklySales.findMany({
      where,
      orderBy: [{ week: "asc" }],
      take: Math.min(parseInt(limit, 10) || 500, 2000),
    });
    res.json({ rows });
  } catch (err) {
    res.status(500).json({ error: (process.env.NODE_ENV === "production" ? "Internal server error" : err.message) });
  }
});

// Distinct SKUs with the stores they appear in + category.
router.get("/skus", requireAuth, async (req, res) => {
  try {
    const rows = await prisma.retailWeeklySales.findMany({
      select: { productId: true, storeId: true, category: true },
    });
    const map = new Map();
    for (const r of rows) {
      if (!map.has(r.productId)) {
        map.set(r.productId, { productId: r.productId, category: r.category, stores: new Set() });
      }
      map.get(r.productId).stores.add(r.storeId);
    }
    const skus = [...map.values()]
      .map((s) => ({ productId: s.productId, category: s.category, stores: [...s.stores].sort() }))
      .sort((a, b) => a.productId.localeCompare(b.productId));
    res.json({ skus });
  } catch (err) {
    res.status(500).json({ error: (process.env.NODE_ENV === "production" ? "Internal server error" : err.message) });
  }
});

export default router;