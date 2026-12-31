import { machine } from '../machine.js'
export default function draw(ctx) {
  machine(
    ctx,
    ({
      t,
      solid,
      wheel,
      box,
      oval,
      grad,
      ink,
      white,
      light,
      slate,
      alloy,
      chrome,
      bolts,
      carton,
      stroke,
      device,
      p
    }) => {
      solid(13, 116, 157, 25, 34, ink)
      for (const x of [42, 138]) wheel(x, 139, 15)
      solid(9, 98, 164, 32, 33, t)
      solid(15, 93, 151, 7, 32, alloy)
      solid(37, 88 - stroke * 4, 108, 8, 25, slate)
      for (const x of [41, 93]) carton(x, 52 - stroke * 4, 50, 36, 19)
      box(11, 121, 160, 5, 1, ink)
      for (const x of [18, 135]) {
        box(x, 106, 29, 9, 3, ink)
        box(x + 3, 108, 23, 4, 2, light)
      }
      box(61, 101, 61, 23, 4, slate, ink)
      box(72, 104, 39, 17, 6, ink)
      oval(91, 112, 7, 7, chrome(84, 105, 14, 14), ink)
      oval(91, 112, 5, 5, grad(86, 107, 8, 8, '#25bdec', ink), ink)
      oval(89, 110, 1.5, 1.5, white)
      bolts(65, 105, 53, 15)
      const charge = device.charge === undefined ? p.sample : device.charge
      for (let i = 0; i < 10; i++) box(67 + i * 5, 133, 4, 5, 0.5, i * 10 < charge ? light : slate)
    }
  )
}
