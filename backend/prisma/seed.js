import { PrismaClient } from "@prisma/client";
import { recomputeShared } from "../services/analytics.js";

const prisma = new PrismaClient();

// Deterministic pseudo-random generator so seed data is stable across runs.
function mulberry32(a) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const CATEGORIES = {
  "Power Tools": ["PT-Drill-18V", "PT-Saw-Circ", "PT-Sander-Orb", "PT-Impact-Driver"],
  "Fasteners": ["FS-Deck-Screw", "FS-Anchor-Set", "FS-Bolt-Galv"],
  "Paint": ["PN-Primer-1Gal", "PN-Satin-White", "PN-Exterior-Flat"],
  "Plumbing": ["PL-PVC-Cement", "PL-Compress-Fit", "PL-Flex-Hose"],
  "Outdoor": ["OD-Mulch-Bag", "OD-Hose-50ft", "OD-Sprinkler"],
};

const STORES = ["STR-101", "STR-204", "STR-318", "STR-422"];

function weeks(n) {
  const out = [];
  const start = new Date("2024-01-01");
  for (let i = 0; i < n; i++) {
    const d = new Date(start.getTime() + i * 7 * 86400000);
    out.push(d.toISOString().slice(0, 10));
  }
  return out;
}

async function main() {
  const existing = await prisma.retailWeeklySales.count();
  if (existing > 0) {
    console.log(`RetailWeeklySales already has ${existing} rows — skipping data seed.`);
  } else {
    const rand = mulberry32(20240601);
    const wk = weeks(40);
    const rows = [];

    for (const [category, products] of Object.entries(CATEGORIES)) {
      for (const productId of products) {
        const basePrice = 8 + rand() * 90;
        const baseDemand = 20 + Math.floor(rand() * 120);

        for (const storeId of STORES) {
          const storeMult = 0.7 + rand() * 0.7;
          let stock = baseDemand * 3;

          wk.forEach((week, wi) => {
            const seasonal = 1 + 0.3 * Math.sin((wi / 40) * Math.PI * 2);
            const onPromotion = rand() < 0.18 ? 1 : 0;
            const promoLift = onPromotion ? 1.4 + rand() * 0.5 : 1;
            const priceJitter = 1 + (rand() - 0.5) * 0.12;
            const unitPrice = +(basePrice * priceJitter * (onPromotion ? 0.85 : 1)).toFixed(2);

            const trueDemand = Math.max(
              0,
              Math.round(baseDemand * storeMult * seasonal * promoLift * (1 + (rand() - 0.5) * 0.25))
            );

            if (wi % 4 === 0) stock += Math.round(baseDemand * (2 + rand() * 1.5));

            const unitsSold = Math.min(trueDemand, stock);
            stock = Math.max(0, stock - unitsSold);
            const stockOnHand = stock;

            rows.push({ storeId, productId, category, week, unitPrice, onPromotion, unitsSold, stockOnHand });
          });
        }
      }
    }

    const chunk = 500;
    for (let i = 0; i < rows.length; i += chunk) {
      await prisma.retailWeeklySales.createMany({ data: rows.slice(i, i + chunk) });
    }
    console.log(`Seeded ${rows.length} RetailWeeklySales rows.`);
  }

  console.log("Computing shared analytics (demand correction, elasticity, accuracy)…");
  const result = await recomputeShared(prisma);
  console.log(`Analytics computed: ${result.signals} signals, ${result.metrics} metrics, ${result.tags} tags.`);
  console.log("Buy recommendations are generated per-planner on first dashboard load.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });