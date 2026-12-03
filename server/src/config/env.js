// Fail fast when required configuration is missing or unsafe.
export function validateEnv() {
  const problems = []

  if (!process.env.MONGO_URI) problems.push('MONGO_URI is missing')
  if (!process.env.JWT_SECRET) problems.push('JWT_SECRET is missing')
  else if (process.env.JWT_SECRET.length < 32) problems.push('JWT_SECRET must be at least 32 characters')

  if (problems.length) {
    throw new Error(`Invalid environment configuration:\n - ${problems.join('\n - ')}`)
  }
}

export function allowedOrigins() {
  return (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map((o) => o.trim().replace(/\/$/, ''))
    .filter(Boolean)
}
