// 压差开关
export default function draw({ cube, t, steel, cyl, dark, plane, oval, white, device }) {
  cube(-38, -18, 8, 76, 36, 49, t)
  cube(-39, -19, 57, 78, 38, 5, steel)
  for (const x of [-22, 23]) cyl(x, 0, 62, 6, 11, dark)
  plane(0, 18, 34, 'front', () => {
    oval(0, 0, 20, 20, white, dark, 2)
    oval(0, 0, 15, 15, steel, dark)
    oval(0, 0, 6, 6, device.alertState ? '#ee6f38' : t)
  })
}
