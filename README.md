# Social Story Builder

A tool for building social stories: short, illustrated stories that explain what will happen at an event.

It's at an early stage. The database, storage wiring and seed script are in place. The story editor isn't built yet.

## Built with

Next.js, Tailwind CSS, Drizzle with Neon Postgres, and Vercel Blob. Tests use Vitest and Playwright.

## Setup

1. Run `npm install`.
2. Copy `.env.local.example` to `.env.local`. Fill in `DATABASE_URL` and `BLOB_READ_WRITE_TOKEN`.
3. Copy `scripts/seed-data.example.json` to `scripts/seed-data.local.json` and fill it in. Git ignores that file, so the details stay on your computer.
4. Run `npm run db:push` to create the tables.
5. Run `npm run verify:settings` to load and check the seed data.
6. Run `npm run dev` and open <http://localhost:3000>.
