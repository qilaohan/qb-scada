import type { StudioFiles } from './files'
export function download(blob: Blob, name: string) {
  const a = document.createElement('a')
  a.download = name
  a.href = URL.createObjectURL(blob)
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 3000)
}
export async function exportSource(files: StudioFiles, name?: string) {
  const { strToU8, zipSync } = await import('fflate')
  const content = Object.fromEntries(Object.entries(files).map(([k, v]) => [k + '.js', strToU8(v)]))
  const bytes = zipSync(content)
  download(
    new Blob([new Uint8Array(bytes)], { type: 'application/zip' }),
    (name || '组件') + '.zip'
  )
}
