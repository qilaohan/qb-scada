// 操作按钮
export default function draw({ p, name, grad, H, shade, t, path, box, W, text, mid, white }) {
  const caption = p.hideName ? '' : name,
    font = p.fontPx || 15
  const body = grad(0, 0, 0, H, shade(t, 0.42), t, shade(t, -0.48))
  const line = (pts, color, w = 2) => path(pts, null, color, w)

  box(2, 4, W - 4, 37, 8, shade(t, -0.48))
  box(2, 1, W - 4, 37, 8, body, shade(t, 0.5))
  text(caption, mid - 7, 19, font, white, 'center', W - 34)
  line(
    [
      [W - 20, 15],
      [W - 15, 20],
      [W - 20, 25]
    ],
    white
  )
}
