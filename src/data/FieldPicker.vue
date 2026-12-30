<script setup lang="ts">
import type { Field } from './samples'
import { ref, computed } from 'vue'
const props = defineProps<{ fields: Field[]; title: string }>()
const box = ref<HTMLDialogElement>(),
  search = ref('')
const filtered = computed(() =>
  props.fields.filter((f) =>
    (f.path + ' ' + f.label).toLowerCase().includes(search.value.toLowerCase())
  )
)
let accept: (path: string) => void
function select(path: string) {
  box.value?.close()
  accept(path)
}
defineExpose({
  open(fn: (path: string) => void) {
    accept = fn
    search.value = ''
    box.value?.showModal()
  }
})
</script>
<template>
  <dialog class="source-dialog field-picker" ref="box" aria-label="选择设备属性">
    <div class="source-head"
      ><h2>选择设备属性</h2><button type="button" @click="box?.close()">关闭</button></div
    >
    <p>{{ title }}</p>
    <input
      type="search"
      class="wide-input"
      aria-label="搜索属性"
      placeholder="搜索字段名或路径"
      v-model.trim="search"
    />
    <div class="schema-list">
      <div class="schema-header"><span>属性名称</span><span>当前值</span><span>类型</span></div>
      <button
        type="button"
        v-for="f in filtered"
        :key="f.path"
        :title="f.path"
        :disabled="f.branch || f.path.length > 512"
        :style="{ paddingLeft: f.depth * 14 + 8 + 'px' }"
        @click="select(f.path)"
      >
        <span>{{ f.branch ? '▾ ' : '' }}{{ f.label }}</span
        ><span>{{ f.value }}</span
        ><small>{{ f.type }}</small>
      </button>
      <p v-if="!filtered.length">暂无匹配字段，请在数据页测试设备或录入示例。</p>
      <p v-if="fields.length === 1000">已展示前 1000 项。其余字段可手填路径。</p>
    </div>
  </dialog>
</template>
