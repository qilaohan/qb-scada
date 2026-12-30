// 智能水表
export default function draw({ barrel, t, steel, cyl, ink, oval, white, dark, path }) {
  barrel(-57, 0, 20, 114, 10, t)
  for (const x of [-53, 45]) barrel(x, 0, 20, 7, 16, steel)
  cyl(0, 0, 7, 27, 29, t)
  cyl(0, 0, 36, 30, 10, steel)
  cyl(0, 0, 46, 26, 5, ink)
  oval(0, -16, 22, 10, white)
  for (let i = 0; i < 9; i++)
    oval(17 * Math.cos((i * Math.PI) / 8), -15 - 8 * Math.sin((i * Math.PI) / 8), 1, 1, dark)
  path(
    [
      [0, -14],
      [11, -21]
    ],
    null,
    '#eb593a',
    2
  )
}
