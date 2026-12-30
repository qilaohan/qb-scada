// Y型过滤器
export default function draw({ barrel, t, steel, c, P, device, cyl }) {
  barrel(-54, 0, 21, 108, 11, t)
  for (const x of [-52, 43]) barrel(x, 0, 21, 8, 17, steel)

  c.save()
  c.translate(...P(0, 0, 20))
  c.rotate(-1.47)
  barrel(0, 0, 35, 53, 14, device.alertState ? '#da6f31' : t)
  barrel(46, 0, 35, 7, 20, steel)
  c.restore()
  cyl(0, 0, 6, 22, 29, t)
  cyl(0, 0, 33, 24, 5, steel)
}
