// 电动调节阀
export default function draw({ barrel, t, steel, cyl, dark, plane, c, pct, box, white }) {
  barrel(-54, 0, 21, 108, 11, t)
  for (const x of [-52, 43]) barrel(x, 0, 21, 8, 17, steel)

  cyl(0, 0, 6, 21, 26, t)
  cyl(0, 0, 32, 24, 5, steel)
  cyl(0, 0, 37, 5, 19, dark)

  cyl(0, 0, 53, 29, 4, dark)
  cyl(0, 0, 57, 25, 8, t)
  cyl(0, 0, 65, 17, 6, t)
  cyl(0, 0, 71, 6, 5, steel)

  plane(0, 0, 77, 'top', () => {
    c.rotate((pct * Math.PI) / 2)
    box(-14, -3, 28, 6, 2, white, dark)
  })
}
