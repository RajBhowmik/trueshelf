import { Router } from "express";
import prisma from "../config/db.js";
import { requireAuth } from "../middleware/auth.js";
import { demandForSku } from "../services/analytics.js";

const router = Router();

// Twin-line corrected demand for one SKU (computed live from sales).
router.get("/:sku", requireAuth, async (req, res) => {
  try {
    const { store } = req.query;
    const result = await demandForSku(prisma, req.params.sku, store || null);
    if (!result) return res.status(404).json({ error: "No sales history for that SKU." });
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: (process.env.NODE_ENV === "production" ? "Internal server error" : err.message) });
  }
});

export default router;