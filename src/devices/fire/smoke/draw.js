// 烟感探头
export default function draw({ cyl, steel, dark, white, state }) {
  cyl(0, 0, 12, 42, 15, steel)
  cyl(0, 0, 27, 36, 9, dark)
  cyl(0, 0, 36, 33, 8, white)
  cyl(8, 0, 44, 4, 3, state)
}
