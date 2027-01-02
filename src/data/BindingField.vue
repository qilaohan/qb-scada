<script setup lang="ts">
import { ref, useId } from 'vue'
import { Close, QuestionFilled } from '@element-plus/icons-vue'
const { helpTitle = '组件数据绑定' } = defineProps<{ label: string; helpTitle?: string }>()
const id = useId()
const guide = ref<HTMLDialogElement>()
const sample = `{
  "data": { "temperature": 22, "list": [
    { "deviceId": "100001", "properties": { "num": 18.5 } },
    { "deviceId": "123123", "properties": { "num": 23.8 } }
  ] }
}`
const examples = [
  ['普通属性', '$.data.temperature', '22'],
  ['数组第一项', '$.data.list[0].properties.num', '18.5'],
  ['数组最后一项', '$.data.list[-1].properties.num', '23.8'],
  ['按设备 ID', "$.data.list[?(@.deviceId == '123123')].properties.num", '23.8']
]
</script>
<template>
  <div class="binding-field">
    <span>
      <label :for="id">{{ label }}</label>
      <button
        class="binding-tip"
        type="button"
        :title="helpTitle"
        :aria-label="label + '帮助'"
        aria-haspopup="dialog"
        @click="guide?.showModal()"
      >
        <QuestionFilled />
      </button>
    </span>
    <slot :id="id"></slot>
    <dialog
      ref="guide"
      class="source-dialog binding-guide"
      :aria-labelledby="id + '-title'"
      @close.stop
      @cancel.stop
    >
      <div class="source-head">
        <h2 :id="id + '-title'">{{ helpTitle }}</h2>
        <button type="button" aria-label="关闭帮助" @click="guide?.close()"><Close /></button>
      </div>
      <slot name="help">
        <p>
          在组件的「数据」页选择或新建数据源，测试设备数据或录入示例后，可在联动和事件中选择字段，也可以手填
          JSONPath。多个组件可以共用同一个数据源。
        </p>
        <pre>{{ sample }}</pre>
        <div v-for="[name, path, value] in examples" :key="name" class="path-example">
          <span>{{ name }}</span
          ><code>{{ path }}</code
          ><b>{{ value }}</b>
        </div>
        <p>
          匹配路径从原始报文取值。报文通过筛选后，系统提取数据根路径，组件从这里开始读取。根路径留空时
          $ 表示完整报文，设为 <code>$.data</code> 时，点位应从 <code>$.list</code> 或
          <code>$.temperature</code> 开始。
        </p>
        <p>
          支持单个比较条件
          <code>==、!=、&gt;、&gt;=、&lt;、&lt;=</code
          >。字符串加引号，数字不加引号。只在匹配唯一记录时更新，超时后显示无数据。
        </p>
        <p><strong>华发实时属性示例</strong>　若 data 本身是数组，按 id 读取充电功率</p>
        <code>$.data[?(@.id == '1000000000000000001')].properties.charging_power</code>
        <p>
          <strong>多台设备共用模板</strong>　在「数据」页填写外部设备 ID，数据源的根路径可写
          <code>$.data[?(@.id == '${deviceId}')]</code>。将名称路径设为
          <code>$.name</code>，再到「联动」页给每种效果单独设置属性路径和条件。
        </p>
      </slot>
    </dialog>
  </div>
</template>
