/**
 * Seeds the database with:
 * - Known people list
 * - The child's profile
 * - Default settings
 *
 * Safe to re-run: uses upsert semantics where possible.
 * Run AFTER db:push has created the schema.
 */
import { readFileSync, existsSync } from 'fs'
import { resolve } from 'path'

// Load .env.local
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

const { neon } = await import('@neondatabase/serverless')
const { drizzle } = await import('drizzle-orm/neon-http')

const sql = neon(process.env.DATABASE_URL)
const db = drizzle(sql)

// Dynamic import of schema
const schema = await import('../src/lib/db/schema.js').catch(async () => {
  // Try compiled version
  return import('../src/lib/db/schema.ts')
})

const { people, childProfile, settings } = schema

// Real names and details stay out of git. Copy seed-data.example.json to
// seed-data.local.json (which is gitignored) and fill it in.
const dataFile = resolve(process.cwd(), 'scripts/seed-data.local.json')
if (!existsSync(dataFile)) {
  console.error('ERROR: scripts/seed-data.local.json not found.')
  console.error('  Copy scripts/seed-data.example.json to that name and fill it in.')
  process.exit(1)
}
const { people: PEOPLE, profile } = JSON.parse(readFileSync(dataFile, 'utf8'))

const { eq } = await import('drizzle-orm')

// Seed people (skip if already exists by name)
console.log('Seeding people...')
for (const person of PEOPLE) {
  const existing = await db.select().from(people).where(eq(people.name, person.name)).limit(1)
  if (existing.length === 0) {
    await db.insert(people).values({
      name: person.name,
      relation: person.relation,
      alsoCalled: person.alsoCalled ?? undefined,
    })
    console.log(`  + ${person.name}`)
  } else {
    // Update relation in case it changed
    await db.update(people)
      .set({ relation: person.relation, alsoCalled: person.alsoCalled ?? undefined })
      .where(eq(people.name, person.name))
    console.log(`  ~ ${person.name} (updated)`)
  }
}

// Seed child profile (single row, upsert)
console.log('Seeding child profile...')
const profileRows = await db.select().from(childProfile).limit(1)
const profileData = { ...profile, updatedAt: new Date() }
if (profileRows.length === 0) {
  await db.insert(childProfile).values(profileData)
  console.log('  + Child profile created')
} else {
  await db.update(childProfile).set(profileData).where(eq(childProfile.id, profileRows[0].id))
  console.log('  ~ Child profile updated')
}

// Seed settings
console.log('Seeding settings...')
const settingsRows = await db.select().from(settings).limit(1)
if (settingsRows.length === 0) {
  await db.insert(settings).values({ defaultBusyness: 'lively' })
  console.log('  + Settings created')
} else {
  console.log('  ~ Settings already exist')
}

console.log('\n✓ Seed complete')
