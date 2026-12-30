// 状态灯
export default function draw({
  box,
  W,
  H,
  grad,
  white,
  oval,
  on,
  device,
  alarm,
  t,
  state,
  ink,
  text,
  missing,
  name
}) {
  box(1, 4, W - 2, H - 4, 9, '#c4d3e2')
  box(1, 1, W - 2, H - 5, 9, grad(0, 0, 0, H, white, '#f1f6fb'), '#bacddd')

  oval(
    20,
    20,
    9,
    9,
    grad(
      12,
      12,
      14,
      16,
      '#fff',
      !on ? '#8798a9' : device.indicator === undefined && !alarm ? t : state,
      ink
    )
  )
  text(
    device.indicator === null || missing
      ? '无数据'
      : alarm
        ? '越限 ' + name
        : on || (device.indicator !== undefined && device.power === undefined)
          ? name
          : '停止 ' + name,
    37,
    20,
    14,
    ink,
    'left',
    W - 45
  )
}
