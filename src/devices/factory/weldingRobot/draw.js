import { machine } from '../machine.js'
import { arm } from '../arm.js'
export default function draw(ctx) {
  machine(ctx, (m) =>
    arm(m, ({ box, solid, ink, chrome, line, oval, phase, running, white, gold, t }, x, y) => {
      solid(107, 138, 82, 13, 19, t)
      solid(116, 131, 65, 7, 17, ink)
      solid(121, 121, 54, 10, 12)
      for (const a of [113, 176]) solid(a, 117, 9, 18, 5, ink)
      line(
        [
          [x, y],
          [x + 6, y + 8],
          [x + 5, 107]
        ],
        ink,
        9
      )
      box(x + 1, 104, 8, 8, 1, chrome(x, 0, 9, 0), ink)
      box(x + 3, 112, 4, 7, 1, gold, ink)
      if (!running) return
      oval(x + 5, 119, 15, 12, '#40d8ff44')
      for (let i = 0; i < 13; i++) {
        const a = 3.25 + i * 0.25,
          r = 6 + ((phase * 2 + i * 0.37) % 1) * 17
        const at = (d) => [x + 5 + Math.cos(a) * d, 119 + Math.sin(a) * d]
        line([at(r * 0.4), at(r)], i % 2 ? gold : '#12d6ff', 1.6)
      }
      oval(x + 5, 119, 5, 4, white, '#6ef6ff', 2)
    })
  )
}
