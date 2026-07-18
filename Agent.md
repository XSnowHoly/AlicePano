# Agent 协作说明

## 项目概况

爱丽丝全景图工具（Alice Panorama Tool）是一个 Electron + Vue 3 桌面应用，专注于本地 360° 全景图片预览与导出。

首版功能：

- 打开或拖放 JPG、PNG、WEBP 全景图片。
- Three.js 球面预览，支持拖拽旋转、滚轮缩放、视角重置和全屏。
- 导出当前视角 PNG。
- 导出 2×2、3×3、4×3 总览 PNG 或 ZIP 切图。
- 导出完成后打开文件所在目录。

图片默认只在本机处理，不上传用户素材。项目仅限非商业使用；商业使用必须事先取得版权所有者书面授权，详见 [LICENSE](LICENSE)。

## 技术栈

- Electron：桌面窗口、文件选择、文件保存、ZIP 写入和系统目录操作。
- Vue 3 + Vite：渲染进程与构建。
- Element Plus：按钮、提示、确认框和交互反馈。
- Less：应用样式与响应式规则。
- Three.js：全景球渲染、视角截图。
- Node.js Test Runner：纯逻辑和导出流程测试。
- electron-builder：Windows NSIS 安装包和 GitHub Release 发布。

## 仓库地图

- `src/`：渲染进程代码。
  - `components/`：Vue 界面组件，核心组件为 `PanoramaPreviewPanel.vue`。
  - `platform/`：渲染进程桌面能力适配器。
  - `utils/`：全景角度、宫格计算和导出编排等纯逻辑。
  - `styles.less`：全局 Less 样式。
- `electron/`：主进程和 preload。
  - `main.js`：窗口、IPC、本地文件协议和文件导出。
  - `preload.cjs`：通过 `contextBridge` 暴露最小白名单 API。
  - `panoramaFileUrl.js`：安全本地全景图片协议。
- `tests/panorama/`：全景计算、导出 payload、本地图片协议测试。
- `public/`：前端静态资源，例如 favicon。
- `build/`：electron-builder 资源，例如应用图标。
- `docs/`：设计文档和实施计划。
- `dist/`：构建产物，禁止手工编辑、提交或作为源码修改入口。

## 开发命令

```powershell
npm install
npm run dev       # 启动 Vite 与 Electron 开发模式，自动打开 DevTools
npm test          # 运行全量测试
npm run build     # 构建渲染进程
npm run dist:cn   # 使用国内镜像构建 Windows 安装包
npm run release:cn # 使用国内镜像构建并发布 GitHub Release
```

首次克隆后运行 `npm run setup-hooks`（`npm install` 也会通过 `prepare` 自动执行），注册仓库内 `.githooks`。合并到 `main`、`master` 或 `release` 时，`post-merge` 会根据被合并分支自动升级版本并更新 `CHANGELOG.md`：`feat/*` 为 minor，`fix/*` 为 patch，`breaking/*` 或 BREAKING 标记为 major。脚本只修改版本文件和更新日志，不自动创建提交或标签。

## 分支命名规范

分支名称必须使用功能类型前缀，以便 `post-merge` 自动判断版本升级级别：

- `feature/<描述>` 或 `feat/<描述>`：新功能，合并到主分支后升级 minor 版本。
- `fix/<描述>`、`bugfix/<描述>` 或 `hotfix/<描述>`：问题修复，合并后升级 patch 版本。
- `breaking/<描述>` 或 `major/<描述>`：不兼容变更，合并后升级 major 版本。
- `main`、`master`、`release`：允许触发合并后的自动版本升级。

示例：`feature/add-product-description`。不要使用无法被 hook 识别的通用前缀，例如 `codex/`、`dev/` 或 `work/`。

发布目标为 `XSnowHoly/AlicePano`。发布前应先更新 `package.json` 版本号、运行测试和构建，再创建对应 `vX.Y.Z` 标签。未经用户明确要求，不得执行发布、推送或创建标签。

## 开发规范

- 以仓库文档和现有代码为准；行为变化需同步更新相关文档。
- Vue 组件不得直接导入 `electron/`；桌面能力必须经过 `src/platform/desktop.js` 和 preload 白名单。
- 保持 `contextIsolation: true`、`nodeIntegration: false`，不得向渲染进程暴露原始 Node/Electron 对象。
- 全景计算、导出命名和 IPC 数据转换优先放在可单测的独立模块，不要把复杂业务堆进 Vue 模板。
- 新增或修改全景逻辑时，先补对应 `tests/panorama/` 测试。
- 不要直接修改 `dist/`、`node_modules/` 或其它生成产物。
- 不提交图片素材、密钥、令牌、`.env`、个人数据或本地缓存。
- 普通功能改动不得引入联网上传、账号、自动更新、授权绕过或商业化能力。
- 样式使用 Less；全景界面样式使用 `.panorama-*` 命名空间，优先复用 Element Plus。

## 提交规范

提交信息必须使用“英文类型前缀 + 中文描述”，格式：

```text
<type>: <中文说明>
```

允许的常用类型：

- `feat`：新增功能，例如 `feat: 增加全景图片拖放导入`。
- `fix`：修复问题，例如 `fix: 修复开发模式本地图片读取失败`。
- `docs`：文档变更，例如 `docs: 更新发布流程说明`。
- `build`：构建、依赖或发布配置，例如 `build: 配置 GitHub Release 发布`。
- `test`：测试变更，例如 `test: 增加全景协议回归测试`。
- `refactor`：不改变行为的重构，例如 `refactor: 拆分全景导出逻辑`。

提交前至少运行：

```powershell
npm test
npm run build
git diff --check
```

只有验证通过后，才可在提交说明中声称改动完成。

## 安全与外部操作

- 默认只操作当前仓库目录；访问其它本地路径必须有明确任务依据。
- 不得读取、打印或提交凭据、令牌和私有配置。
- 不得使用强制 push、硬重置或删除远程标签等破坏性 Git 操作。
- 不得在未获明确授权时创建提交、标签、Release、安装包公开发布或推送远程。
- 发布前确认版本号、GitHub 仓库、Release 类型和安装包内容正确。
