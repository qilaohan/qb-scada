// 电动阀
export default function draw({ barrel, t, steel, cyl, dark, cube, control }) {
  const r = 19

  const z = 23
  barrel(-48, 0, z, 96, 12, t)
  for (const x of [-47, 40]) barrel(x, 0, z, 6, 18, steel)

  cyl(0, 0, 0, r + 3, 7, dark)
  cyl(0, 0, 7, r, 30, t)

  cyl(0, 0, 36, 6, 15, steel)
  cube(-21, -13, 50, 42, 26, 19, t)
  control(-7, 13, 67)
}
