# 在独立 Vue 工程验证安装包

从 qb-scada 仓库根目录运行以下命令。示例通过本地 tgz 引用真实发布产物，只使用标准 Vue 插件。

```bash
pnpm pack
cd examples/vue
pnpm install
pnpm dev
```

在页面中修改图纸名称，按 Ctrl + S。页头应显示新名称与递增的版本号。点击「运行已保存版本」，再返回编辑。示例在内存中保存正式版本，刷新页面会重置。执行 `pnpm build` 验证宿主构建。

升级包版本时同步修改该目录 package.json 的 tgz 文件名。如果重新生成同名包，可执行 `pnpm install --force` 更新本地安装。
