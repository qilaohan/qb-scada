// 膨胀罐
export default function draw({ cyl, dark, t, steel, oval, grad, shade, box, white }) {
  for (const x of [-18, 18]) cyl(x, 0, 0, 4, 15, dark)
  cyl(0, 0, 15, 30, 53, t)
  cyl(0, 0, 40, 32, 4, steel)
  cyl(0, 0, 44, 30, 24, t)
  oval(0, -34, 30, 16, grad(-24, -45, 40, 15, shade(t, 0.55), t, shade(t, -0.32)))
  cyl(0, 0, 82, 5, 9, dark)
  box(-10, -21, 20, 10, 1, white)
}
