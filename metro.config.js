// Learn more https://docs.expo.io/guides/customizing-metro
/**
 * @type {import('expo/metro-config').MetroConfig}
 */
const path = require('path')
const { getDefaultConfig } = require('expo/metro-config')
const { withTamagui } = require('@tamagui/metro-plugin')
const withWeb = require('./metro.web.config')

const config = getDefaultConfig(__dirname, {
  // [Web-only]: Enables CSS support in Metro.
  isCSSEnabled: true,
})

config.resolver.sourceExts.push('mjs')

config.resolver.extraNodeModules = {
  ...config.resolver.extraNodeModules,
  src: path.resolve(__dirname, 'src'),
  providers: path.resolve(__dirname, 'providers'),
}

const appConfig = withTamagui(config, {
  components: ['tamagui'],
  config: './tamagui.config.ts',
  outputCSS: './tamagui-web.css',
})

// Web only: Android and iOS resolve exactly as before.
module.exports = withWeb(appConfig)
