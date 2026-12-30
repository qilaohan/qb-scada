<script setup lang="ts">
import type { Params } from './source'
import { Delete, Plus } from '@element-plus/icons-vue'
defineProps<{ label: string; rows: Params }>()
</script>
<template>
  <div class="request-params">
    <div class="source-head"
      ><b>{{ label }}</b
      ><button type="button" class="scada-secondary" @click="rows.push({ name: '', value: '' })"
        ><Plus />添加{{ label }}</button
      ></div
    >
    <div class="row" v-for="(row, i) in rows" :key="i">
      <input
        :aria-label="label + '名称 ' + (i + 1)"
        placeholder="参数名"
        v-model.trim="row.name"
        maxlength="128"
      />
      <input
        :aria-label="label + '值 ' + (i + 1)"
        placeholder="参数值"
        v-model="row.value"
        maxlength="8192"
      />
      <button type="button" title="移除参数" @click="rows.splice(i, 1)"><Delete /></button>
    </div>
  </div>
</template>
