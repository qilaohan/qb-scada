<script setup lang="ts">
import { shallowRef, ref } from 'vue'
import {
  ScadaDesigner,
  ScadaRenderer,
  ventilationExample,
  type Drawing,
  type DrawingStorage
} from 'qb-scada'
import 'qb-scada/style.css'

// 演示自定义存储。刷新页面后重置，生产项目可在这里请求业务 API。
const saved = shallowRef<Drawing>({ id: 'ahu', revision: 1, content: ventilationExample() })
const viewing = ref(false)
const storage: DrawingStorage = {
  async load(id) {
    return id === saved.value.id ? saved.value : undefined
  },
  async save(record) {
    if (record.revision !== saved.value.revision) throw Error('请重新加载最新版本')
    saved.value = { ...record, revision: record.revision + 1 }
    return saved.value
  }
}
</script>
<template>
  <main style="display: grid; grid-template-rows: auto minmax(0, 1fr); height: 100dvh">
    <header style="padding: 10px">
      <button @click="viewing = !viewing">{{ viewing ? '编辑图纸' : '运行已保存版本' }}</button>
      {{ saved.content.name }} · v{{ saved.revision }}
    </header>
    <ScadaRenderer v-if="viewing" :drawing="saved.content" />
    <ScadaDesigner
      v-else
      scope="example"
      drawing-id="ahu"
      :storage="storage"
      @back="viewing = true"
    />
  </main>
</template>
