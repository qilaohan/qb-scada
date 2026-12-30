// 热量表
export default function draw({ barrel, t, steel, cyl, cube, plane, box, deepSteel, oval, white }) {
  barrel(-54, 0, 21, 108, 11, t)
  for (const x of [-52, 43]) barrel(x, 0, 21, 8, 17, steel)

  cyl(0, 0, 5, 26, 33, t)
  cyl(0, 0, 36, 29, 5, steel)
  cyl(0, 0, 41, 22, 10, t)

  cube(-26, -14, 49, 52, 28, 27, steel)
  cube(-26, 14, 49, 52, 3, 27, t)
  plane(0, 17, 63, 'front', () => {
    box(-20, -8, 28, 16, 2, deepSteel)
    for (let i = 0; i < 2; i++) oval(16, i * 9 - 4, 3, 3, i ? white : '#52e0be')
  })
}
