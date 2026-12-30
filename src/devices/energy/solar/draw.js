// 光伏板
export default function draw({ cube, dark, solarPanel }) {
  for (const x of [-35, 25]) cube(x, 0, 0, 6, 7, 29, dark)
  solarPanel(29)
}
