<script setup lang="ts">
import { shallowRef, ref, watch, computed } from 'vue'
import Designer from './editor/Designer.vue'
import type { Scene } from './scene/scene'
import type { Interaction } from './runtime/runtime'
import type { LibraryApi } from './studio/library'
import type { ScadaAIProvider } from './ai-types'
import {
  createBrowserStorage,
  createBrowserLibrary,
  sealConnections,
  type DrawingStorage,
  type Drawing,
  type Snapshot
} from './storage'

const props = withDefaults(
  defineProps<{
    drawingId?: string
    scope?: string
    initial?: Scene
    storage?: DrawingStorage
    componentLibrary?: LibraryApi
    ai?: ScadaAIProvider
  }>(),
  { drawingId: 'default', scope: 'qb-scada' }
)
const emit = defineEmits<{
  back: []
  save: [drawing: Drawing]
  action: [event: Interaction]
  error: [error: unknown]
}>()
const designer = ref<InstanceType<typeof Designer>>()
const error = ref('')
const local = computed(() => createBrowserStorage(props.scope))
const library = computed(() => props.componentLibrary ?? createBrowserLibrary(props.scope))
const session = shallowRef<{
  key: string
  initial?: Scene
  revision: number
  persist: (data: Scene) => Promise<void>
  history: () => Promise<Snapshot[]>
}>()

watch(
  () => [props.scope, props.drawingId, props.storage, props.initial] as const,
  async ([scope, id, storage, initial], _, cleanup) => {
    let active = true
    cleanup(() => {
      active = false
    })
    session.value = undefined
    error.value = ''
    const key = encodeURIComponent(scope) + ':drawing:' + id
    const browser = local.value
    const adapter = storage ?? browser
    try {
      const record = await adapter.load(id)
      const content = record?.content ?? initial
      const prepared = content ? await sealConnections(content, key) : undefined
      if (!active) return
      let revision = record?.revision ?? 0
      session.value = {
        key,
        initial: prepared,
        revision,
        history: () => browser.history(id),
        async persist(data) {
          const saved = await adapter.save({ id, revision, content: data })
          revision = saved.revision
          if (active && session.value) {
            session.value = { ...session.value, revision }
            emit('save', saved)
          }
        }
      }
    } catch (e) {
      if (!active) return
      error.value = e instanceof Error ? e.message : '读取图纸失败'
      emit('error', e)
    }
  },
  { immediate: true }
)
defineExpose({ save: () => designer.value?.save(), exportFile: () => designer.value?.download() })
</script>
<template>
  <Designer
    v-if="session"
    ref="designer"
    :key="session.key"
    :storage-key="session.key"
    :initial="session.initial"
    :revision="session.revision"
    :persist="session.persist"
    :local="!storage"
    :history-loader="session.history"
    :generate="ai"
    :library-api="library"
    @error="emit('error', $event)"
    @action="emit('action', $event)"
    @back="emit('back')"
  />
  <div v-else-if="error" role="alert">{{ error }} <button @click="emit('back')">返回</button></div>
  <div v-else role="status">正在打开图纸…</div>
</template>
