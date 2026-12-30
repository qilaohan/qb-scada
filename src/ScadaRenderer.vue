<script setup lang="ts">
import { ref, watch } from 'vue'
import { render, type RenderOptions } from './runtime/sdk'
import type { Interaction } from './runtime/runtime'
const props = withDefaults(
  defineProps<{
    drawing: Parameters<typeof render>[1]
    options?: RenderOptions
    flat?: boolean
  }>(),
  { flat: undefined }
)
const emit = defineEmits<{
  ready: []
  action: [event: Interaction]
  status: [missing: number, alarms: number]
  error: [error: unknown]
}>()
const container = ref<HTMLDivElement>()
let instance: Awaited<ReturnType<typeof render>> | undefined
watch(
  [container, () => props.drawing, () => props.options],
  ([root, drawing, options], _, cleanup) => {
    if (!root) return
    const mount = document.createElement('div')
    mount.style.cssText = 'width:100%;height:100%'
    root.replaceChildren(mount)
    let active = true
    cleanup(() => {
      active = false
      instance?.destroy()
      instance = undefined
      mount.remove()
    })
    render(mount, drawing, {
      ...options,
      onAction: (event) => {
        options?.onAction?.(event)
        emit('action', event)
      },
      onStatus: (n, a) => {
        options?.onStatus?.(n, a)
        emit('status', n, a)
      }
    })
      .then((view) => {
        if (!active) {
          view.destroy()
          return
        }
        instance = view
        if (props.flat !== undefined) view.setFlat(props.flat)
        emit('ready')
      })
      .catch((error) => {
        if (active) emit('error', error)
      })
  },
  { immediate: true }
)
watch(
  () => props.flat,
  (flat) => {
    if (flat !== undefined) instance?.setFlat(flat)
  }
)
defineExpose({
  push: (...args: Parameters<NonNullable<typeof instance>['push']>) => instance?.push(...args)
})
</script>
<template>
  <div ref="container" style="width: 100%; height: 100%; min-height: 0; min-width: 0"></div>
</template>
