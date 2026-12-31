import { machine } from '../machine.js'
export default function draw(ctx) {
  machine(
    ctx,
    ({ solid, box, ink, slate, t, device, gold, alloy, carton, line, p, missing, light }) => {
      const occupied = missing ? 0 : Math.round(device.value ?? p.sample)
      solid(10, 19, 176, 131, 23, slate)
      for (let j = 0; j < 4; j++) {
        const y = 145 - j * 32
        for (let i = 0; i < 3; i++) {
          const x = 17 + i * 56
          box(x, y - 26, 52, 26, 0, ink)
          line(
            [
              [x, y],
              [x + 50, y - 26]
            ],
            slate,
            2
          )
          line(
            [
              [x, y - 26],
              [x + 50, y]
            ],
            slate,
            2
          )
          if (j * 3 + i < occupied) carton(x + 5, y - 21, 36, 21, 10)
        }
        solid(12, y, 173, 5, 4, gold)
        for (let i = 0; i < 3; i++) box(36 + i * 56, y + 1, 12, 3, 0, alloy)
      }
      for (let i = 0; i < 4; i++) {
        const x = 11 + i * 56
        solid(x, 19, 7, 134, 3, t)
        for (let j = 0; j < 15; j++) box(x + 2, 24 + j * 8, 2, 3, 0.4, ink)
      }
      solid(10, 12, 176, 8, 10, t)
      box(145, 14, 33, 4, 1, light)
    }
  )
}
