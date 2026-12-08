import { revalidatePath } from 'next/cache'

/**
 * Invalidates cached Next.js output for the given paths after content changes.
 * Calls outside a Next.js request (for example the seed script) are ignored safely.
 */
export function revalidatePaths(paths: string[]): void {
  for (const path of paths) {
    try {
      revalidatePath(path)
    } catch {
      // Not inside a Next.js request context (seed scripts, CLI). Nothing to invalidate.
    }
  }
}
