import { machine } from '../machine.js'
export default function draw(ctx) {
  machine(
    ctx,
    ({
      box,
      oval,
      solid,
      foot,
      flat,
      chrome,
      t,
      ink,
      slate,
      alloy,
      phase,
      tau,
      grad,
      light,
      grille,
      bolts
    }) => {
      for (const x of [48, 142]) foot(x, 148, 21)
      solid(38, 100, 128, 44, 24, t)
      grille(49, 119, 26)
      grille(129, 119, 26)
      box(85, 119, 33, 16, 2, ink)
      box(90, 125, 23, 4, 1, light)
      bolts(42, 110, 120, 30)
      const r = flat ? 12 : 29
      if (flat) solid(70, 86, 76, 15, 0, slate)
      for (let i = 11; i >= 0; i -= 1)
        oval(
          108,
          78 + i,
          94,
          r,
          i === 0 ? alloy : chrome(14, 0, 188, 0),
          i === 11 || i === 0 ? ink : null
        )
      oval(108, 78, 80, r * 0.8, slate)
      const parts = Array.from({ length: 8 }, (_, i) => {
        const a = ((i + phase) * tau) / 8
        return [108 + 68 * Math.cos(a), 78 + r * 0.77 * Math.sin(a)]
      }).sort((a, b) => a[1] - b[1])
      function jig([x, y]) {
        solid(x - 11, y - 9, 21, 12, 5, ink)
        solid(x - 8, y - 19, 15, 11, 4)
        box(x - 4, y - 16, 7, 4, 1, slate)
      }
      parts.slice(0, 4).forEach(jig)
      box(83, 63, 50, 17, 3, chrome(83, 0, 50, 0))
      oval(108, 64, 25, r * 0.33, grad(80, 57, 40, 9, alloy, '#ffffff', alloy), ink)
      oval(108, 64, 14, r * 0.21, t, ink)
      parts.slice(4).forEach(jig)
    }
  )
}
