import { machine } from '../machine.js'
export default function draw(ctx) {
  machine(
    ctx,
    ({
      solid,
      box,
      oval,
      t,
      ink,
      alloy,
      slate,
      chrome,
      consolePanel,
      stroke,
      phase,
      carton,
      path,
      line,
      white,
      flat
    }) => {
      solid(13, 136, 177, 13, 17, slate)
      solid(20, 19, 29, 117, 14, t)
      box(38, 24, 8, 106, 0, chrome(38, 0, 8, 0), ink)
      consolePanel(12, 39)
      for (let j = 8; j >= 0; j--) oval(130, 133 + j, 70, flat ? 6 : 16, j === 0 ? alloy : ink)
      solid(77, 125, 93, 7, 20, '#ac7a4e')
      for (let i = 0; i < 3; i++) for (const x of [79, 123]) carton(x, 99 - i * 27, 43, 26, 17)
      const y = 93 - 52 * stroke
      solid(38, y, 22, 32, 9, slate)
      box(52, y - 3, 13, 38, 3, chrome(52, 0, 13, 0), ink)
      path(
        [
          [62, y],
          [78, y + 3],
          [167, y + 3],
          [flat ? 167 : 183, y + (flat ? 3 : -7)],
          [flat ? 167 : 183, y + (flat ? 33 : 23)],
          [167, y + 33],
          [78, y + 33],
          [62, y + 30]
        ],
        '#c9efffc0',
        white,
        0.7
      )
      for (let i = 0; i < 6; i++)
        line(
          [
            [64, y + i * 5],
            [78, y + 3 + i * 5],
            [167, y + 3 + i * 5]
          ],
          '#ffffff99',
          0.8
        )
      box(80 + phase * 81, y + 4, 5, 28, 0, '#ffffffaa')
    }
  )
}
