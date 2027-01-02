<script setup lang="ts">
import { computed, ref, shallowRef, onMounted, defineAsyncComponent } from 'vue'
import {
  Setting,
  Plus,
  Upload,
  VideoPlay,
  FolderOpened,
  Delete,
  Back,
  FullScreen,
  EditPen,
  Search
} from '@element-plus/icons-vue'
import { ScadaRenderer, scene, type Scene } from '../src/renderer'
import { createBrowserStorage, type Summary } from '../src/storage'
import { example, waterExample } from '../src/scene/scene'
import { hydronicExample, ventilationExample } from '../src/scene/templates'
import { factoryTemplates } from '../src/scene/factory'
import { unlockFile, maxFile } from '../src/scene/vault'
import { generateUUID } from '../src/id'
import { createOpenAIProvider, listModels, type AIConfig } from '../src/ai'

const ScadaDesigner = defineAsyncComponent(() => import('../src/ScadaDesigner.vue'))
const storage = createBrowserStorage()
const live = ref(false)
const connectionOptions = computed(() => ({ connect: live.value }))
const canConnect = computed(
  () =>
    activeId.value &&
    current.value?.sources?.some((source) => source.type !== '模拟数据' && !source.blocked)
)
const page = ref<'home' | 'edit' | 'view'>('home')
const rows = ref<Summary[]>([])
const query = ref('')
const results = computed(() =>
  rows.value.filter((row) => row.name.toLowerCase().includes(query.value.trim().toLowerCase()))
)
const activeId = ref('')
const current = shallowRef<Scene>()
// 首页只显示封面，打开模板时再创建图纸，避免多个模拟数据源和动画同时运行。
const templates = [
  { name: '中央空调冷站', make: example },
  { name: '给排水与换热系统', make: hydronicExample },
  { name: '新风机系统', make: ventilationExample },
  { name: '循环供水系统', make: waterExample },
  ...factoryTemplates
].map(({ name, make }) => ({
  name,
  make,
  cover: new URL(`./covers/${name}.webp`, import.meta.url).href
}))
const error = ref('')
const busy = ref(false)
const flat = ref(false)
const status = ref('')
const viewer = ref<HTMLElement>()
const picker = ref<HTMLInputElement>()
const editingFile = ref(false)
const passwordBox = ref<HTMLDialogElement>()
const password = ref('')
let pendingFile: Parameters<typeof unlockFile>[0] | undefined
const message = (e: unknown) => (e instanceof Error ? e.message : String(e))
async function task(work: () => Promise<void>) {
  if (busy.value) return
  busy.value = true
  error.value = ''
  try {
    await work()
  } catch (e) {
    error.value = message(e)
  } finally {
    busy.value = false
  }
}
async function home() {
  page.value = 'home'
  activeId.value = ''
  current.value = undefined
  // 读列表时允许立即拖入文件。读取不占用导入、创建等写操作的忙碌状态。
  error.value = ''
  try {
    rows.value = await storage.list()
  } catch (e) {
    error.value = message(e)
  }
}
onMounted(home)
function edit(id: string) {
  activeId.value = id
  page.value = 'edit'
}
async function create(content: Scene) {
  const id = generateUUID()
  await storage.save({ id, revision: 0, content })
  edit(id)
}
function show(drawing: Scene, id = '') {
  live.value = false
  current.value = drawing
  activeId.value = id
  flat.value = !!drawing.paper?.flat
  status.value = ''
  page.value = 'view'
}
async function view(id: string) {
  const doc = await storage.load(id)
  if (!doc) throw Error('找不到图纸，请刷新工作台')
  show(doc.content, id)
}
async function remove(row: Summary) {
  if (!confirm('删除「' + row.name + '」及本地草稿和历史记录？')) return
  await storage.remove(row.id)
  rows.value = await storage.list()
}
function pick(editing: boolean) {
  editingFile.value = editing
  picker.value?.click()
}
async function imported(raw: Scene) {
  const content = scene(raw, true)
  for (const source of content.sources || []) if (source.type !== '模拟数据') source.blocked = true
  if (editingFile.value) await create(content)
  else show(content)
}
async function readFile(file?: File) {
  if (!file) return
  if (file.size > maxFile) throw Error('图纸超过 8 MB')
  const data = JSON.parse(await file.text())
  if (data?.format) {
    pendingFile = data
    passwordBox.value?.showModal()
    return
  }
  await imported(data)
}
function picked() {
  const input = picker.value!
  const file = input.files?.[0]
  input.value = ''
  void task(() => readFile(file))
}
async function decrypt() {
  if (!pendingFile) return
  const data = await unlockFile(pendingFile, password.value)
  passwordBox.value?.close()
  pendingFile = undefined
  password.value = ''
  await imported(data)
}

