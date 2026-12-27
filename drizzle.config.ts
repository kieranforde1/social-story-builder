import { defineConfig } from 'drizzle-kit'

// drizzle-kit does not read .env.local by itself
try {
  process.loadEnvFile('.env.local')
} catch { /* rely on env vars */ }

export default defineConfig({
  schema: './src/lib/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
})
