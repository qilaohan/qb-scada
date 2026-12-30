// 喷淋头
export default function draw({ cyl, steel, dark, path, t }) {
  cyl(0, 0, 59, 15, 18, steel)
  for (let j = 0; j < 4; j++) cyl(0, 0, 61 + j * 4, 16, 1, dark)
  cyl(0, 0, 53, 28, 7, steel)
  path(
    [
      [-17, -16],
      [-17, 0],
      [0, 10],
      [17, 0],
      [17, -16]
    ],
    null,
    dark,
    5
  )
  cyl(0, 0, 28, 5, 23, t)
  cyl(0, 0, 22, 20, 4, '#d9a759')
}
