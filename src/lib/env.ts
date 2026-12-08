/** Returns true only when DATABASE_URL is set to a real connection string (not an unedited template). */
export function isDatabaseConfigured(): boolean {
  const url = process.env.DATABASE_URL?.trim()
  if (!url) return false
  if (url.includes('YOUR_PROJECT_REF') || url.includes('aws-0-REGION') || url.includes('[YOUR-PASSWORD]')) {
    return false
  }
  return true
}
