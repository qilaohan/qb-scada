// 文本
export default function draw({ config, p, value, device, name, text, mid, H, t }) {
  const dynamic = config('value')?.enabled
  const content = dynamic
    ? p.name?.includes('{value}')
      ? p.name.replaceAll('{value}', value).replaceAll('{unit}', p.unit || '')
      : [value, p.unit].filter(Boolean).join(' ')
    : device.text === null
      ? '—'
      : name
  text(content, mid, H / 2, p.fontPx || 22, t)
}
