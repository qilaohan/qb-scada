// 储水罐
export default function draw({ cyl, dark, steel, box, ink, white, pct, device, t }) {
  const r = 39

  cyl(0, 0, 0, r + 3, 7, dark)
  cyl(0, 0, 7, r, 65, steel)

  cyl(0, 0, 70, r + 1, 4, steel)

  cyl(0, 0, 74, 15, 5, dark)
  box(-21, -29, 12, 68, 5, ink, white)
  if (pct > 0) box(-19, 37 - pct * 64, 8, pct * 64, 4, device.waterColor || t)
}
