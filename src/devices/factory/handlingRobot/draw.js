import { machine } from '../machine.js'
import { arm } from '../arm.js'
export default function draw(ctx) {
  machine(ctx, (m) =>
    arm(m, ({ stroke, box, solid, ink, slate, t, chrome, line, light }, x, y) => {
      solid(x - 18, y, 36, 10, 4, slate)
      box(x - 10, y + 3, 20, 3, 1, light)
      for (const side of [-1, 1]) {
        const a = x + side * (16 + (1 - stroke) * 6)
        line(
          [
            [a, y + 10],
            [a + 4 * side, y + 20],
            [a + 4 * side, y + 31],
            [a, y + 31]
          ],
          ink,
          6
        )
        line(
          [
            [a, y + 10],
            [a + 4 * side, y + 20],
            [a + 4 * side, y + 29]
          ],
          chrome(a - 3, 0, 6, 0),
          3
        )
      }
      solid(113, 136, 72, 14, 18, slate)
      solid(127, 124, 42, 12, 13, t)
      box(135, 127, 25, 4, 1, ink)
    })
  )
}
