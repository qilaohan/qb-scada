// 开关图标
export default function draw({ device, on, box, W, H, y, t, oval, white }) {
  const active = device.activeState === undefined ? on : device.activeState
  box(0, 0, W, H, y, active ? t : '#92a3b4')
  oval(active ? W - y : y, y, y - 4, y - 4, white)
}
