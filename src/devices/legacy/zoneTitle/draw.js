// 分区标题
export default function draw({ p, name, box, W, grad, shade, t, text }) {
  const sky = '#dff6ff'
  const caption = p.hideName ? '' : name

  box(0, 3, W, 30, 5, grad(0, 0, W, 0, shade(t, -0.57), shade(t, -0.8)))
  box(0, 4, 5, 28, 2, t)
  text(caption, 15, 18, p.fontPx || 18, sky, 'left', W - 22)
}
