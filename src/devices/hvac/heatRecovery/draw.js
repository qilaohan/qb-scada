// 全热交换器
export default function draw({
  barrel,
  left,
  t,
  steel,
  cube,
  front,
  d,
  h,
  shell,
  c,
  box,
  ink,
  breeze,
  white,
  slats,
  flat,
  plane,
  vents,
  control
}) {
  for (const y of [-16, 16]) barrel(left, y, 19, 25, 10, y < 0 ? t : steel)
  cube(-50, -front, 0, 100, d, h, shell)
  for (const y of [-16, 16]) barrel(50, y, 19, 22, 10, y < 0 ? t : steel)
  // 平面图把双向风路展开，避免两个同轴投影的风口互相遮挡。
  const route = () => {
    for (const dir of [-1, 1]) {
      c.save()
      c.rotate(dir === 1 ? 0 : Math.PI)
      box(-46, 3, 92, 11, 2, ink)
      c.rotate(-Math.PI / 2)
      breeze(-14, -44, 11, 86, 2, dir === 1 ? '#ff9a55' : '#3ad8ed')
      c.restore()
    }
    c.rotate(Math.PI / 4)
    box(-12, -12, 24, 24, 2, t, white)
    slats(-8, -8, 16, 16, 4)
  }
  if (flat) plane(0, front, 19, 'front', route)
  else {
    plane(0, 0, h, 'top', route)
    vents(-43, front, 31, 57, 22, 5)
    control(25, front, 27)
  }
}
