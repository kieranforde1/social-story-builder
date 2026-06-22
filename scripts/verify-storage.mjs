/**
 * Verifies Neon Postgres + Vercel Blob are correctly wired.
 * Writes a test record, reads it back, deletes it.
 * Uploads a tiny test file to Blob, reads it back, deletes it.
 *
 * Requires DATABASE_URL and BLOB_READ_WRITE_TOKEN to be set.
 */
import { readFileSync } from 'fs'
import { resolve } from 'path'

// Load .env.local manually
try {
  const envLocal = readFileSync(resolve(process.cwd(), '.env.local'), 'utf8')
  for (const line of envLocal.split('\n')) {
    const [key, ...rest] = line.split('=')
    if (key && rest.length && !process.env[key]) {
      process.env[key] = rest.join('=').trim()
    }
  }
} catch {
  // .env.local not found — rely on actual env vars
}

const dbUrl = process.env.DATABASE_URL
const blobToken = process.env.BLOB_READ_WRITE_TOKEN

if (!dbUrl) {
  console.error('ERROR: DATABASE_URL is not set.')
  console.error('  1. Create a Neon Postgres instance in the Vercel Marketplace.')
  console.error('  2. Add DATABASE_URL to .env.local')
  process.exit(1)
}

if (!blobToken) {
  console.error('ERROR: BLOB_READ_WRITE_TOKEN is not set.')
  console.error('  1. Create a Vercel Blob store in your Vercel project settings.')
  console.error('  2. Add BLOB_READ_WRITE_TOKEN to .env.local')
  process.exit(1)
}

// --- Test Postgres ---
const { neon } = await import('@neondatabase/serverless')
const sql = neon(dbUrl)

console.log('Testing Postgres connection...')
const result = await sql`SELECT 1 + 1 AS sum`
if (result[0].sum !== 2) {
  console.error('ERROR: Postgres query returned unexpected result:', result)
  process.exit(1)
}
console.log('✓ Postgres connection OK')

// Test write/read/delete with a temp table
await sql`CREATE TABLE IF NOT EXISTS _verify_test (id SERIAL PRIMARY KEY, val TEXT NOT NULL)`
await sql`INSERT INTO _verify_test (val) VALUES ('verify-ok')`
const readBack = await sql`SELECT val FROM _verify_test WHERE val = 'verify-ok' LIMIT 1`
if (readBack[0]?.val !== 'verify-ok') {
  console.error('ERROR: Postgres write/read mismatch:', readBack)
  await sql`DROP TABLE IF EXISTS _verify_test`
  process.exit(1)
}
await sql`DROP TABLE IF EXISTS _verify_test`
console.log('✓ Postgres write/read/delete OK')

// --- Test Vercel Blob ---
const { put, del } = await import('@vercel/blob')

console.log('Testing Vercel Blob...')
const testContent = 'verify-blob-ok'
const blob = await put('verify-test/test.txt', testContent, {
  access: 'public',
  token: blobToken,
})

const fetched = await fetch(blob.url)
const text = await fetched.text()
if (text !== testContent) {
  console.error('ERROR: Blob read mismatch. Expected:', testContent, 'Got:', text)
  await del(blob.url, { token: blobToken })
  process.exit(1)
}

await del(blob.url, { token: blobToken })
console.log('✓ Vercel Blob write/read/delete OK')

console.log('\n✓ verify:storage passed')
