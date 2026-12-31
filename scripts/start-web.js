// Starts Expo with the web replacements: node scripts/start-web.js [expo options]
const { spawn } = require('child_process')
const path = require('path')

const root = path.resolve(__dirname, '..')
const cli = require.resolve('expo/bin/cli', { paths: [root] })

spawn(process.execPath, [cli, 'start', ...process.argv.slice(2)], {
  cwd: root,
  stdio: 'inherit',
  env: { ...process.env, EXPO_OVERRIDE_METRO_CONFIG: path.join(root, 'metro.web.config.js') },
}).on('exit', (code) => process.exit(code ?? 1))
