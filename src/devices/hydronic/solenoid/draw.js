// 电磁阀
export default function draw({
  barrel,
  t,
  steel,
  cyl,
  dark,
  cube,
  control,
  device,
  on,
  plane,
  c,
  box,
  white
}) {
  barrel(-54, 0, 21, 108, 11, t)
  for (const x of [-52, 43]) barrel(x, 0, 21, 8, 17, steel)

  cyl(0, 0, 6, 21, 26, t)
  cyl(0, 0, 32, 24, 5, steel)
  cyl(0, 0, 37, 5, 19, dark)

  cube(-20, -15, 47, 40, 30, 24, t)
  cube(20, -8, 50, 12, 16, 15, dark)
  control(-7, 15, 67)

  const active = device.activeState === undefined ? on : device.activeState
  plane(0, 0, 72, 'top', () => {
    c.rotate(((active ? 1 : 0) * Math.PI) / 2)
    box(-14, -3, 28, 6, 2, white, dark)
  })
}
