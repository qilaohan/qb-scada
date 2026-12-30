<script setup lang="ts">
import type { Envelope } from './vault'
import type { Scene } from './scene'
import { ref, shallowRef } from 'vue'
import { lockFile, unlockFile, maxFile } from './vault'
const props = defineProps<{ snapshot: () => Scene; load: (raw: Scene) => Promise<void> }>()
const box = ref<HTMLDialogElement>(),
  file = shallowRef<Envelope>(),
  pass = ref(''),
  repeat = ref(''),
  busy = ref(false),
  error = ref('')
function cancel() {
  if (busy.value) return
  box.value?.close()
  pass.value = repeat.value = error.value = ''
  file.value = undefined
}
function show(data?: Envelope) {
  file.value = data
  box.value?.showModal()
}
function save(data: unknown, name: string) {
  const blob = new Blob([JSON.stringify(data)], { type: 'application/json' })
  if (blob.size > maxFile) throw Error('图纸超过 8 MB，请减少图元或请求内容')
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = name + '.json'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 5000)
}
async function submit() {
  if (busy.value) return
  busy.value = true
  try {
    if (file.value) await props.load(await unlockFile(file.value, pass.value))
    else {
      if (pass.value !== repeat.value) throw Error('两次口令不一致')
      const data = props.snapshot()
      save(await lockFile(data, pass.value), data.name + '.scada')
    }
    busy.value = false
    cancel()
  } catch (e) {
    error.value = (e as Error).message
  } finally {
    busy.value = false
  }
}
defineExpose({ show, save })
</script>
<template>
  <dialog ref="box" class="source-dialog" aria-labelledby="transfer-title" @cancel.prevent="cancel">
    <form @submit.prevent="submit">
      <h2 id="transfer-title">{{ file ? '解密图纸' : '加密导出图纸' }}</h2>
      <p>{{
        file
          ? '输入导出时设置的口令。外部连接需检查后再启用。'
          : '完整图纸和连接参数将一起加密。请单独保管口令，丢失后无法恢复。'
      }}</p>
      <label
        >图纸口令<input
          required
          type="password"
          maxlength="256"
          v-model="pass"
          :autocomplete="file ? 'current-password' : 'new-password'"
          :placeholder="file ? '输入口令' : '至少 12 位'"
      /></label>
      <label v-if="!file"
        >确认口令<input
          required
          type="password"
          maxlength="256"
          autocomplete="new-password"
          v-model="repeat"
      /></label>
      <p role="alert" v-if="error">{{ error }}</p>
      <div class="row"
        ><button :disabled="busy" type="button" @click="cancel">取消</button>
        <button :disabled="busy" class="primary">{{
          busy ? '处理中…' : file ? '解密并导入' : '加密导出'
        }}</button></div
      >
    </form>
  </dialog>
</template>
