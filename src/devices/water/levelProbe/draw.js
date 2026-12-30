// 液位计
export default function draw({ cyl, dark, steel, box, ink, pct, device, t, white }) {
  cyl(0, 0, 0, 18, 6, dark)
  cyl(0, 0, 6, 11, 58, steel)
  box(-6, -28, 12, 61, 4, ink)
  if (pct > 0) box(-5, 31 - 58 * pct, 10, 58 * pct, 4, device.waterColor || t)
  for (let i = 0; i < 10; i++) box(4, 28 - 6 * i, i % 2 ? 4 : 8, 1, 0, white)
  cyl(0, 0, 64, 20, 18, t)
}
