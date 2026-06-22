const required = [
  'DATABASE_URL',
  'BLOB_READ_WRITE_TOKEN',
  'ANTHROPIC_API_KEY',
  'NEXTAUTH_SECRET',
  'EDITOR_PIN',
] as const

export function validateEnv() {
  const missing = required.filter((key) => !process.env[key])
  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(', ')}\n` +
        `Copy .env.local.example to .env.local and fill in all values.`
    )
  }
}
