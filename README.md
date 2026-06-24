# Fashion Nova — Evaluation Platform

A full-stack [Next.js](https://nextjs.org) (App Router) application combining an e-commerce storefront with a member evaluation/commission system, an admin control panel, and a built-in live support chat.

## Tech Stack

- **Framework:** Next.js 16 (App Router, Server Actions, Turbopack)
- **Database:** PostgreSQL via [Prisma 7](https://www.prisma.io/) (driver adapter `@prisma/adapter-pg`)
- **Auth:** cookie-based sessions
- **Media:** Cloudinary (product + chat image uploads)
- **UI:** Tailwind CSS, lucide-react, sonner
- **Deploy:** Vercel (serverless)

## Getting Started

Install dependencies and run the dev server:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

### Environment variables

Create a `.env` with at least:

```bash
DATABASE_URL="postgres://..."          # PostgreSQL (TCP) connection string
CLOUDINARY_CLOUD_NAME="..."
CLOUDINARY_API_KEY="..."
CLOUDINARY_API_SECRET="..."
# Optional: PG_CONNECTION_TIMEOUT_MS, NEXT_PUBLIC_APP_URL
```

## Key Features

- **Storefront:** categories, products, cart, banners.
- **Evaluations:** members start evaluations (min balance $50), products are allocated by
  balance tier, commission is credited on submit. Core rules live in `lib/commissionRates.ts`.
- **Wallet:** deposits, withdrawals, transaction ledger.
- **Admin panel:** members, products/orders, withdrawals, order queue, system config,
  password-reset requests, login/system history.
- **Live chat:** real-time-style member ↔ admin messaging with image sharing
  (JPG/PNG/WEBP/GIF via Cloudinary), secure server-side deletion, and read receipts.

## Database

Prisma schema is in `prisma/schema.prisma`. Migrations live in `prisma/migrations/`.

```bash
npx prisma generate          # regenerate client after schema changes
npx prisma migrate deploy    # apply migrations (also runs in vercel-build)
```

On Vercel, `vercel-build` runs the SQL patches (`db:patch-all`), `prisma migrate deploy`,
then `next build`.

## Performance Notes

- `loadBalanceTierConfig` is memoized in-process (Decimal-safe, short TTL) to avoid a
  `SystemConfig` query on every evaluation allocation; admin config writes invalidate it.
- Live-chat polling pauses while the browser tab is hidden and resyncs on focus to cut
  background database load without changing message/delete behavior.

## Deploy on Vercel

Push to `main`; Vercel builds and deploys automatically. See the
[Next.js deployment docs](https://nextjs.org/docs/app/building-your-application/deploying).
