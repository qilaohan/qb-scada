import { machine } from '../machine.js'
import { conveyor, cargo } from '../transport.js'
export default function draw(ctx) {
  machine(ctx, (m) => {
    conveyor(m)
    cargo(m, (a) => {
      m.solid(a, 60, 39, 24, 15, m.t)
      m.solid(a - 1, 57, 41, 5, 16, m.alloy)
      for (let j = 0; j < 5; j++) m.box(a + 4 + j * 7, 65, 3, 16, 1, m.slate)
      m.box(a + 10, 64, 19, 6, 1, m.white)
    })
  })
}
