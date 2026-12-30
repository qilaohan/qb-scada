// RFC 9535 单值选择子集。解析为字段、下标和比较条件，不执行脚本。
const cache = new Map()
const own = (obj, k) =>
  obj !== null && typeof obj === 'object' && Object.hasOwn(obj, k) ? obj[k] : undefined
function compile(path) {
  if (cache.has(path)) return cache.get(path)
  if (typeof path !== 'string' || !path || path.length > 512)
    throw Error('路径应为 1 到 512 个字符')
  const steps = []
  let rest = path.trim()
  const fail = () => {
    throw Error('路径无效，请检查 ' + rest.slice(0, 26))
  }
  function take(re) {
    const m = re.exec(rest)
    if (!m) return ''
    rest = rest.slice(m[0].length)
    return m[0]
  }
  function literal() {
    const token = take(
      /^(?:"(?:[^"\\\n\r]|\\.)*"|'(?:[^'\\\n\r]|\\.)*'|-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?|true|false|null)/
    )
    if (!token) fail()
    if (token[0] !== "'") return JSON.parse(token)
    return JSON.parse(
      '"' +
        token.slice(1, -1).replace(/\\.|"/g, (x) => (x === "\\'" ? "'" : x === '"' ? '\\"' : x)) +
        '"'
    )
  }
  function field() {
    if (take(/^\[\s*/)) {
      const key = literal()
      if (!(typeof key === 'string' || Number.isSafeInteger(key)) || !take(/^\s*\]/)) fail()
      return key
    }
    const name = take(/^[^\s.[\]()=!<>?@*|&]+/u)
    if (!name) fail()
    return name
  }
  function filter() {
    const paren = take(/^\(\s*/)
    if (!take(/^@/)) fail()
    const keys = []
    while (rest.startsWith('.') || rest.startsWith('[')) {
      if (take(/^\./) && rest.startsWith('[')) fail()
      keys.push(field())
    }
    const op = take(/^\s*(?:==|!=|>=|<=|>|<)\s*/).trim()
    if (!op) fail()
    const expected = literal()
    if (paren && !take(/^\s*\)/)) fail()
    if (!take(/^\s*\]/)) fail()
    return (item) => {
      const actual = keys.reduce(lookup, item)
      if (actual === undefined) return false
      if (op === '==') return actual === expected
      if (op === '!=') return actual !== expected
      if (typeof actual !== typeof expected || !['number', 'string'].includes(typeof actual))
        return false
      return op === '>'
        ? actual > expected
        : op === '<'
          ? actual < expected
          : op === '>='
            ? actual >= expected
            : actual <= expected
    }
  }
  if (!take(/^\$(?=\.|\[|$)/) && !rest.startsWith('[')) steps.push(field())
  while (rest) {
    if (steps.length >= 48) fail()
    if (take(/^\[\s*\?\s*/)) steps.push(filter())
    else {
      if (!rest.startsWith('[') && (!take(/^\./) || rest.startsWith('['))) fail()
      steps.push(field())
    }
  }
  if (cache.size >= 2048) cache.clear()
  cache.set(path, steps)
  return steps
}

function lookup(data, key) {
  if (typeof key !== 'number') return own(data, key)
  if (Array.isArray(data)) return own(data, key < 0 ? data.length + key : key)
}
export function checkPath(path) {
  if (path) compile(path)
}
export function readField(data, path) {
  if (data == null || !path) return
  for (const step of compile(path)) {
    if (typeof step !== 'function') data = lookup(data, step)
    else {
      if (!Array.isArray(data)) return
      let match
      for (const item of data) {
        if (!step(item)) continue
        // 不以不稳定的数组顺序决定设备归属。
        if (match !== undefined) return
        match = item
      }
      data = match
    }
    if (data === undefined) return
  }
  return data
}
