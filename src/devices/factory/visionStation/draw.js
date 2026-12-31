import { machine } from '../machine.js'
import { conveyor } from '../transport.js'
export default function draw(ctx) {
  machine(ctx, (m) => {
    const {
      solid,
      box,
      oval,
      ink,
      t,
      alloy,
      chrome,
      light,
      white,
      stroke,
      running,
      grad,
      path,
      line,
      lamp,
      bolts
    } = m
    conveyor(m)
    solid(45, 29, 13, 65, 10, alloy)
    solid(144, 29, 13, 65, 10, alloy)
    solid(41, 21, 122, 16, 11, t)
    bolts(45, 25, 113, 8)
    lamp(154, 33)
    solid(86, 17, 32, 25, 9, ink)
    box(90, 21, 24, 8, 1, t)
    box(94, 32, 16, 3, 1, light)
    box(91, 42, 22, 11, 1, chrome(91, 0, 22, 0), ink)
    oval(102, 53, 11, 4, ink)
    oval(102, 54, 6, 2.5, '#00dafa', white, 0.8)
    solid(71, 77, 58, 9, 13, m.slate)
    solid(78, 73, 44, 6, 9, alloy)
    if (running) {
      const x = 75 + stroke * 50
      path(
        [
          [100, 54],
          [104, 54],
          [x + 8, 75],
          [x - 8, 75]
        ],
        grad(0, 54, 0, 21, '#12e7ff', '#14f8ff55')
      )
      line(
        [
          [x - 7, 75],
          [x + 6, 69]
        ],
        '#00eaff',
        2
      )
    }
  })
}
