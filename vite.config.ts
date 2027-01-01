import { defineConfig, build, type Plugin } from 'vite'
import vue from '@vitejs/plugin-vue'
import { readFileSync } from 'node:fs'

// Meta2d 在自己的 Worker 中导入图元。内嵌无外部依赖的 ES 模块，避免要求宿主复制静态文件。
function symbols(): Plugin {
  return {
    name: 'qb-scada-symbols',
    resolveId(id) {
      if (id === 'virtual:qb-symbols') return '\0' + id
    },
    async load(id) {
      if (id !== '\0virtual:qb-symbols') return
      const result = await build({
        configFile: false,
        publicDir: false,
        logLevel: 'error',
        build: {
          write: false,
          lib: { entry: 'src/devices/symbols.js', formats: ['es'] },
          rolldownOptions: { output: { codeSplitting: false } }
        }
      })
      const output = Array.isArray(result) ? result[0] : result
      if (!('output' in output)) throw Error('图元打包失败')
      const chunk = output.output.find((item) => item.type === 'chunk')
      if (!chunk) throw Error('图元入口不存在')
      for (const file of Object.keys(chunk.modules))
        if (!file.startsWith('\0')) this.addWatchFile(file)
      return 'export default ' + JSON.stringify(chunk.code)
    }
  }
}

export default defineConfig(({ mode }) => {
  const sdk = mode === 'sdk',
    lib = mode === 'lib'
  return {
    optimizeDeps: { exclude: ['@meta2d/core'], include: ['@meta2d/core > @lvcabral/upng'] },
    base: './',
    publicDir: false,
    plugins: [
      vue(),
      symbols(),
      lib && inlineEngineWorkers(),
      {
        name: 'qb-distribution',
        generateBundle() {
          for (const fileName of ['LICENSE', 'THIRD-PARTY-NOTICES.txt']) {
            this.emitFile({ type: 'asset', fileName, source: readFileSync(fileName) })
          }
          if (sdk)
            this.emitFile({
              type: 'asset',
              fileName: 'index.html',
              source: readFileSync('examples/html/index.html')
            })
        }
      }
    ],
    build: sdk
      ? {
          outDir: 'sdk',
          lib: { entry: 'src/runtime/sdk.ts', formats: ['es'], fileName: () => 'scada.js' },
          rolldownOptions: { output: { codeSplitting: false } }
        }
      : lib
        ? {
            outDir: 'lib',
            lib: {
              entry: {
                index: 'src/index.ts',
                renderer: 'src/renderer.ts',
                runtime: 'src/runtime/sdk.ts',
                studio: 'src/studio.ts',
                preview: 'src/preview.ts',
                ai: 'src/ai.ts'
              },
              formats: ['es'],
              fileName: (_format, name) => name + '.js',
              cssFileName: 'style'
            },
            rolldownOptions: { external: ['vue'] }
          }
        : { outDir: 'dist' }
  }
})

// 消费方预打包依赖后相对 Worker 路径会失效，发布组件库时一并内联。
function inlineEngineWorkers(): Plugin {
  return {
    name: 'qb-inline-meta2d-workers',
    enforce: 'pre',
    transform(code, id) {
      if (!id.endsWith('/@meta2d/core/src/meta2d.js')) return
      const imports: string[] = []
      const output = code.replace(
        /new Worker\(new URL\('(.\/workers\/(\w+)\/index\.js)', import\.meta\.url\), \{[^}]*\}\)/g,
        (_, file, name) => {
          imports.push('import ' + name + "Worker from '" + file + "?worker&inline'")
          return 'new ' + name + 'Worker()'
        }
      )
      if (imports.length !== 4) throw Error('请检查 Meta2d Worker 入口')
      return imports.join('\n') + '\n' + output
    }
  }
}
