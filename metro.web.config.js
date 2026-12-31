const path = require('path')
const config = require('./metro.config')

/**
 * metro.config.js plus replacements for the web. They apply to the web only;
 * Android and iOS resolve exactly as before.
 */
const WEB_REPLACEMENTS = {
  // → phone-only libraries
  'react-native-track-player': path.resolve(__dirname, 'src/web/trackPlayer.ts'),
  'lottie-react-native': path.resolve(__dirname, 'src/web/noLottie.ts'),
  // → how the router asks for app/_layout.tsx
  './_layout.tsx': path.resolve(__dirname, 'src/web/WebRootLayout.tsx'),
}

// → zustand's browser files use import.meta, which Expo can't bundle; these are the same code without it
const ZUSTAND = /^zustand(\/.+)?$/

const { resolveRequest } = config.resolver

config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (platform === 'web') {
    if (Object.hasOwn(WEB_REPLACEMENTS, moduleName)) {
      return { type: 'sourceFile', filePath: WEB_REPLACEMENTS[moduleName] }
    }
    if (ZUSTAND.test(moduleName)) {
      return { type: 'sourceFile', filePath: require.resolve(moduleName) }
    }
  }
  return (resolveRequest ?? context.resolveRequest)(context, moduleName, platform)
}

module.exports = config
