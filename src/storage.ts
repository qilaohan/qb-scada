import type { Scene } from './scene/scene'
import type { LibraryApi } from './studio/library'
import { lockLocal, unlockLocal } from './scene/vault'
import { scene } from './scene/scene'
import { sourceConfig } from './data/source'

export interface Drawing {
  id: string
  revision: number
  content: Scene
}

export interface DrawingStorage {
  load(id: string): Promise<Drawing | undefined>
  save(drawing: Drawing): Promise<Drawing>
}

export type Summary = { id: string; name: string; updated: number; count: number }
export type Snapshot = { data: Scene; time: string }
type LocalDrawing = Drawing & { history: Snapshot[] }
type Library = { content: string; revision: number }
const tables = ['drawings', 'summaries', 'library', 'drafts']
let database: Promise<IDBDatabase> | undefined

function connect() {
  if (!database)
    database = new Promise<IDBDatabase>((resolve, reject) => {
      const req = indexedDB.open('qb-scada', 1)
      req.onupgradeneeded = () => tables.forEach((table) => req.result.createObjectStore(table))
      req.onerror = () => reject(req.error)
      req.onsuccess = () => {
        req.result.onversionchange = () => {
          req.result.close()
          database = undefined
        }
        resolve(req.result)
      }
    }).catch((error) => {
      database = undefined
      throw error
    })
  return database
}

async function get<T>(table: string, key?: string): Promise<T> {
  const store = (await connect()).transaction(table).objectStore(table)
  return new Promise((resolve, reject) => {
    const req = key === undefined ? store.getAll() : store.get(key)
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

// 在同一次读写事务中比较版本、更新正文和列表，避免两个标签页相互覆盖。
async function update<T>(
  stores: string[],
  key: string,
  change: (tx: IDBTransaction, previous: T | undefined) => void
) {
  const tx = (await connect()).transaction(stores, 'readwrite')
  return new Promise<void>((resolve, reject) => {
    const req = tx.objectStore(stores[0]).get(key)
    req.onsuccess = () => {
      try {
        change(tx, req.result)
      } catch (error) {
        tx.abort()
        reject(error)
      }
    }
    tx.oncomplete = () => resolve()
    tx.onabort = () => reject(tx.error || Error('浏览器存储写入失败'))
  })
}

function checkRevision(current: number | undefined, expected: number) {
  if ((current ?? 0) !== expected) throw Error('记录已被修改或删除，请先导出当前内容再重新打开')
}

export async function sealConnections(content: Scene, key: string) {
  const snapshot = scene(content, true)
  for (const source of snapshot.sources || []) {
    if (source.type !== '模拟数据') source.sealed = await lockLocal(source, key)
  }
  return scene(snapshot)
}

export function createBrowserStorage(scope = 'qb-scada') {
  const prefix = encodeURIComponent(scope) + ':drawing:'
  const key = (id: string) => prefix + id
  return {
    async load(id: string): Promise<Drawing | undefined> {
      const row = await get<LocalDrawing | undefined>('drawings', key(id))
      if (!row) return
      const content = scene(row.content)
      for (const [i, source] of content.sources!.entries()) {
        if (!source.sealed) continue
        const restored = sourceConfig(await unlockLocal(source.sealed, key(id)), true)
        if (restored.id !== source.id) throw Error('本机连接与图纸不匹配')
        content.sources![i] = restored
      }
      return { id, revision: row.revision, content }
    },
    async save(drawing: Drawing): Promise<Drawing> {
      const { id, revision } = drawing
      const content = await sealConnections(drawing.content, key(id))
      await update<LocalDrawing>(['drawings', 'summaries'], key(id), (tx, prev) => {
        checkRevision(prev?.revision, revision)
        const history = prev
          ? [{ data: prev.content, time: new Date().toLocaleString() }, ...prev.history].slice(0, 5)
          : []
        tx.objectStore('drawings').put({ id, revision: revision + 1, content, history }, key(id))
        tx.objectStore('summaries').put(
          { id, name: content.name, updated: Date.now(), count: content.pens.length, scope },
          key(id)
        )
      })
      return { ...drawing, revision: revision + 1 }
    },
    async list(): Promise<Summary[]> {
      const rows = await get<(Summary & { scope: string })[]>('summaries')
      return rows.filter((row) => row.scope === scope).sort((a, b) => b.updated - a.updated)
    },
    async remove(id: string) {
      await update(['drawings', 'summaries', 'drafts'], key(id), (tx) => {
        for (const table of ['drawings', 'summaries', 'drafts'])
          tx.objectStore(table).delete(key(id))
      })
    },
    async history(id: string) {
      return (await get<LocalDrawing | undefined>('drawings', key(id)))?.history ?? []
    }
  }
}

export function createBrowserLibrary(scope: string): LibraryApi {
  return {
    async get() {
      return (await get<Library | undefined>('library', scope)) ?? { revision: 0, content: '[]' }
    },
    async save(data) {
      const revision = data.revision + 1
      await update<Library>(['library'], scope, (tx, old) => {
        checkRevision(old?.revision, data.revision)
        tx.objectStore('library').put({ ...data, revision }, scope)
      })
      return revision
    }
  }
}

export type Draft = Scene & { baseRevision: number }
export const drafts = {
  read: (key: string) => get<Draft | undefined>('drafts', key),
  write: (key: string, data?: Draft) =>
    update(['drafts'], key, (tx) => {
      const store = tx.objectStore('drafts')
      if (data) store.put(JSON.parse(JSON.stringify(data)), key)
      else store.delete(key)
    })
}
