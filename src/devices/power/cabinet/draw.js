// 配电柜
export default function draw({ cube, dark, steel, t, control, vents }) {
  const w = 54,
    d = 34
  cube(-w / 2, -d / 2, 0, w, d, 8, dark)
  cube(-w / 2, -d / 2, 8, w, d, 79, steel)
  cube(-w / 2, -d / 2, 87, w, d, 4, t)
  control(-7, d / 2, 80)
  vents(-21, d / 2, 52, 42, 36, 5)
}
