const path = require('path')

/** Files used in place of others on the web. Android and iOS never see them. */
const WEB_REPLACEMENTS = {
  // → phone-only libraries
  'react-native-track-player': path.resolve(__dirname, 'src/web/trackPlayer.ts'),
  'lottie-react-native': path.resolve(__dirname, 'src/web/noLottie.ts'),
  // → waits for every font before showing anything
  '@expo-google-fonts/m-plus-rounded-1c': path.resolve(__dirname, 'src/web/fonts.ts'),
}

// → the root layout is swapped by its file: the router asks for it in different ways
const APP_LAYOUT = path.resolve(__dirname, 'app/_layout.tsx')
const WEB_LAYOUT = path.resolve(__dirname, 'src/web/WebRootLayout.tsx')

// → zustand's browser files use import.meta, which Expo can't bundle; these are the same code without it
const ZUSTAND = /^zustand(\/.+)?$/

/** Adds the web replacements to the Metro config; used by metro.config.js. */
module.exports = function withWeb(config) {
  const { resolveRequest } = config.resolver
  // → the web fonts in src/web/fonts
  config.resolver.assetExts.push('woff2')

  config.resolver.resolveRequest = (context, moduleName, platform) => {
    if (platform === 'web') {
      if (Object.hasOwn(WEB_REPLACEMENTS, moduleName)) {
        return { type: 'sourceFile', filePath: WEB_REPLACEMENTS[moduleName] }
      }
      if (ZUSTAND.test(moduleName)) {
        return { type: 'sourceFile', filePath: require.resolve(moduleName) }
      }
    }
    const found = (resolveRequest ?? context.resolveRequest)(context, moduleName, platform)
    const isAppLayout = platform === 'web' && found.filePath === APP_LAYOUT
    // → the web layout itself draws the app's one
    return isAppLayout && context.originModulePath !== WEB_LAYOUT
      ? { type: 'sourceFile', filePath: WEB_LAYOUT }
      : found
  }

  return config
}
