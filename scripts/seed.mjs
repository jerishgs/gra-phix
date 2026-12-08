/**
 * Loads demonstration content. Bundles the seed (and config) with esbuild so the
 * undici/tsx issue described in scripts/payload-cli.mjs does not apply.
 * Usage: npm run seed
 */
import { build } from 'esbuild'
import { nextCacheStub } from './esbuild-shared.mjs'
import { mkdirSync, writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import path from 'node:path'

const root = process.cwd()
mkdirSync(path.resolve(root, '.payload'), { recursive: true })
writeFileSync(path.resolve(root, '.payload/package.json'), '{ "type": "module" }\n')

await build({
  entryPoints: ['src/seed/index.ts'],
  outfile: '.payload/seed.mjs',
  bundle: true,
  platform: 'node',
  format: 'esm',
  packages: 'external',
  tsconfig: 'tsconfig.json',
  logLevel: 'warning',
  plugins: [nextCacheStub],
})

const args = ['--env-file-if-exists=.env', path.resolve(root, '.payload/seed.mjs')]
const result = spawnSync(process.execPath, args, { stdio: 'inherit', env: process.env })
process.exit(result.status ?? 1)
