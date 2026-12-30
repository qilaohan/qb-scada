# 参与 qb-scada 开发

## 准备环境

使用 README 标注的 Node 与 pnpm 版本，执行 `pnpm install --frozen-lockfile` 和 `pnpm dev`。在新分支上开发。请保留 lockfile，避免混用其他包管理器的锁文件。

## 如何修改

- **增加设备**　参考 [空调挂机](src/devices/hvac/wallAc/)，在同类目录中增加 `index.js`、`draw.js` 和 `fields.js`。在 [registry.js](src/devices/registry.js) 注册类型。设备类型是文件协议的一部分，已发布的标识应保留兼容读取。
- **增加预设**　通过「我的组件」导出预设，检查图层、点位和命名后放入 `src/presets/`。开发时分别检查平面、立体、运行和停止状态。
- **改变图纸格式**　修改 [scene.ts](src/scene/scene.ts) 的读取与校验，提供历史输入的测试样例。草稿、导入导出、独立 SDK 与 Vue 渲染器共用读取逻辑。
- **调整 AI 能力**　绘图指令、组件校验器、Worker 与 [绘制规范](skills/scada-component/drawing-v2.md) 需要同步更新。用合成数据测试，禁止把密钥、生产地址或用户图纸提交到仓库。

## 提交前验证

运行 `pnpm check`。涉及对外接口、样式或构建时，再执行 `pnpm pack` 并验证 [独立 Vue 示例](examples/vue/README.md)。浏览器验证包括从模板创建图纸、调整设备、预览、保存并刷新、导出后用 SDK 打开。修改数据源时，还需检查切图、退出预览和卸载后的连接释放。

提交 PR 时说明改动目的、复现步骤、验证环境和兼容性影响。界面改动请附截图。提交缺陷时提供浏览器版本、最小操作步骤和脱敏样例。涉及密钥或私有数据的复现请先移除敏感字段。

## 维护版本

更新 `package.json`、[变更记录](CHANGELOG.md) 和 README 示例中的版本号。升级 Meta2d 时核对四个 Worker 入口、几何函数、图元注册和第三方许可证。检查 tgz 内容，分别验证 `dist/`、`sdk/` 及安装后的 Vue 工程。
