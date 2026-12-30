// 电梯
export default function draw({
  cube,
  steel,
  plane,
  box,
  ink,
  device,
  grad,
  white,
  dark,
  text,
  value,
  p,
  oval,
  state,
  t
}) {
  cube(-40, -15, 0, 80, 30, 86, steel)
  plane(0, 15, 86, 'front', () => {
    box(-35, 14, 68, 72, 1, ink)
    const door = device.door ? 6 : 31
    for (const x of [-33, 31 - door])
      box(x, 16, door, 68, 0, grad(x, 0, door, 0, steel, white, '#91a8bd'), dark, 0.6)
    box(-18, 1, 36, 12, 2, dark)
    text(value + p.unit, 0, 7, 10, '#92f4ff')
    box(34, 42, 5, 12, 1, dark)
    oval(36.5, 45, 1.5, 1.5, state)
    oval(36.5, 51, 1.5, 1.5, white)
    box(-40, 84, 80, 3, 0, t)
  })
}
