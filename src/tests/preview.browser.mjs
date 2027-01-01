// pnpm build:lib 后运行，另需 playwright 和 Chromium。
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { chromium } from 'playwright'
import test from 'node:test'
import { createServer } from 'vite'
import { unzipSync, strFromU8 } from 'fflate'
import { profiles } from '../studio/componentSpec.js'
import { renderInBrowser } from '../../skills/scada-component/scripts/render.mjs'

const prompt = await readFile('skills/scada-component/scripts.md', 'utf8')
const files = JSON.parse(prompt.trim().split('\n').at(-1))

test('浏览器生成、截图复核、源码导出和个人库往返', async (t) => {
  const browser = await chromium.launch({ executablePath: process.env.SCADA_CHROMIUM_PATH })
  t.after(() => browser.close())
  const offline = await renderInBrowser(browser, files)
  assert.match(offline.preview, /^data:image\/png;base64,/)
  assert.match(offline.report, /模拟联动/)
  await assert.rejects(
    renderInBrowser(browser, { ...files, fields: 'export default {}' }),
    /fields.js/
  )
  await assert.rejects(
    renderInBrowser(browser, { ...files, draw: 'fetch("http://example.invalid")' }),
    /draw.js/
  )
  const server = await createServer({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'error' })
  await server.listen()
  t.after(() => server.close())
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 } })
  page.setDefaultTimeout(15000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  const messages = []
  const answers = [
    '{}',
    JSON.stringify(files),
    '{"passed":false,"feedback":"加深外壳"}',
    JSON.stringify(files),
    '{"passed":true,"feedback":"通过"}'
  ]
  await page.route('**/chat/completions', (route) => {
    const { messages: request } = route.request().postDataJSON()
    messages.push(request)
    return route.fulfill({ json: { choices: [{ message: { content: answers.shift() } }] } })
  })
  const root = server.resolvedUrls.local[0]
  await page.goto(root)
  const button = (name) => page.getByRole('button', { name, exact: true })
  await button('AI 设置').click()
  await page.getByPlaceholder('https://example.com/v1').fill(root + 'v1')
  await page.getByPlaceholder('输入模型 ID').fill('mock')
  await page.getByLabel('支持图片').check()
  await button('保存配置').click()
  await button('新建图纸').click()
  await button('我的组件').click()
  await button('AI 生成 / 导入组件').click()
  await page.getByLabel('设备描述').fill('卧式增压泵')
  await button('AI 生成').click()
  await page.getByText(/视觉验收通过/).waitFor()
  if (process.env.SCADA_TEST_SCREENSHOT)
    await page
      .locator('dialog.component-dialog')
      .screenshot({ path: process.env.SCADA_TEST_SCREENSHOT })
  assert.equal(messages.length, 5)
  assert.match(messages[1][1].content, /三个源码字符串/)
  const [text, image] = messages[2][1].content
  assert.match(text.text, /模拟联动/)
  assert.equal(image.image_url.url, offline.preview)
  assert.match(messages[3][1].content, /加深外壳/)
  const download = async (name) => {
    const [item] = await Promise.all([page.waitForEvent('download'), button(name).click()])
    return readFile(await item.path())
  }
  const json = await download('导出组件 JSON')
  assert.deepEqual(JSON.parse(json), files)
  const zip = unzipSync(await download('源码 ZIP'))
  for (const [key, source] of Object.entries(files))
    assert.equal(strFromU8(zip[key + '.js']), source)
  await page
    .locator('dialog.component-dialog input[accept=".json"]')
    .setInputFiles({ name: 'component.json', mimeType: 'application/json', buffer: json })
  await page.getByText('已从本地导入').waitFor()
  await button('加入我的组件并放置').click()
  await page.locator('.fav').getByText('卧式增压泵').waitFor()
  const saved = await page.evaluate(async () => {
    const { createBrowserLibrary } = await import('/src/storage.ts')
    return JSON.parse((await createBrowserLibrary('qb-scada').get()).content)[0]
  })
  assert.deepEqual(saved.studio, files)
  assert.equal(saved.tint, '#257FA0')
  assert.equal(saved.linkages[0].period, 1.5)
  await button('组件设计器').click()
  await page.locator('.entries').getByText('卧式增压泵').click()
  await page.locator('.CodeMirror').getByText('for', { exact: true }).first().waitFor()
  assert.deepEqual(errors, [])

  const tank = JSON.parse(
    await readFile('docs/examples/deepseek-tank.scada-component.json', 'utf8')
  )
  await page.evaluate(
    async ({ keys, tank }) => {
      const { newFiles, renderComponent, designComponent } = await import('/src/preview.ts')
      for (const key of keys) {
        const { node, preview } = await renderComponent(newFiles(key))
        if (node.type !== key || !preview.startsWith('data:image/png;')) throw Error(key)
      }
      const { preview, report, node } = await renderComponent(tank)
      const wave = node.linkages.find((rule) => rule.key === 'wave')
      if (wave?.path !== '$.properties.running' || wave.period !== 2.4)
        throw Error('补水罐运行联动或波动周期丢失')
      if (!report.includes('#0D5F6E → #0D5F6E')) throw Error('液体色报告不准确')
      const image = new Image()
      image.src = preview
      await image.decode()
      const canvas = document.createElement('canvas')
      canvas.width = image.width
      canvas.height = image.height
      const ctx = canvas.getContext('2d')
      ctx.drawImage(image, 0, 0)
      for (const y of [0, 220]) {
        const liquid = (x) => {
          const data = ctx.getImageData(x, y, 320, 220).data
          let pixels = 0
          for (let i = 0; i < data.length; i += 4)
            if (data[i] === 13 && data[i + 1] === 95 && data[i + 2] === 110) pixels++
          return pixels
        }
        const low = liquid(0)
        if (!low || liquid(320) < low * 3) throw Error('高液位帧没有明显增加指定颜色的液体')
      }
      const model = { id: 1, vision: false }
      const api = {
        design: async (req) => {
          if (req.preview || req.reference) throw Error('文本模型收到图片')
          if (req.review) return { passed: !!req.report, visual: false }
          return {
            program: "g.component('泵','loopPump',240,180);g.rotor(20,20,60,60,'theme')",
            visual: false
          }
        }
      }
      const result = await designComponent(
        api,
        model,
        { prompt: '泵' },
        { url: 'unused' },
        new AbortController().signal,
        () => {}
      )
      if (!result.passed || result.node.studio) throw Error('旧接口兼容失败')
    },
    { keys: Object.keys(profiles), tank }
  )
})
