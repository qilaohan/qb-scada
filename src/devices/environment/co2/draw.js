// CO₂探测器
export default function draw({ cube, steel, white, plane, box, t, text, dark, oval, state }) {
  cube(-33, -11, 0, 66, 22, 71, steel)
  cube(-33, 11, 1, 66, 4, 69, white)
  plane(0, 15, 68, 'front', () => {
    box(-32, 0, 64, 10, 0, t)
    text('CO₂', 0, 5, 8, white)

    for (let i = -24; i < 26; i += 6) box(i, 50, 3, 12, 1, dark)
    oval(24, 42, 2, 2, state)
  })
}
