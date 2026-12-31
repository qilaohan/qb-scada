// 上层输送面、传动箱和支架共用同一个基准高度。
export function conveyor(m, rollers = false) {
  const { solid, foot, box, oval, line, flat, ink, t, chrome, alloy, slate, light, phase, bolts } =
    m
  for (const x of [22, 143]) {
    foot(x, 148, 22)
    solid(x + 4, 97, 13, 49, 10, alloy)
    box(x + 7, 110, 3, 32, 0, slate)
  }
  solid(36, 129, 111, 6, 6, alloy)
  solid(6, 92, 179, 15, 26, slate)
  solid(8, 88, 176, 8, 25, ink)
  if (!flat)
    for (let i = 0; i < 17; i++) {
      const x = 10 + i * 10
      if (rollers)
        line(
          [
            [x, 88],
            [x + 24, 73]
          ],
          chrome(x - 3, 85, 6, 6),
          7
        )
      else
        line(
          [
            [x + phase * 10, 88],
            [x + phase * 10 + 24, 73]
          ],
          slate,
          1.25
        )
    }
  solid(6, 93, 180, 13, 0, t)
  for (let i = 0; i < 17; i++) {
    const x = 15 + i * 10
    oval(x, 99, rollers ? 3 : 1.4, rollers ? 3 : 1.4, alloy, ink, 0.65)
    if (rollers)
      line(
        [
          [x, 99],
          [x + Math.cos(phase * m.tau) * 2.5, 99 + Math.sin(phase * m.tau) * 2.5]
        ],
        ink,
        1
      )
  }
  solid(158, 96, 29, 22, 8, slate)
  bolts(161, 99, 23, 16)
  oval(172, 107, 8, 8, chrome(164, 99, 16, 16), ink)
  oval(172, 107, 4, 4, ink)
  box(44, 108, 24, 7, 1, ink)
  box(48, 110, 15, 2, 1, light)
}

// 两端交接时渐显和淡出，避免独立图元的边界截断箱体。
export function cargo({ c, phase, flat }, draw) {
  for (let i = 0; i < 3; i++) {
    const position = i + ((phase + 0.5) % 1)
    c.save()
    c.globalAlpha *= Math.min(1, position * 4, (3 - position) * 4)
    if (flat) c.translate(0, 4)
    draw(3 + position * (flat ? 49 : 53))
    c.restore()
  }
}
