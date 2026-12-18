import presetHaloDesignTokens from '@halo-dev/design-tokens/unocss'
import { defineConfig, presetWind4, transformerCompileClass } from 'unocss'

const pluginLayer = 'halo-plugins.meilisearch'
const haloDesignTokens = presetHaloDesignTokens({ preset: 'wind4' })

export default defineConfig({
  presets: [
    presetWind4({
      dark: {
        dark: '[data-theme="dark"]',
      },
      preflights: {
        reset: false,
        theme: false,
        property: false,
      },
      variablePrefix: 'meilisearch-',
    }),
    {
      ...haloDesignTokens,
      preflights: [],
    },
  ],
  transformers: [transformerCompileClass()],
  outputToCssLayers: {
    cssLayerName: (layer) => (layer === 'default' ? pluginLayer : `${pluginLayer}.${layer}`),
  },
})
