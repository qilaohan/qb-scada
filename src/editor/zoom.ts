// 适应画布和触屏缩放可能停在任意比例，下一步沿指定方向对齐到整档。
export function stepZoom(scale: number, direction: -1 | 1) {
  const ticks = Math.round(scale * 100) / 10
  const next = direction > 0 ? Math.floor(ticks) + 1 : Math.ceil(ticks) - 1
  return Math.min(500, Math.max(10, next * 10))
}
