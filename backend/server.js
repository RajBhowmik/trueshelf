import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import path from "path";
import { fileURLToPath } from "url";

import prisma from "./config/db.js";
import authRoutes from "./routes/auth.js";
import salesRoutes from "./routes/sales.js";
import demandRoutes from "./routes/demand.js";
import accuracyRoutes from "./routes/accuracy.js";
import buyRecRoutes from "./routes/buyRecommendations.js";
import overrideRoutes from "./routes/overrides.js";
import promoRoutes from "./routes/promos.js";

// ---- Boot checks ----
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw new Error("JWT_SECRET must be set and at least 32 characters.");
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.set("trust proxy", 1);
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: process.env.CORS_ORIGIN || "http://localhost:3000", credentials: true }));
app.use(express.json({ limit: "1mb" }));

// ---- Rate limiting ----
app.use("/api", rateLimit({ windowMs: 60_000, max: 200 }));
app.use("/api/auth", rateLimit({ windowMs: 60_000, max: 10 }));

// ---- Health ----
app.get("/api/health", async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: "ok", db: "ok" });
  } catch {
    res.status(503).json({ status: "down", db: "fail" });
  }
});

// ---- API routes ----
app.use("/api/auth", authRoutes);
app.use("/api/sales", salesRoutes);
app.use("/api/demand", demandRoutes);
app.use("/api/accuracy", accuracyRoutes);
app.use("/api/buy-recommendations", buyRecRoutes);
app.use("/api/overrides", overrideRoutes);
app.use("/api/promos", promoRoutes);

// ---- SPA static serving ----
const distPath = path.join(__dirname, "../frontend/dist");
app.use(express.static(distPath));
app.get("*", (req, res, next) => {
  if (req.path.startsWith("/api")) return next();
  res.sendFile(path.join(distPath, "index.html"));
});

// ---- Error sanitization ----
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({
    error: process.env.NODE_ENV === "production" ? "Internal server error" : err.message,
  });
});

const PORT = process.env.PORT || 4000;
const server = app.listen(PORT, "0.0.0.0", () => {
  console.log(`TrueShelf API listening on :${PORT}`);
});

// ---- Graceful shutdown ----
process.on("SIGTERM", () => server.close(() => prisma.$disconnect()));
process.on("SIGINT", () => server.close(() => prisma.$disconnect()));