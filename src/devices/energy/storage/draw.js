// 储能集装箱
export default function draw({ cube, dark, steel, t, shade, vents, plane, box, text, chargeBar }) {
  cube(-61, -27, 0, 122, 54, 6, dark)
  cube(-60, -26, 6, 120, 52, 51, steel)
  cube(-61, -27, 57, 122, 54, 4, t)
  for (let x = -55; x < 22; x += 5) cube(x, 26, 10, 2, 2, 44, '#8da7ba')
  for (let x = -52; x < 55; x += 12) cube(x, -23, 61, 3, 46, 1, shade(t, 0.25))
  vents(27, 26, 52, 27, 38)
  plane(60, 0, 55, 'right', () => {
    for (const x of [-23, 1]) box(x, 0, 22, 46, 0, steel, dark)
    box(-4, 21, 8, 3, 1, dark)
    text('ϟ', 13, 11, 17, t)
  })
  plane(-16, 29, 34, 'front', () => chargeBar(66))
}
