// 断路器
export default function draw({
  device,
  on,
  cube,
  steel,
  shade,
  t,
  plane,
  box,
  ink,
  dark,
  text,
  white,
  oval,
  path
}) {
  const closed = device.activeState === undefined ? on : device.activeState
  cube(-27, -14, 0, 54, 28, 89, steel)
  cube(-27, 9, 14, 54, 11, 61, shade(t, 0.8))
  plane(0, 20, 73, 'front', () => {
    box(-21, 0, 42, 9, 1, t)
    box(-16, 13, 32, 41, 3, ink)
    const pos = closed == null ? 33 : closed ? 22 : 44
    box(-19, pos - 7, 38, 14, 2, closed == null ? steel : closed ? '#cb4136' : '#008464', dark)
    text(closed == null ? '—' : closed ? 'I' : 'O', 0, pos, 12, white)
  })
  for (const x of [-14, 14])
    for (const z of [7, 82])
      plane(x, 14, z, 'front', () => {
        oval(0, 0, 5, 5, steel, ink)
        path(
          [
            [-3, 0],
            [3, 0]
          ],
          null,
          dark,
          2
        )
      })
}
