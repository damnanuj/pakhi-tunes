/** Builds the web version into dist/web: node scripts/build-web.js (Vercel runs it too). */
const { spawnSync } = require('child_process')
const fs = require('fs')
const os = require('os')
const path = require('path')
const { build } = require('../eas.json')

const ROOT = path.join(__dirname, '..')
const OUTPUT = path.join(ROOT, 'dist/web')

const { status } = spawnSync(
  process.execPath,
  [
    // → the web bundle needs more memory than Node allows by default
    '--max-old-space-size=4096',
    require.resolve('expo/bin/cli'),
    ...['export', '-p', 'web', '--output-dir', OUTPUT],
    // → with one worker (small build machines), Tamagui's compiler shares the process with Expo and breaks it
    ...['--max-workers', String(Math.max(2, os.availableParallelism() - 1))],
  ],
  // → same servers and keys as the production app
  { cwd: ROOT, stdio: 'inherit', env: { ...build.production.env, ...process.env } }
)
if (status !== 0) process.exit(status ?? 1)

// → hosts leave out folders called node_modules, and fonts and icons are in one
const OLD_NAME = 'assets/node_modules'
const NEW_NAME = 'assets/packages'
fs.renameSync(path.join(OUTPUT, OLD_NAME), path.join(OUTPUT, NEW_NAME))
for (const file of fs.readdirSync(OUTPUT, { recursive: true })) {
  if (!/\.(js|css|html)$/.test(file)) continue
  const full = path.join(OUTPUT, file)
  let text = fs.readFileSync(full, 'utf8').replaceAll(OLD_NAME, NEW_NAME)
  if (file.endsWith('.html')) {
    // → name in the browser tab, and no white flash before the app shows
    text = text
      .replace(/<title[^>]*><\/title>/, '<title>Pakhi Tunes</title><meta name="theme-color" content="#000000"/>')
      .replace('background-color: #fff;', 'background-color: #000;')
  }
  fs.writeFileSync(full, text)
}
