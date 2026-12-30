// 圆柱柜机
export default function draw({
  cyl,
  dark,
  h,
  shell,
  t,
  flat,
  box,
  ink,
  white,
  trim,
  breeze,
  display
}) {
  cyl(0, 0, 0, 22, 5, dark)
  cyl(0, 0, 5, 20, h - 7, shell)
  cyl(0, 0, h - 4, 20, 4, t)
  const y = 35 - h + (flat ? 6 : 14)
  box(-11, y, 22, 84, 10, ink, white)
  for (const x of [-5, 0, 5]) box(x - 1, y + 8, 2, 68, 1, trim)
  breeze(-10, y + 10, 20, 64, 3)
  display(-13, y + 88, 26, 15)
}
