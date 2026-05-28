import type { UserConfig } from '@tarojs/cli'
import path from 'path'

const config: UserConfig = {
  projectName: 'qiyun-tree',
  date: '2025-5-23',
  designWidth: 750,
  deviceRatio: {
    640: 2.34 / 2,
    750: 1,
    375: 2,
    828: 1.81 / 2
  },
  sourceRoot: 'src',
  outputRoot: 'dist',
  alias: {
    '@': path.resolve(__dirname, '..', 'src')
  },
  plugins: ['@tarojs/plugin-framework-vue3'],
  defineConstants: {},
  copy: {
    patterns: [
      { from: 'src/assets', to: 'dist/assets' }
    ],
    options: {}
  },
  framework: 'vue3',
  vueLoaderOption: {
    compilerOptions: {
      hoistStatic: false,
      comments: false
    }
  },
  compiler: {
    type: 'webpack5',
    prebundle: {
      enable: false
    }
  },
  mini: {
    webpackChain(chain) {
      // 强制覆盖 vue-loader 的 compilerOptions，禁用 hoistStatic
      // 否则 Vue 编译器会生成 createStaticVNode，触发 Taro 的 nodeName undefined 错误
      const vueRule = chain.module.rules.get('vue')
      if (vueRule) {
        const vueLoader = vueRule.uses.get('vueLoader')
        if (vueLoader) {
          const opts = vueLoader.get('options') || {}
          opts.compilerOptions = {
            ...(opts.compilerOptions || {}),
            hoistStatic: false,
            cacheHandlers: false
          }
          vueLoader.set('options', opts)
          console.log('[config] vue-loader compilerOptions overrode:', JSON.stringify(opts.compilerOptions))
        }
      }
    },
    postcss: {
      pxtransform: {
        enable: true,
        config: {}
      },
      cssModules: {
        enable: false,
        config: {
          namingPattern: 'module',
          generateScopedName: '[name]__[local]___[hash:base64:5]'
        }
      }
    }
  },
  h5: {
    publicPath: '/',
    staticDirectory: 'static',
    postcss: {
      autoprefixer: {
        enable: true,
        config: {}
      },
      cssModules: {
        enable: false,
        config: {
          namingPattern: 'module',
          generateScopedName: '[name]__[local]___[hash:base64:5]'
        }
      }
    }
  }
}

export default config
