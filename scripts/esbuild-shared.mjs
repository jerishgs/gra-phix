/**
 * Shared esbuild settings for the CLI and seed bundles.
 * `next/cache` is replaced with a no-op: cache revalidation only applies inside a running
 * Next.js server, and the CLI / seed never serve pages.
 */
export const nextCacheStub = {
  name: 'next-cache-stub',
  setup(build) {
    build.onResolve({ filter: /^next\/cache$/ }, () => ({ path: 'next-cache-stub', namespace: 'stub' }))
    build.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({
      contents: 'export function revalidatePath() {}\nexport function revalidateTag() {}\n',
      loader: 'js',
    }))
  },
}
