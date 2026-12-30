// 告警图标
export default function draw({ path, t, line, white, oval }) {
  path(
    [
      [19, 1],
      [37, 32],
      [1, 32]
    ],
    t
  )
  line(
    [
      [19, 12],
      [19, 21]
    ],
    white,
    3
  )
  oval(19, 26, 1.6, 1.6, white)
}
