import { rsbuildConfig } from '@halo-dev/ui-plugin-bundler-kit/rsbuild'
import type { ConfigParams, RsbuildConfig } from '@rsbuild/core'
import { pluginSass } from '@rsbuild/plugin-sass'
import { UnoCSSRspackPlugin } from '@unocss/webpack/rspack'
import Icons from 'unplugin-icons/rspack'

const config: (env: ConfigParams) => RsbuildConfig = rsbuildConfig({
  rsbuild: {
    resolve: {
      alias: {
        '@': './src',
      },
    },
    plugins: [pluginSass()],
    tools: {
      rspack: {
        cache: false,
        plugins: [Icons({ compiler: 'vue3' }), UnoCSSRspackPlugin()],
      },
    },
  },
})

export default config
