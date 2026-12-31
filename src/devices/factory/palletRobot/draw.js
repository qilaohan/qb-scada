import { machine } from '../machine.js'
import { arm } from '../arm.js'
export default function draw(ctx) {
  machine(ctx, (m) =>
    arm(m, ({ solid, box, ink, t, carton, oval, chrome, flat }, x, y) => {
      solid(x - 28, y, 56, 6, 8, t)
      for (const a of [x - 19, x, x + 19]) {
        box(a - 2, y + 6, 4, 5, 0, chrome(a - 2, 0, 4, 0))
        oval(a, y + 11, 6, 2, ink)
      }
      carton(x - 24, y + (flat ? 13 : 16), 48, flat ? 30 : 26, 10)
      solid(111, 146, 77, 5, 20, '#b37c48')
      for (const a of [114, 147, 179]) solid(a, 141, 8, 5, 15, '#976238')
      solid(111, 137, 77, 4, 19, '#e2b57f')
    })
  )
}
