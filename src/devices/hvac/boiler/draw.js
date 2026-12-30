// 热水锅炉
export default function draw({ cube, dark, barrel, t, cyl, steel, control }) {
  cube(-52, -22, 0, 104, 44, 6, dark)
  barrel(-48, 0, 35, 88, 31, t)
  cyl(-32, 0, 58, 10, 22, steel)
  cyl(-32, 0, 80, 12, 4, dark)
  barrel(39, 0, 35, 19, 16, dark)
  barrel(55, 0, 35, 5, 12, t)
  cube(-21, 22, 15, 23, 12, 26, steel)
  control(-16, 34, 37)
}
