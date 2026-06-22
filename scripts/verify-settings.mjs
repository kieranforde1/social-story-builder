/**
 * Verifies seed data is actually persisted in the DB.
 * Runs the seed script, then queries the DB directly to confirm.
 */
import { readFileSync } from 'fs'
import { resolve } from 'path'
import { execSync } from 'child_process'

try {
  const envLocal = readFileSync(resolve(process.cwd(), '.env.local'), 'utf8')
  for (const line of envLocal.split('\n')) {
    const [key, ...rest] = line.split('=')
    if (key && rest.length && !process.env[key]) {
      process.env[key] = rest.join('=').trim()
    }
  }
} catch { /* rely on env vars */ }

if (!process.env.DATABASE_URL) {
  console.error('ERROR: DATABASE_URL not set.')
  process.exit(1)
}

// Run seed
console.log('Running seed...')
execSync('node scripts/seed.mjs', { stdio: 'inherit' })

const seedData = JSON.parse(readFileSync(resolve(process.cwd(), 'scripts/seed-data.local.json'), 'utf8'))

// Verify directly
const { neon } = await import('@neondatabase/serverless')
const sql = neon(process.env.DATABASE_URL)

const peopleRows = await sql`SELECT count(*) as count FROM people`
const profileRows = await sql`SELECT count(*) as count FROM child_profile`
const settingsRows = await sql`SELECT count(*) as count FROM settings`

const peopleCount = Number(peopleRows[0].count)
const profileCount = Number(profileRows[0].count)
const settingsCount = Number(settingsRows[0].count)

if (peopleCount < seedData.people.length) {
  console.error(`ERROR: Expected at least ${seedData.people.length} people, got ${peopleCount}`)
  process.exit(1)
}
console.log(`✓ ${peopleCount} people in DB`)

if (profileCount !== 1) {
  console.error(`ERROR: Expected 1 child profile row, got ${profileCount}`)
  process.exit(1)
}
console.log('✓ child profile in DB')

if (settingsCount !== 1) {
  console.error(`ERROR: Expected 1 settings row, got ${settingsCount}`)
  process.exit(1)
}
console.log('✓ Settings in DB')

// Spot-check the first person
const [expected] = seedData.people
if (expected) {
  const rows = await sql`SELECT relation FROM people WHERE name = ${expected.name} LIMIT 1`
  if (rows[0]?.relation !== expected.relation) {
    console.error('ERROR: The first person in the seed data is missing or has the wrong relation.')
    process.exit(1)
  }
  console.log('✓ Spot-check: first person found with correct relation')
}

console.log('\n✓ verify:settings passed')
