import { machine } from '../machine.js'
export default function draw(ctx) {
  machine(
    ctx,
    ({
      solid,
      box,
      ink,
      slate,
      alloy,
      t,
      chrome,
      stroke,
      hazard,
      lamp,
      consolePanel,
      bolts,
      grille,
      foot
    }) => {
      for (const x of [25, 144]) foot(x, 148, 24)
      solid(18, 121, 159, 24, 24, slate)
      for (const x of [23, 144]) {
        solid(x, 40, 27, 84, 21)
        box(x + 3, 56, 5, 62, 1, t)
        bolts(x + 3, 51, 21, 68)
      }
      for (const x of [54, 132]) box(x, 43, 8, 76, 1, chrome(x, 0, 8, 0), slate)
      solid(49, 115, 95, 8, 20, alloy)
      solid(67, 107, 60, 8, 12, ink)
      const y = 61 + stroke * 23
      box(81, 45, 32, y - 42, 1, chrome(81, 0, 32, 0), ink)
      solid(66, y + 13, 62, 10, 8, slate)
      solid(50, y, 94, 16, 9, t)
      hazard(58, y + 6, 78)
      solid(17, 26, 161, 24, 23, t)
      grille(29, 31, 34, 4)
      grille(129, 31, 34, 4)
      bolts(21, 30, 151, 16)
      solid(76, 16, 42, 10, 11, slate)
      consolePanel(153, 68)
      lamp(163, 33)
      for (const x of [29, 80, 131]) box(x, 130, 32, 5, 1, ink)
    }
  )
}
