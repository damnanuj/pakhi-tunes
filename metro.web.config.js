const path = require('path')

/** Files used in place of others on the web. Android and iOS never see them. */
const WEB_REPLACEMENTS = {
  // → phone-only libraries
  'react-native-track-player': path.resolve(__dirname, 'src/web/trackPlayer.ts'),
  'lottie-react-native': path.resolve(__dirname, 'src/web/noLottie.ts'),
  // → waits for every font before showing anything
  '@expo-google-fonts/m-plus-rounded-1c': path.resolve(__dirname, 'src/web/fonts.ts'),
  // → how the router asks for app/_layout.tsx
  './_layout.tsx': path.resolve(__dirname, 'src/web/WebRootLayout.tsx'),
}

// → zustand's browser files use import.meta, which Expo can't bundle; these are the same code without it
const ZUSTAND = /^zustand(\/.+)?$/

/** Adds the web replacements to the Metro config; used by metro.config.js. */
module.exports = function withWeb(config) {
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

  return config
}
