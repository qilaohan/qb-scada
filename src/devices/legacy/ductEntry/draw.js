// 新风入口
export default function draw({ ph, c, tau, path, H, mid, W, t }) {
  if (ph.airStream != null) c.globalAlpha *= 0.65 + 0.35 * Math.cos(ph.airStream * tau)
  path(
    [
      [4, H * 0.45],
      [mid, H * 0.45],
      [mid, H * 0.32],
      [W - 3, H * 0.5],
      [mid, H * 0.68],
      [mid, H * 0.55],
      [4, H * 0.55]
    ],
    t
  )
}
