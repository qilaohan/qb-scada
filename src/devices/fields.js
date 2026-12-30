export const number = (label, min, max, unit = '', digits = 1) => ({
  label,
  min,
  max,
  unit,
  digits,
  type: /** @type {const} */ ('number')
})
export const toggle = (label, period = 5) => ({
  label,
  period,
  type: /** @type {const} */ ('boolean')
})
export const choices = (label, ...values) => ({
  label,
  values,
  type: /** @type {const} */ ('string')
})
