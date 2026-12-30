// 消火栓
export default function draw({ barrel, t, steel, cyl, dark }) {
  const r = 19

  const z = 48
  barrel(-48, 0, z, 96, 12, t)
  for (const x of [-47, 40]) barrel(x, 0, z, 6, 18, steel)

  cyl(0, 0, 0, r + 3, 7, dark)
  cyl(0, 0, 7, r, 65, t)

  cyl(0, 0, 70, r + 1, 4, steel)

  cyl(0, 0, 74, 23, 6, t)
  cyl(0, 0, 80, 7, 7, dark)
}
