import { Router } from "express";
import prisma from "../config/db.js";
import { requireAuth } from "../middleware/auth.js";
import { recomputeShared } from "../services/analytics.js";
import { queueDriftEmail } from "../services/mailer.js";

const router = Router();

// Drift watchlist + KPIs (shared analytics over the shared sales table).
router.get("/", requireAuth, async (req, res) => {
  try {
    const { status } = req.query;
    const where = {};
    if (status && status !== "all") where.status = status;

    const metrics = await prisma.accuracyMetric.findMany({
      where,
      orderBy: [{ driftDelta: "desc" }],
    });

    const all = await prisma.accuracyMetric.findMany();
    const onWatch = all.filter((m) => m.status !== "stable").length;
    const recoveredUnits = all.reduce((a, m) => a + m.recoveredUnits, 0);
    const avgAccuracy = all.length
      ? +(100 - all.reduce((a, m) => a + m.mape, 0) / all.length).toFixed(1)
      : 0;

    res.json({
      metrics,
      kpis: { onWatch, recoveredUnits, avgAccuracy: Math.max(0, avgAccuracy), totalSkus: all.length },
    });
  } catch (err) {
    res.status(500).json({ error: (process.env.NODE_ENV === "production" ? "Internal server error" : err.message) });
  }
});

// Recompute the shared analytics pipeline.
router.post("/recompute", requireAuth, async (req, res) => {
  try {
    const result = await recomputeShared(prisma);
    const critical = await prisma.accuracyMetric.findMany({ where: { status: "critical" } });
    if (critical.length) {
      await queueDriftEmail(prisma, req.user.email, critical.length);
    }
    res.json({ ok: true, ...result, alertsQueued: critical.length });
  } catch (err) {
    res.status(500).json({ error: (process.env.NODE_ENV === "production" ? "Internal server error" : err.message) });
  }
});

export default router;