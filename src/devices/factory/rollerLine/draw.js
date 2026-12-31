import { machine } from '../machine.js'
import { conveyor, cargo } from '../transport.js'
export default function draw(ctx) {
  machine(ctx, (m) => {
    conveyor(m, true)
    cargo(m, (x) => m.carton(x, 53, 35, 31, 15))
  })
}