const aiBox = ref<HTMLDialogElement>()
const defaults: AIConfig = {
  baseURL: '',
  apiKey: '',
  model: '',
  vision: false,
  review: true,
  attempts: 3
}
const settings = ref<AIConfig>({ ...defaults })
const provider = shallowRef<ReturnType<typeof createOpenAIProvider>>()
const aiStatus = ref('')
const models = ref<string[]>([])
const probing = ref(false)
function applyAI(config: AIConfig) {
  settings.value = { ...config }
  provider.value = config.model ? createOpenAIProvider(config) : undefined
}
function restoreAI() {
  try {
    applyAI(JSON.parse(sessionStorage.getItem('qb-scada.ai') || 'null') || defaults)
  } catch {
    applyAI(defaults)
  }
}
restoreAI()
function saveAI(config: AIConfig) {
  try {
    if (config.model) sessionStorage.setItem('qb-scada.ai', JSON.stringify(config))
    else sessionStorage.removeItem('qb-scada.ai')
    applyAI(config)
    aiBox.value?.close()
  } catch {
    aiStatus.value = '无法访问会话存储'
  }
}
async function probe() {
  probing.value = true
  aiStatus.value = ''
  try {
    models.value = await listModels(settings.value)
    aiStatus.value = '已连接，找到 ' + models.value.length + ' 个模型'
  } catch (e) {
    aiStatus.value = message(e) + '。也可以手动输入模型名。'
  } finally {
    probing.value = false
  }
}
function dropFile(event: DragEvent) {
  const file = event.dataTransfer?.files[0]
  editingFile.value = false
  void task(() => readFile(file))
}
function openSettings() {
  restoreAI()
  aiStatus.value = ''
  models.value = []
  aiBox.value?.showModal()
}
</script>
<template>
  <ScadaDesigner v-if="page === 'edit'" :drawing-id="activeId" :ai="provider" @back="home" />
  <section v-else-if="page === 'view' && current" class="qb-run" ref="viewer">
    <header>
      <button @click="home"><Back />工作台</button><strong>{{ current.name }}</strong
      ><span>{{ status }}</span>
      <button v-if="canConnect" @click="live = !live">{{ live ? '断开连接' : '连接数据源' }}</button
      ><button @click="flat = !flat">{{ flat ? '立体视图' : '平面视图' }}</button>
      <button @click="viewer?.requestFullscreen()"><FullScreen />全屏</button>
      <button class="primary" @click="activeId ? edit(activeId) : task(() => create(current!))">
        <EditPen />{{ activeId ? '编辑' : '另存并编辑' }}
      </button>
    </header>
    <ScadaRenderer
      :drawing="current"
      :options="connectionOptions"
      :flat="flat"
      @status="(n, a) => (status = n + ' 个点位暂无数据 · ' + a + ' 个越限')"
      @error="(e) => (status = message(e))"
    />
  </section>
  <div
    v-else
    class="qb-home"
    @dragover.prevent
    @drop.prevent="dropFile"
  >
    <header>
      <div class="wrap bar">
        <svg width="34" height="36" viewBox="0 0 32 32" aria-hidden="true">
          <path fill="#428bfa" d="M16 1 30 9 16 17 2 9Z" />
          <path fill="#265cc6" d="M2 11 15 19V31L2 23Z" />
          <path fill="#0bb9b0" d="M30 11 17 19V31L30 23Z" />
        </svg>
        <b>QB SCADA</b><span>组态工作台</span>
        <button
          @click="openSettings"
        >
          <Setting />AI 设置<i v-if="provider"></i>
        </button>
      </div>
    </header>
    <main class="wrap">
      <div class="heading">
        <div>
          <h1>图纸工作台</h1>
          <p>图纸保存在当前浏览器。拖入 JSON 文件即可查看运行效果。</p>
        </div>
        <div class="actions">
          <button @click="pick(false)"><VideoPlay />查看图纸</button>
          <button @click="pick(true)"><Upload />导入编辑</button>
          <button
            class="primary"
            :disabled="busy"
            @click="task(() => create({ version: 1, name: '未命名图纸', pens: [] }))"
          >
            <Plus />新建图纸
          </button>
          <input hidden ref="picker" type="file" accept=".json,application/json" @change="picked" />
        </div>
      </div>
      <p v-if="error" role="alert">{{ error }}</p>
      <h2>从模板开始</h2>
      <div class="templates">
        <article v-for="item in templates" :key="item.name">
          <button class="cover" :aria-label="'预览' + item.name" @click="show(item.make())">
            <img :src="item.cover" alt="" decoding="async" draggable="false" />
            <span><VideoPlay />预览</span>
          </button>
          <div class="caption">
            <strong>{{ item.name }}</strong
            ><button :disabled="busy" @click="task(() => create(item.make()))">使用模板</button>
          </div>
        </article>
      </div>
      <div class="rowsTitle">
        <h2>
          本地图纸 <small>{{ rows.length }}</small>
        </h2>
        <label v-if="rows.length"><Search /><input placeholder="搜索图纸" v-model="query" /></label>
      </div>
      <section class="records">
        <div v-if="!results.length" class="empty">
          <FolderOpened />{{
            rows.length ? '没有匹配的图纸' : '新建、导入或使用模板后，图纸会显示在这里'
          }}
        </div>
        <div class="record" v-for="row in results" :key="row.id">
          <button class="name" @click="edit(row.id)">{{ row.name }}</button
          ><span>{{ row.count }} 个图元</span
          ><time>{{ new Date(row.updated).toLocaleString() }}</time>
          <button @click="task(() => view(row.id))"><VideoPlay />运行</button>
          <button @click="edit(row.id)"><EditPen />编辑</button>
          <button title="删除" @click="task(() => remove(row))"><Delete /></button>
        </div>
      </section>
    </main>
    <dialog ref="passwordBox" @close="password = ''">
      <form @submit.prevent="task(decrypt)">
        <h2>加密图纸</h2>
        <label
          >图纸口令<input type="password" autocomplete="off" required v-model="password"
        /></label>
        <p role="alert">{{ error }}</p>
        <div class="actions">
          <button type="button" @click="passwordBox?.close()">取消</button
          ><button class="primary">打开</button>
        </div>
      </form>
    </dialog>
    <dialog ref="aiBox">
      <form @submit.prevent="saveAI(settings)">
        <h2>AI 组件生成</h2>
        <p>
          使用兼容 Chat Completions
          的接口。配置仅保留在当前标签页会话中，生成时会向该服务发送描述和所选图片。
        </p>
        <label
          >服务地址<input
            required
            v-model.trim="settings.baseURL"
            type="url"
            placeholder="https://example.com/v1"
        /></label>
        <label
          >API Key<input
            v-model.trim="settings.apiKey"
            type="password"
            autocomplete="off"
            placeholder="本地服务可留空"
        /></label>
        <label
          >模型名称
          <div class="actions">
            <input
              required
              v-model.trim="settings.model"
              list="models"
              placeholder="输入模型 ID"
            /><button type="button" :disabled="probing" @click="probe">
              {{ probing ? '连接中…' : '测试并获取模型' }}
            </button>
          </div></label
        >
        <datalist id="models">
          <option v-for="model in models" :key="model" :value="model"></option>
        </datalist>
        <div class="actions">
          <label><input type="checkbox" v-model="settings.vision" />支持图片</label
          ><label><input type="checkbox" v-model="settings.review" />AI 复核</label
          ><label
            >最多
            <input type="number" min="1" max="3" v-model.number="settings.attempts" required />
            轮</label
          >
        </div>
        <p role="status">{{ aiStatus }}</p>
        <div class="actions">
          <button type="button" @click="saveAI(defaults)">清除配置</button
          ><button type="button" @click="aiBox?.close()">取消</button
          ><button class="primary">保存配置</button>
        </div>
      </form>
    </dialog>
  </div>
</template>
