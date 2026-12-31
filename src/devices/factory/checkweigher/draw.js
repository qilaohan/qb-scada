import { machine } from '../machine.js'
import { conveyor } from '../transport.js'
export default function draw(ctx) {
  machine(ctx, (m) => {
    const { box, solid, t, ink, alloy, light, carton, stroke, chrome, white, text } = m
    solid(164, 37, 8, 58, 6, alloy)
    conveyor(m)
    solid(143, 25, 49, 32, 9, t)
    box(147, 29, 41, 17, 1, ink)
    text('kg', 180, 37, 9, white)
    text(m.value, 161, 37, 10, light, 'center', 24)
    for (let i = 0; i < 4; i++) box(150 + i * 9, 49, 5, 4, 1, alloy)
    solid(55, 86, 85, 8, 22, alloy)
    carton(63 + stroke * 21, m.flat ? 49 : 46, 50, 37, 19)
    solid(72, 106, 48, 19, 6, ink)
    box(76, 111, 40, 10, 2, chrome(76, 0, 40, 0))
    box(87, 114, 18, 4, 1, light)
  })
}
