export type StudioFiles = Record<'index' | 'draw' | 'fields', string>

// 外部输入与编辑器使用相同的三个标签，不透传额外字段。
export function readStudioFiles(input: unknown): StudioFiles {
  if (
    !input ||
    typeof input !== 'object' ||
    Array.isArray(input) ||
    Object.keys(input).length !== 3
  )
    throw Error('请仅返回 index、draw、fields 三个源码字符串')
  const files = input as StudioFiles
  for (const key of ['index', 'draw', 'fields'] as const) {
    if (!Object.hasOwn(files, key) || typeof files[key] !== 'string' || !files[key].trim())
      throw Error(key + '.js · 缺少源码字符串')
    if (files[key].length > 16000) throw Error(key + '.js · 每份文件上限为 16000 字符')
  }
  return { index: files.index, draw: files.draw, fields: files.fields }
}

export class DraftError extends Error {}
