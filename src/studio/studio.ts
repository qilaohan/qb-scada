import type { Linkage } from '../automation/automation'
import type { LibraryItem } from './library'
import { defaultLinks, makeLink, upgrade, validateLink } from '../automation/automation'
import { components } from '../devices/components.js'
import { profiles } from './componentSpec.js'
import DrawingWorker from './drawing.worker.js?worker&inline'
import { customNode, type SymbolPen } from '../scene/scene'
import { readStudioFiles, type StudioFiles } from './files'
export type { StudioFiles } from './files'

export const tabs = { index: '注册信息', draw: '绘图代码', fields: '属性联动' }
type Profile = keyof typeof profiles
const encode = (obj: unknown) => 'export default ' + JSON.stringify(obj, null, 2) + '\n'
const examples: Record<string, string> = {
  rotor: `g.shadow(6, 84, 88, 9, 'dark')
g.cube(9, 76, 82, 10, 'steel')
g.barrel(11, 28, 50, 44, 'theme')
for (let i = 0; i < 6; i++) {
  g.box(15 + i * 5, 32, 2, 35, 'dark')
}
g.disc(45, 21, 48, 58, 'theme')
g.rotor(49, 26, 40, 48, 'dark')`,
  level: `g.cylinder(20, 12, 60, 77, 'theme')
g.level(27, 18, 46, 65, 'light')`,
  valve: `g.pipe(4, 52, 92, 22, 'steel')
g.cube(34, 12, 32, 38, 'theme')
g.valve(31, 44, 38, 38, 'theme')`,
  dial: `g.pipe(6, 72, 88, 16, 'steel')
g.cube(43, 51, 14, 25, 'theme')
g.dial(24, 8, 52, 55, 'light')`,
  alarm: `g.cube(12, 12, 76, 78, 'theme')
g.vent(20, 21, 60, 36, 'steel')
g.alarm(42, 64, 16, 16, 'dark')`,
  switch: `g.cube(15, 12, 70, 76, 'theme')
g.disc(28, 25, 44, 48, 'steel')
g.switch(34, 31, 32, 36, 'light')`,
  heat: `g.cube(10, 14, 80, 72, 'theme')
g.vent(16, 20, 42, 60, 'steel')
g.heat(63, 39, 20, 22, 'dark')`
}

function bindings(type: string, links: Linkage[] = defaultLinks(type)) {
  return encode(
    Object.fromEntries(
      links.map((link) => {
        const base = makeLink(type, link.key)
        const rule = Object.fromEntries(
          Object.entries(link).filter(
            ([key, value]) =>
              key !== 'key' &&
              key !== 'legacy' &&
              (key === 'path' ||
                key === 'period' ||
                JSON.stringify(value) !== JSON.stringify(base[key as keyof Linkage]))
          )
        )
        return [link.key, rule]
      })
    )
  )
}

export function newFiles(profile: Profile): StudioFiles {
  return {
    index: encode({
      name: '自定义' + components[profile].label,
      profile,
      width: 220,
      height: 168,
      tint: '#357eae'
    }),
    draw: examples[profiles[profile]] + '\n',
    fields: bindings(profile)
  }
}

export function personalFiles(item: LibraryItem): StudioFiles {
  if (item.studio) return { ...item.studio }
  const { name, profile, width, height, layers } = item.component!
  return {
    index: encode({ name, profile, width, height, tint: item.tint }),
    draw:
      layers
        .map(
          ([shape, ...args]: [string, ...unknown[]]) =>
            'g.' + shape + '(' + args.map((v) => JSON.stringify(v)).join(', ') + ')'
        )
        .join('\n') + '\n',
    fields: bindings(profile, item.linkages)
  }
}

// 只解析 JSON 数据，不加载或执行编辑器中的模块。
function literal(source: string) {
  const obj = JSON.parse(
    source
      .trim()
      .replace(/^export\s+default\s+/, '')
      .replace(/;$/, '')
  )
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) throw Error('请填写 JSON 对象')
  return obj
}
export async function buildItem(files: StudioFiles, signal: AbortSignal): Promise<LibraryItem> {
  files = readStudioFiles(files)
  let file: keyof StudioFiles = 'index'
  try {
    const meta = literal(files.index)
    const { name, profile, width, height, tint } = meta
    if (
      Object.keys(meta).length !== 5 ||
      typeof name !== 'string' ||
      !name.trim() ||
      name.length > 40
    )
      throw Error('需填写 name、profile、width、height、tint，名称限 40 字')
    if (typeof profile !== 'string' || !Object.hasOwn(profiles, profile))
      throw Error('未知行为模板，请参考下方说明')
    if (![width, height].every((n) => Number.isInteger(n) && n >= 80 && n <= 480))
      throw Error('宽高须为 80 到 480 的整数')
    if (typeof tint !== 'string' || !/^#[a-f0-9]{6}$/i.test(tint))
      throw Error('主题色应为六位十六进制颜色')
    file = 'fields'
    const rules = literal(files.fields)
    const def = components[profile]
    const linkages = Object.entries(rules).map(([key, patch]) => {
      if (!Object.hasOwn(def.special, key) && !def.common.includes(key))
        throw Error('不支持的联动 ' + key)
      const base = makeLink(profile, key)
      if (
        !patch ||
        typeof patch !== 'object' ||
        Array.isArray(patch) ||
        Object.keys(patch).some((k) => !Object.hasOwn(base, k) || k === 'key')
      )
        throw Error(key + ' 包含未知配置')
      const rule = { ...base, ...patch, key }
      if (
        typeof rule.enabled !== 'boolean' ||
        typeof rule.reverse !== 'boolean' ||
        (rule.enabled && rule.mode !== 'always' && !rule.path)
      )
        throw Error(key + ' 请检查开关和属性路径')
      return validateLink(profile, rule)
    })
    const setup = upgrade({ type: profile, linkages })
    file = 'draw'
    const pen = await compile(files.draw, signal, {
      name,
      profile: profile as Profile,
      width,
      height
    })
    return { ...pen, ...setup, tint, studio: { ...files } }
  } catch (e) {
    throw Error(file + '.js · ' + (e instanceof Error ? e.message : '请检查文件格式'))
  }
}

export function compile(
  program: string,
  signal: AbortSignal,
  header?: { name: string; profile: Profile; width: number; height: number }
): Promise<SymbolPen> {
  return new Promise((resolve, reject) => {
    signal.throwIfAborted()
    const worker = new DrawingWorker()
    const stop = () => {
      clearTimeout(timer)
      signal.removeEventListener('abort', cancel)
      worker.terminate()
    }
    const cancel = () => {
      stop()
      reject(Error('已取消'))
    }
    const timer = setTimeout(() => {
      stop()
      reject(Error('绘图超时，请简化循环'))
    }, 5000)
    signal.addEventListener('abort', cancel, { once: true })
    worker.onmessage = ({ data }) => {
      stop()
      try {
        if (data.error) throw Error(data.error)
        resolve(customNode(data.component))
      } catch (e) {
        reject(e)
      }
    }
    worker.onerror = () => {
      stop()
      reject(Error('绘图解释器加载失败'))
    }
    worker.postMessage({ program, header })
  })
}
