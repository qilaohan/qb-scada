// 智能电表
export default function draw({ cube, steel, white, plane, box, t, text, shade, oval, dark }) {
  cube(-33, -11, 0, 66, 22, 71, steel)
  cube(-33, 11, 1, 66, 4, 69, white)
  plane(0, 15, 68, 'front', () => {
    box(-32, 0, 64, 10, 0, t)
    text('kWh', 0, 5, 8, white)

    box(-31, 48, 62, 20, 1, shade(t, -0.36))
    for (let x = -21; x < 24; x += 14) oval(x, 58, 4, 4, steel, dark)
  })
}
