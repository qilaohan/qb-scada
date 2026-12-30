// 正常图标
export default function draw({ oval, mid, y, t, line, white }) {
  oval(mid, y, y - 1, y - 1, t)
  line(
    [
      [9, 17],
      [15, 23],
      [25, 11]
    ],
    white,
    3
  )
}
