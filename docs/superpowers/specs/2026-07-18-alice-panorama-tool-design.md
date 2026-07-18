# 爱丽丝全景图工具设计

## 目标

将 `D:\code\AICharacterPrompt` 中的“360° 全景预览工具”抽离为独立开源桌面应用。中文项目名为“爱丽丝全景图工具”。首版保持原项目的 Electron、Vue 3、Vite、Element Plus、Less 与 Three.js 架构，以复用已验证的技术路径并控制长期维护成本。

## 首版范围

支持以下本地离线能力：

- 选择或拖放 JPG、PNG、WEBP 全景图。
- 以 Three.js 球面渲染等距柱状投影 360° 图片。
- 指针拖拽旋转、滚轮缩放、重置视角、浏览器全屏。
- 导出当前视角 PNG。
- 导出 2×2、3×3、4×3 视角宫格；每种宫格支持总览 PNG 或 ZIP 切图。
- 导出完成后打开输出文件所在目录。

首版不包含 AI、生图、联网、自动更新、账号、历史记录、授权、渠道配置或分析功能。

## 方案选择

采用“最小 Electron 骨架”方案：从原项目仅迁移全景功能和必要的桌面能力，而不是复制完整应用后删除功能，也不为未来多壳运行时提前抽象。

原因：完整复制会留下 AI、授权与渠道配置等无关负担；多壳抽象会扩大首版代码与测试面。最小骨架保留团队熟悉的打包、调试和 WebGL 运行环境，同时让公开仓库不携带原项目业务代码或敏感配置。

## 技术栈与依赖

- Electron：主进程、窗口、IPC、原生文件选择与保存。
- Vue 3 + Vite：渲染进程与构建。
- Element Plus：提示、确认框、按钮等一致交互。
- Less：样式变量、嵌套和响应式规则；全景样式以 `.panorama-*` 为命名空间。
- Three.js：球面贴图、视角渲染与截图。
- archiver：主进程生成 ZIP。
- Node 内置 test runner：纯逻辑单元测试。

## 模块边界

```text
Vue UI + Element Plus
  └─ PanoramaPreviewPanel.vue
       ├─ Three.js viewer：加载、渲染、交互、截图
       ├─ panorama.js：纯视角、方向、宫格计算
       ├─ panoramaExport.js：导出流程与 ZIP payload
       └─ desktop.js：唯一的渲染进程桌面能力入口
            └─ preload.js：contextBridge 白名单
                 └─ main.js：IPC、文件系统、系统 shell
```

`PanoramaPreviewPanel.vue` 不直接访问 Node 或 Electron。它通过 `src/platform/desktop.js` 调用桌面能力；该模块统一检测 API 缺失并提供稳定接口。preload 只暴露选图、路径转 URL、保存 PNG、保存 ZIP、打开所在目录所需方法。`contextIsolation` 保持开启，渲染进程不启用 Node integration。

## 文件与数据流

1. 用户选择或拖入本地图片。
2. 渲染进程取得路径并经预加载 API 转为可用图片 URL。
3. Three.js 将图片作为球内侧纹理；UI 维护 yaw、pitch、zoom。
4. 导出时，临时 WebGL renderer 按预设视角生成 PNG data URL。
5. 总览模式在 Canvas 中组合切图，再调用保存 PNG；ZIP 模式将命名后的 data URL 项交给主进程压缩并保存。
6. 成功后 UI 可请求系统打开该文件所在目录。

## 错误处理

- 文件类型不受支持、图片读取/解码失败、写入 PNG 或 ZIP 失败：使用 `ElMessage.error` 显示明确中文错误。
- 图片不是近似 2:1：用 `ElMessageBox.alert` 提醒等距柱状投影要求，用户确认后继续预览。
- 用户取消选择或保存：IPC 返回 `canceled`，渲染进程无错误提示且不改变当前已加载图片。
- 导出失败：不显示“导出完成”，全屏导出反馈卡保持关闭。

## 测试与验收

自动化测试覆盖：

- 角度限制、角度环绕、水平/垂直 FOV 计算。
- 2×2、3×3、4×3 宫格的数量、方向标签与行列位置。
- ZIP payload 的文件命名与截图参数。
- 未加载图片或未初始化场景时导出跳过。

手工验收覆盖：选图、拖放、旋转、缩放、重置、全屏、当前视角 PNG、三种宫格的总览 PNG 与 ZIP、取消保存、打开输出目录。

## 开源边界

仓库不得复制原项目的 AI 服务地址、密钥、渠道配置、自动更新配置、授权校验、用户数据或非全景功能。发布前添加 README、LICENSE、隐私说明与贡献指南；README 说明图片仅在本机处理。

## 完成标准

Windows 上可通过开发模式启动并完成全部首版手工验收；自动化测试和生产构建均成功。应用仅包含全景工具及其必要依赖，且公开仓库不包含原项目私有配置或数据。
