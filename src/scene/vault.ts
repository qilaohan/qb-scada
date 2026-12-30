// 口令只参与派生文件密钥。本地连接另用 IndexedDB 中不可导出的浏览器密钥。
const encoder = new TextEncoder()
const format = 'scada-encrypted-v1'
export const maxFile = 8 * 1024 * 1024
export type Envelope = { format: string; salt: string; data: string }
function encode(bytes: Uint8Array) {
  let str = ''
  for (let i = 0; i < bytes.length; i += 8192)
    str += String.fromCharCode(...bytes.subarray(i, i + 8192))
  return btoa(str)
}
function decode(str: string) {
  if (typeof str !== 'string' || str.length > maxFile) throw Error('图纸格式错误')
  return Uint8Array.from(atob(str), (x) => x.charCodeAt(0))
}
function api() {
  if (!globalThis.crypto?.subtle) throw Error('加密需要 HTTPS 或 localhost，请使用安全连接')
  return crypto.subtle
}
async function encrypt(key: CryptoKey, value: unknown, context: string) {
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const body = await api().encrypt(
    { name: 'AES-GCM', iv, additionalData: encoder.encode(context) },
    key,
    encoder.encode(JSON.stringify(value))
  )
  const out = new Uint8Array(12 + body.byteLength)
  out.set(iv)
  out.set(new Uint8Array(body), 12)
  return encode(out)
}
async function decrypt(key: CryptoKey, data: string, context: string) {
  const bytes = decode(data)
  const body = await api().decrypt(
    { name: 'AES-GCM', iv: bytes.slice(0, 12), additionalData: encoder.encode(context) },
    key,
    bytes.slice(12)
  )
  return JSON.parse(new TextDecoder().decode(body))
}
async function derive(pass: string, salt: Uint8Array<ArrayBuffer>) {
  const material = await api().importKey('raw', encoder.encode(pass), 'PBKDF2', false, [
    'deriveKey'
  ])
  return api().deriveKey(
    { name: 'PBKDF2', salt, iterations: 600000, hash: 'SHA-256' },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  )
}
export async function lockFile(value: unknown, pass: string): Promise<Envelope> {
  if (pass.trim().length < 12) throw Error('请设置至少 12 位的导出口令')
  const salt = crypto.getRandomValues(new Uint8Array(16))
  return {
    format,
    salt: encode(salt),
    data: await encrypt(await derive(pass, salt), value, format)
  }
}
export async function unlockFile(file: Envelope, pass: string) {
  api()
  try {
    const salt = decode(file.salt)
    if (file.format !== format || salt.length !== 16) throw Error()
    return await decrypt(await derive(pass, salt), file.data, format)
  } catch {
    throw Error('口令错误或文件已损坏，请重试')
  }
}
let pending: Promise<CryptoKey> | undefined
async function browserKey() {
  const candidate = await api().generateKey({ name: 'AES-GCM', length: 256 }, false, [
    'encrypt',
    'decrypt'
  ])
  return new Promise<CryptoKey>((resolve, reject) => {
    const req = indexedDB.open('qb-scada-vault', 1)
    const fail = () => reject(Error('无法访问本机密钥库，请检查浏览器存储设置'))
    req.onerror = fail
    req.onblocked = fail
    req.onupgradeneeded = () => req.result.createObjectStore('keys')
    req.onsuccess = () => {
      const db = req.result
      const tx = db.transaction('keys', 'readwrite')
      const store = tx.objectStore('keys')
      const get = store.get('connections')
      get.onsuccess = () => {
        if (!get.result) store.add(candidate, 'connections')
      }
      tx.onabort = fail
      tx.oncomplete = () => resolve(get.result || candidate)
      db.close()
    }
  })
}
function localKey() {
  return (pending ??= browserKey().catch((e) => {
    pending = undefined
    throw e
  }))
}
export async function lockLocal(source: unknown, scope: string) {
  return encrypt(await localKey(), source, 'scada-local:' + scope)
}
export async function unlockLocal(data: string, scope: string) {
  return decrypt(await localKey(), data, 'scada-local:' + scope)
}
