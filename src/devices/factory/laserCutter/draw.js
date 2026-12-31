import { machine } from '../machine.js'
export default function draw(ctx) {
  machine(
    ctx,
    ({
      solid,
      foot,
      t,
      box,
      slate,
      ink,
      white,
      alloy,
      chrome,
      oval,
      line,
      stroke,
      running,
      hazard,
      consolePanel,
      grille,
      flat
    }) => {
      for (const x of [17, 129, 175]) foot(x, 148, 18)
      solid(9, 109, 145, 35, 42)
      solid(9, 103, 145, 10, 42, slate)
      solid(16, 95, 130, 8, 36, alloy)
      if (!flat)
        for (let i = 0; i < 12; i++)
          line(
            [
              [24 + i * 10, 94],
              [54 + i * 10, 75]
            ],
            slate,
            1
          )
      solid(30, 90, 101, 5, 26, ink)
      solid(19, 46, 13, 56, 10, t)
      solid(139, 46, 13, 56, 10, t)
      solid(14, 38, 144, 20, 13)
      box(17, 44, 136, 9, 1, ink)
      box(17, 45, 136, 6, 1, chrome(0, 45, 0, 6))
      const x = 50 + stroke * 73
      for (let i = 0; i < (x - 26) / 6; i++) box(25 + i * 6, 30, 5.5, 8, 1, slate, ink)
      solid(x - 13, 34, 26, 28, 8, t)
      box(x - 8, 62, 16, 11, 1, chrome(x - 8, 0, 16, 0), ink)
      box(x - 4, 73, 8, 6, 1, ink)
      if (running) {
        line(
          [
            [x, 79],
            [x, 91]
          ],
          '#fd4c17',
          3
        )
        oval(x, 90, 12, 4, '#ff8b2077')
        for (let i = 0; i < 7; i++)
          line(
            [
              [x, 90],
              [x - 18 + i * 6, 80 + (i % 3) * 3]
            ],
            '#ffbd3a',
            1.4
          )
        oval(x, 90, 4, 2, white)
      }
      hazard(20, 121, 55)
      grille(106, 120, 37)
      solid(172, 70, 28, 74, 10, t)
      consolePanel(171, 59, 29)
      grille(178, 121, 16)
    }
  )
}
