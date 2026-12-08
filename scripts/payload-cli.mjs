/**
 * Runs Payload's CLI against bundled copies of the config and migrations.
 *
 * Why: the CLI loads TypeScript through tsx, and tsx's CommonJS transform breaks the
 * `undici` package that Payload depends on ("Illegal constructor" on Node 22.23).
 * Bundling the config and migrations with esbuild avoids that transform while keeping
 * the official Payload commands and output unchanged.
 *
 * Source migrations stay in src/migrations (committed). `migrate` / `migrate:status`
 * run against compiled copies in .payload/migrations. `migrate:create` writes to src.
 *
 * Usage: node scripts/payload-cli.mjs <payload command> [args]
 */
import { build } from 'esbuild'
import { nextCacheStub } from './esbuild-shared.mjs'
import { spawnSync } from 'node:child_process'
import { mkdirSync, readdirSync, writeFileSync, rmSync } from 'node:fs'
import path from 'node:path'

const root = process.cwd()
const args = process.argv.slice(2)
const command = args[0] ?? ''
const needsCompiledMigrations = ['migrate', 'migrate:status', 'migrate:down', 'migrate:fresh', 'migrate:refresh'].includes(command)

await build({
  entryPoints: ['src/payload.config.ts'],
  bundle: true,
  platform: 'node',
  format: 'esm',
  packages: 'external',
  tsconfig: 'tsconfig.json',
  outfile: '.payload/payload.config.mjs',
  logLevel: 'warning',
  plugins: [nextCacheStub],
})

const env = { ...process.env, PAYLOAD_CONFIG_PATH: path.resolve(root, '.payload/payload.config.mjs') }

if (needsCompiledMigrations) {
  const outDir = path.resolve(root, '.payload/migrations')
  rmSync(outDir, { recursive: true, force: true })
  mkdirSync(outDir, { recursive: true })
  // Marks the folder as ESM so Node can import the compiled files.
  writeFileSync(path.resolve(root, '.payload/package.json'), '{ "type": "module" }\n')
  const sources = readdirSync(path.resolve(root, 'src/migrations'))
    .filter((f) => f.endsWith('.ts') && f !== 'index.ts')
    .map((f) => path.resolve(root, 'src/migrations', f))
  if (sources.length) {
    await build({
      entryPoints: sources,
      outdir: outDir,
      bundle: true,
      platform: 'node',
      format: 'esm',
      packages: 'external',
      tsconfig: 'tsconfig.json',
      logLevel: 'warning',
      plugins: [nextCacheStub],
    })
  }
  env.PAYLOAD_MIGRATION_DIR = outDir
}

const result = spawnSync(process.execPath, [path.resolve(root, 'node_modules/payload/bin.js'), ...args], {
  stdio: 'inherit',
  env,
})
process.exit(result.status ?? 1)
