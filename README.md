# TrueShelf

Stockout-corrected demand for 50–200-store specialty hardgoods chains. TrueShelf reconstructs the
demand your POS never recorded during stockouts, converts the corrected signal into weekly
buy-quantity recommendations, tags promo lift and price elasticity, captures planner overrides, and
flags SKUs whose forecast accuracy is drifting.

## Stack

- Backend — Node.js / Express, PostgreSQL via Prisma. All demand correction, the buy-quantity
  engine, elasticity tagging, and accuracy/drift metrics are computed in-stack (no external ML service).
- Frontend — React + Vite, served from the same container in production.

## One-command setup

1. Copy the env template:  cp .env.example .env
2. Generate a real signing secret and paste it into .env as JWT_SECRET:  openssl rand -base64 48
3. Build and run:  docker compose up --build

The app comes up on http://localhost:4000

On first boot the container:

1. applies Prisma migrations,
2. seeds the shared weekly-sales table and computes the derived analytics
   (corrected demand, recommendations, elasticity, accuracy),
3. starts the API and serves the built frontend.

Create a planner account from the landing page (Book a pilot) and sign in.

## Core features

- Stockout-corrected twin-line demand — /demand/:sku
- Forecast accuracy and drift watchlist — /dashboard
- Weekly buy queue with inline override — /buy-recommendations
- Override and outcome capture — /overrides
- Promo lift and elasticity — /promos

## Environment

- DATABASE_URL (required) — set automatically by docker-compose.
- JWT_SECRET (required) — at least 32 chars. Generate with openssl rand -base64 48. The app refuses
  to boot without it.
- SMTP_HOST / SMTP_* (optional) — drift-alert email. When unset, alerts are recorded in the in-app
  email outbox instead of being sent.

## Notes

- The shared RetailWeeklySales table is read-only app data — every authenticated user sees all rows.
- Hero chart figures on the landing page are an illustrative, looping animation. All in-app numbers
  are computed from the seeded sales data.