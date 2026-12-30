// 组件只声明形状和已注册的设备行为，禁止导入可执行代码或请求参数。
export const profiles = {
  loopPump: 'rotor',
  supplyBlower: 'rotor',
  refillTank: 'level',
  waterActuator: 'valve',
  pipePressure: 'dial',
  preScreen: 'alarm',
  solenoid: 'switch',
  outsideDamper: 'switch',
  plateHX: 'heat',
  wastePump: 'rotor',
  refillPump: 'rotor',
  fineScreen: 'alarm',
  pipeStrainer: 'alarm',
  sumpPit: 'level',
  artesian: 'level'
}
const shapes = ['box', 'cylinder', 'vent', 'disc']
const materials = ['theme', 'dark', 'light', 'steel', 'accent']
const extra = ['cube', 'barrel', 'flange', 'bolt', 'pipe', 'gradient', 'shadow']
export function componentSpec(data, expected = '') {
  const v2 = data?.format === 'scada-component/v2'
  if (
    !data ||
    typeof data !== 'object' ||
    Array.isArray(data) ||
    Object.keys(data).length !== 6 ||
    (!v2 && data.format !== 'scada-component/v1') ||
    typeof data.name !== 'string' ||
    !data.name.trim() ||
    data.name.length > 40 ||
    typeof data.profile !== 'string' ||
    !Object.hasOwn(profiles, data.profile) ||
    (expected && expected !== data.profile) ||
    ![data.width, data.height].every((v) => Number.isInteger(v) && v >= 80 && v <= 480) ||
    !Array.isArray(data.layers) ||
    data.layers.length < 1 ||
    data.layers.length > (v2 ? 120 : 64)
  )
    throw Error('请使用 scada-component/v1 或 v2 组件，检查名称、设备类型、尺寸与图层数')
  const effect = profiles[data.profile]
  for (const [i, row] of data.layers.entries()) {
    const invalid = () => Error('第 ' + (i + 1) + ' 层参数无效，请检查坐标、材质与动效 ' + effect)
    if (!Array.isArray(row)) throw invalid()
    const material = row.at(-1)
    if (
      typeof material !== 'string' ||
      !(materials.includes(material) || (v2 && /^#[0-9a-f]{6}$/i.test(material)))
    )
      throw invalid()
    if (v2 && (row[0] === 'path' || row[0] === 'curve')) {
      const curve = row[0] === 'curve'
      const points = row.slice(1, curve ? -2 : -1)
      if (
        curve
          ? row.length !== 9 || !Number.isFinite(row[7]) || row[7] < 0.5 || row[7] > 8
          : points.length < 6 || points.length > 24 || points.length % 2
      )
        throw invalid()
      if (!points.every((n) => Number.isFinite(n) && n >= 0 && n <= 100)) throw invalid()
      continue
    }
    if (row.length !== 6) throw invalid()
    const [kind, x, y, w, h] = row
    if (
      (!shapes.includes(kind) && kind !== effect && !(v2 && extra.includes(kind))) ||
      ![x, y, w, h].every(Number.isFinite) ||
      x < 0 ||
      y < 0 ||
      w < 1 ||
      h < 1 ||
      x + w > 100 ||
      y + h > 100
    )
      throw Error('第 ' + (i + 1) + ' 层的形状、材质或边界无效，该设备支持的动态形状为 ' + effect)
  }
  if (
    !data.layers.some((row) => row[0] === effect) ||
    !data.layers.some((row) => row.at(-1) === 'theme')
  )
    throw Error('组件需包含主题材质和 ' + effect + ' 动态图层')
  return {
    format: data.format,
    name: data.name.trim(),
    profile: data.profile,
    width: data.width,
    height: data.height,
    layers: data.layers.map((row) => [...row])
  }
}
