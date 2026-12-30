// 状态点
export default function draw({ oval, mid, y, shade, t, white }) {
  oval(mid, y, y, y, shade(t, 0.8))
  oval(mid, y, y * 0.65, y * 0.65, t, white, 1)
}
