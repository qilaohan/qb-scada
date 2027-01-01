import { parse } from 'acorn'
import { componentSpec } from './componentSpec.js'

// 只解释绘图语法的 AST。模型没有 JS 运行时、对象引用、DOM、网络或可调用的宿主函数。
export function compileDrawing(source, registration) {
  if (typeof source !== 'string' || source.length > 16000) throw Error('绘图程序过长')
  const ast = parse(source, { ecmaVersion: 2022, locations: true })
  const layers = []
  const vars = new Map()
  let header = registration && { ...registration, format: 'scada-component/v2' },
    budget = 12000
  function fail(node) {
    throw Error('第 ' + (node?.loc.start.line || 1) + ' 行超出绘图语法或计算上限，请使用 SDK')
  }
  function numeric(n, node) {
    if (!Number.isFinite(n) || Math.abs(n) > 1e6) fail(node)
    return n
  }
  function member(node, name) {
    return (
      node?.type === 'MemberExpression' &&
      !node.computed &&
      node.object.type === 'Identifier' &&
      node.object.name === name &&
      node.property.name
    )
  }
  function number(n) {
    if (!n || --budget < 0) fail(n)
    if (n.type === 'Literal') return numeric(n.value, n)
    if (n.type === 'Identifier') return numeric(vars.get(n.name), n)
    if (member(n, 'Math') === 'PI') return Math.PI
    if (n.type === 'CallExpression' && n.arguments.length === 1) {
      const method = member(n.callee, 'Math')
      if (['cos', 'sin', 'round'].includes(method)) return Math[method](number(n.arguments[0]))
    }
    if (n.type === 'UnaryExpression' && n.operator === '-') return -number(n.argument)
    if (n.type === 'BinaryExpression') {
      const a = number(n.left),
        b = number(n.right)
      switch (n.operator) {
        case '+':
          return numeric(a + b, n)
        case '-':
          return numeric(a - b, n)
        case '*':
          return numeric(a * b, n)
        case '/':
          return numeric(a / b, n)
        case '%':
          return numeric(a % b, n)
      }
    }
    fail(n)
  }
  function block(nodes) {
    const local = []
    for (const node of nodes) {
      if (--budget < 0) fail(node)
      if (node.type === 'EmptyStatement') continue
      if (node.type === 'VariableDeclaration' && node.kind !== 'var') {
        for (const d of node.declarations) {
          if (
            d.id.type !== 'Identifier' ||
            vars.has(d.id.name) ||
            ['g', 'Math'].includes(d.id.name)
          )
            fail(d)
          vars.set(d.id.name, number(d.init))
          local.push(d.id.name)
        }
        continue
      }
      if (node.type === 'ForStatement') {
        const { init, test, update, body } = node
        const decl = init?.declarations?.[0],
          key = decl?.id?.name
        if (
          init?.kind !== 'let' ||
          init.declarations.length !== 1 ||
          !key ||
          vars.has(key) ||
          ['g', 'Math'].includes(key) ||
          test?.type !== 'BinaryExpression' ||
          !['<', '<='].includes(test.operator) ||
          test.left.name !== key ||
          update?.operator !== '++' ||
          update.argument.name !== key
        )
          fail(node)
        const bound = number(test.right)
        for (let i = number(decl.init); test.operator === '<' ? i < bound : i <= bound; i++) {
          if (--budget < 0) fail(node)
          vars.set(key, i)
          block(body.type === 'BlockStatement' ? body.body : [body])
        }
        vars.delete(key)
        continue
      }
      const call = node.expression
      if (node.type !== 'ExpressionStatement' || call.type !== 'CallExpression') fail(node)
      const kind = member(call.callee, 'g')
      if (!kind || call.arguments.length > 25) fail(node)
      const args = call.arguments.map((n) =>
        n.type === 'Literal' && typeof n.value === 'string'
          ? n.value
          : Math.round(number(n) * 1000) / 1000
      )
      if (kind === 'component' && !header && args.length === 4) {
        const [name, profile, width, height] = args
        header = { format: 'scada-component/v2', name, profile, width, height }
      } else {
        if (!header || layers.length >= 120 || kind === 'component') fail(node)
        layers.push([kind, ...args])
      }
    }
    for (const key of local) vars.delete(key)
  }
  block(ast.body)
  return componentSpec({ ...header, layers })
}
