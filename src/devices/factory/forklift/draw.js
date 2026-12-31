import { machine } from '../machine.js'
export default function draw(ctx) {
  machine(
    ctx,
    ({
      solid,
      wheel,
      box,
      oval,
      ink,
      alloy,
      slate,
      gold,
      chrome,
      stroke,
      line,
      carton,
      path,
      grille,
      t,
      light
    }) => {
      const y = 126 - 46 * stroke
      solid(25, 87, 91, 38, 20, slate)
      path(
        [
          [37, 96],
          [42, 39],
          [96, 39],
          [111, 98]
        ],
        '#77c3dd55',
        ink,
        5
      )
      line(
        [
          [50, 44],
          [45, 87]
        ],
        alloy,
        2
      )
      line(
        [
          [104, 99],
          [96, 77]
        ],
        ink,
        6
      )
      line(
        [
          [86, 80],
          [104, 73]
        ],
        slate,
        5
      )
      line(
        [
          [55, 69],
          [61, 87],
          [78, 87]
        ],
        ink,
        9
      )
      solid(30, 33, 70, 8, 18, t)
      box(41, 23, 11, 10, 3, light, ink)
      solid(13, 94, 104, 39, 19, gold)
      box(17, 117, 97, 10, 1, ink)
      grille(25, 99, 26, 4)
      solid(58, 94, 33, 19, 4, t)
      for (const x of [36, 96]) wheel(x, 135, x === 36 ? 16 : 20)
      solid(121, 25, 13, 113, 9, ink)
      box(124, 27, 6, 105, 1, chrome(124, 0, 6, 0))
      solid(119, y - 22, 20, 28, 6, slate)
      solid(136, y, 64, 6, 9, slate)
      carton(142, y - 35, 48, 35, 14)
    }
  )
}
