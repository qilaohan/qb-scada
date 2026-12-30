// 电动机
export default function draw({ cube, dark, t, barrel, P, path, shade, steel, plane, rotor, flat }) {
  cube(-48, -23, 5, 87, 46, 6, dark)
  cube(-35, -13, 11, 63, 26, 13, t)
  barrel(-54, 0, 42, 91, 29, t)
  for (let i = -2; i <= 2; i++) {
    const y = i * 7
    const [a, b] = P(-37, 0, 42 - y),
      [x, end] = P(21, 0, 42 - y)
    path(
      [
        [a, b],
        [x, end]
      ],
      null,
      shade(t, -0.45),
      4
    )
    path(
      [
        [a, b - 1],
        [x, end - 1]
      ],
      null,
      shade(t, 0.58),
      1.5
    )
  }
  cube(-24, -13, 69, 33, 26, 13, t)
  cube(-26, -15, 82, 37, 30, 3, steel)
  plane(37, 0, 42, 'right', () => rotor(flat ? 17 : 24))
  if (!flat) barrel(37, 0, 42, 26, 7, steel)
}
