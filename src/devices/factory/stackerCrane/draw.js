import { machine } from '../machine.js'
export default function draw(ctx) {
  machine(
    ctx,
    ({
      solid,
      box,
      ink,
      t,
      gold,
      slate,
      device,
      p,
      stroke,
      carton,
      chrome,
      hazard,
      consolePanel,
      lamp,
      bolts
    }) => {
      solid(9, 145, 177, 8, 17, slate)
      solid(21, 131, 150, 14, 12, t)
      for (const x of [51, 139]) {
        solid(x, 21, 15, 110, 10, gold)
        box(x + 4, 23, 7, 106, 0, chrome(x + 4, 0, 7, 0))
      }
      solid(43, 14, 120, 12, 12, t)
      bolts(48, 17, 110, 6)
      solid(19, 78, 26, 53, 12)
      consolePanel(18, 86)
      lamp(32, 79)
      const y = 118 - 49 * Math.min(1, Math.max(0, (device.value ?? p.sample) / 9))
      solid(47, y, 111, 12, 12, slate)
      hazard(68, y + 3, 67)
      carton(77, y - 31, 49, 31, 16)
      for (const x of [24, 151]) {
        box(x, 135, 17, 6, 1, ink)
        box(x + 2 + stroke * 8, 136, 5, 4, 1, gold)
      }
    }
  )
}
