import { machine } from '../machine.js'
export default function draw(ctx) {
  machine(
    ctx,
    ({
      box,
      solid,
      t,
      foot,
      chrome,
      slate,
      ink,
      alloy,
      light,
      stroke,
      consolePanel,
      lamp,
      grille,
      oval,
      bolts
    }) => {
      for (const x of [25, 142]) foot(x, 148, 20)
      solid(14, 108, 155, 36, 30)
      solid(16, 102, 153, 8, 29, slate)
      for (const x of [25, 126]) {
        solid(x, 34, 14, 68, 12, alloy)
        box(x + 4, 48, 5, 50, 0, chrome(x + 4, 0, 5, 0))
      }
      solid(45, 99, 76, 7, 12, t)
      solid(54, 91, 57, 9, 9, ink)
      for (let i = 0; i < 5; i++) oval(60 + i * 11, 94, 2, 2, alloy)
      solid(19, 32, 128, 21, 13, t)
      for (const y of [36, 45]) box(21, y, 124, 5, 0, chrome(0, y, 0, 5))
      const x = 60 + stroke * 44
      const y = 40 + 12 * Math.pow(Math.cos(stroke * Math.PI * 4), 4)
      solid(x - 13, 29, 26, 34, 6, slate)
      bolts(x - 10, 32, 20, 22)
      box(x - 8, y - 8, 16, 32, 3, chrome(x - 8, 0, 16, 0), ink)
      box(x - 5, y + 24, 10, 8, 1, t, ink)
      box(x - 2, y + 32, 4, 9, 0, ink)
      box(x - 6, y, 12, 3, 1, light)
      solid(150, 65, 29, 45, 10)
      consolePanel(151, 66)
      lamp(161, 65)
      grille(27, 118, 32)
      grille(123, 118, 32)
      box(69, 117, 44, 18, 3, slate)
      for (let i = 0; i < 3; i++)
        oval(78 + i * 13, 126, 4, 4, [light, '#ffc346', '#ec5131'][i], ink)
    }
  )
}
