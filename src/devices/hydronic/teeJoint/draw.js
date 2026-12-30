// 管道三通
export default function draw({ oval, mid, H, grad, W, shade, t, white }) {
  oval(mid, H / 2, 10, 10, grad(0, 0, W, H, shade(t, 0.6), t, shade(t, -0.3)), shade(t, -0.25))
  oval(mid, H / 2, 5, 5, t, white, 1.3)
}
