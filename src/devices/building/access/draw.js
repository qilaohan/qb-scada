// 门禁读卡器
export default function draw({ cube, dark, steel, t, control, device, state }) {
  const w = 39,
    d = 11
  cube(-w / 2, -d / 2, 0, w, d, 8, dark)
  cube(-w / 2, -d / 2, 8, w, d, 79, steel)
  cube(-w / 2, -d / 2, 87, w, d, 4, t)
  control(-7, d / 2, 80)
  cube(
    -15,
    d / 2,
    24,
    30,
    1,
    4,
    device.unlock === undefined ? state : device.unlock ? '#00d7a0' : '#fa644c'
  )
}
