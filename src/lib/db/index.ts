import { neon } from '@neondatabase/serverless'
import { drizzle } from 'drizzle-orm/neon-http'
import * as schema from './schema'

function getDb() {
  if (!process.env.DATABASE_URL) {
    throw new Error(
      'DATABASE_URL is not set. Add it to .env.local — get it from your Neon dashboard in the Vercel Marketplace.'
    )
  }
  const sql = neon(process.env.DATABASE_URL)
  return drizzle(sql, { schema })
}

export const db = getDb()
export * from './schema'
