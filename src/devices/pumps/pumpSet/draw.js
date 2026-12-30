// 变频泵组
export default function draw({ cube, dark, barrel, steel, t, device, verticalPump, cyl }) {
  cube(-58, -26, 0, 116, 52, 6, dark)
  barrel(-58, -18, 37, 118, 6, steel)
  barrel(-58, 19, 14, 118, 7, t)
  for (const [index, x] of [-38, 0, 38].entries()) {
    const active = index < Math.round(device.pumps ?? 3)
    verticalPump(x, 0, 6, 13, active ? t : '#879aaa', active)
    cyl(x, 19, 20, 4, 8, steel)
    cyl(x, 19, 28, 6, 3, active ? '#14c49e' : dark)
  }
}
