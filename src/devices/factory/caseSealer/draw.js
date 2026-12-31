import { machine } from '../machine.js'
import { conveyor } from '../transport.js'
export default function draw(ctx) {
  machine(ctx, (m) => {
    const {
      solid,
      box,
      oval,
      ink,
      alloy,
      chrome,
      t,
      white,
      gold,
      stroke,
      carton,
      phase,
      line,
      tau,
      hazard
    } = m
    conveyor(m, true)
    for (const x of [43, 151]) {
      solid(x, 35, 13, 73, 9, t)
      box(x + 4, 42, 5, 61, 0, chrome(x + 4, 0, 5, 0))
    }
    carton(65 + stroke * 13, 50, 62, 36, 14)
    solid(43, 33, 121, 14, 8, alloy)
    solid(76, 37, 54, 13, 8, t)
    hazard(84, 41, 37)
    oval(101, 23, 19, 19, gold, ink)
    oval(101, 23, 11, 11, white, ink)
    oval(101, 23, 6, 6, alloy, ink)
    line(
      [
        [101, 23],
        [101 + 5 * Math.cos(phase * tau), 23 + 5 * Math.sin(phase * tau)]
      ],
      ink,
      2
    )
    solid(57, 78, 92, 8, 5, ink)
    for (let i = 0; i < 8; i++) oval(64 + 11 * i, 82, 3, 3, alloy)
  })
}
