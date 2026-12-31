import { machine } from '../machine.js'
export default function draw(ctx) {
  machine(
    ctx,
    ({
      t,
      solid,
      box,
      oval,
      grad,
      chrome,
      ink,
      slate,
      alloy,
      white,
      grille,
      foot,
      bolts,
      consolePanel,
      lamp,
      line,
      flat,
      stroke,
      running
    }) => {
      for (const x of [18, 76, 151]) foot(x, 148, 22)
      solid(10, 129, 170, 16, 28, slate)
      solid(9, 35, 170, 99, 29)
      solid(10, 35, 169, 12, 29, t)
      solid(33, 45, 104, 88, 3, slate)
      for (const x of [36, 86]) {
        solid(x, 47, 48, 84, 2)
        box(x + 4, 53, 40, 54, 4, ink, alloy, 2)
        box(x + 7, 56, 34, 47, 2, grad(x, 54, 30, 50, '#12384c', '#1f6577', '#123347'))
        box(x + 8, 96, 32, 6, 1, slate)
        box(x + 12, 91, 24, 5, 1, alloy)
        const y = 62 + stroke * 9
        box(x + 16, 56, 16, y - 54, 1, t)
        box(x + 19, y, 10, 10, 1, chrome(x + 19, 0, 10, 0))
        box(x + 22, y + 10, 4, 9, 0, white)
        if (running) oval(x + 24, y + 19, 3, 1.7, '#67fff1')
        line(
          [
            [x + 9, 77],
            [x + 20, 59]
          ],
          '#ffffff44',
          4
        )
        box(x + 6, 111, 36, 3, 1, t)
        bolts(x + 4, 50, 40, 77)
      }
      for (const x of [79, 87]) box(x, 72, 4, 26, 2, chrome(x, 0, 4, 0), ink)
      grille(14, 105, 13, 7)
      grille(144, 104, 28, 7)
      consolePanel(144, 58, 28)
      lamp(163, 35)
      box(17, 39, 37, 3, 1, white)
      for (let i = 0; i < 3; i++) box(60 + i * 5, 39, 3, 3, 0, '#6fe9ff')
      if (!flat)
        for (let j = 0; j < 8; j++)
          line(
            [
              [185, 51 + j * 4],
              [201, 41 + j * 4]
            ],
            slate,
            1.5
          )
    }
  )
}
