import { readFile, stat, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { existsSync } from 'node:fs'

const project = createRequire(resolve('package.json'))
function library() {
  const local = new URL('../../../lib/', import.meta.url)
  if (existsSync(new URL('preview.js', local))) return local
  try {
    const entry = project.resolve('qb-scada/preview')
    if (!existsSync(entry)) throw Error()
    return new URL('./', pathToFileURL(entry))
  } catch {
    throw Error(
      '未找到 qb-scada/preview，请在仓库运行 pnpm build:lib 或在当前项目安装支持三文件的 qb-scada'
    )
  }
}
const origin = 'https://qb-scada.invalid/'

// 服务可复用 Browser。每次使用独立上下文，只放行本包构建的 ES 模块，不启动 HTTP 服务。
export async function renderInBrowser(browser, files) {
  const lib = library()
  const context = await browser.newContext({ serviceWorkers: 'block' })
  try {
    await context.route('**/*', async (route) => {
      const url = route.request().url()
      if (url === origin)
        return route.fulfill({ contentType: 'text/html', body: '<!doctype html>' })
      const name = url.slice(origin.length)
      if (!url.startsWith(origin) || !/^[\w-]+\.js$/.test(name)) return route.abort()
      try {
        const body = await readFile(new URL(name, lib))
        return route.fulfill({ contentType: 'text/javascript', body })
      } catch {
        return route.abort()
      }
    })
    const page = await context.newPage()
    await page.goto(origin)
    return await page.evaluate(async (input) => {
      const { renderComponent } = await import('/preview.js')
      const { preview, report } = await renderComponent(input)
      return { preview, report }
    }, files)
  } finally {
    await context.close()
  }
}

async function source(path) {
  if ((await stat(path)).size > 320 * 1024) throw Error('输入文件过大')
  return (await readFile(path, 'utf8')).replace(/^\uFEFF/, '')
}

async function main([input, output]) {
  if (!input || !output || !/\.png$/i.test(output))
    throw Error('用法：node render.mjs <组件 JSON 或源码目录> <复核.png>')
  const files = (await stat(input)).isDirectory()
    ? Object.fromEntries(
        await Promise.all(
          ['index', 'draw', 'fields'].map(async (key) => [
            key,
            await source(resolve(input, key + '.js'))
          ])
        )
      )
    : JSON.parse(await source(input))
  const { chromium } = project('playwright')
  const browser = await chromium.launch({ executablePath: process.env.SCADA_CHROMIUM_PATH })
  try {
    const { preview, report } = await renderInBrowser(browser, files)
    await writeFile(output, Buffer.from(preview.split(',')[1], 'base64'))
    console.log(JSON.stringify({ preview: resolve(output), report }))
  } finally {
    await browser.close()
  }
}

if (import.meta.main) {
  main(process.argv.slice(2)).catch((error) => {
    console.error(error.message)
    process.exitCode = 1
  })
}
