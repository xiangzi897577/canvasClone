# 01Agent Canvas Clone

> 使用 **Next.js + Tailwind CSS + TypeScript/TSX + LeaferJS** 复刻 01Agent 产品中的 Canvas 页面。  
> 当前阶段使用本地 mock 数据，目标是在 3 天内完成页面骨架、核心画布编辑能力、XML 海报解析渲染与基础验收闭环。

---

## 1. 项目目标

本项目不是单纯复刻一张静态页面截图，而是要搭建一个可继续扩展的设计画布工作台。

核心目标包括：

- 复刻 01Agent Canvas 页面结构与视觉布局。
- 使用 LeaferJS 实现可编辑画布。
- 支持元素创建、选择、拖拽、缩放、旋转、层级调整、多选和编组。
- 支持通过 XML 描述一个平面设计海报，并解析渲染为可编辑画布元素。
- 使用 mock 数据打通页面、画布、图层、属性、右侧 Agent 面板实时监测之间的交互链路。
- 为后续复杂 XML 解析、属性编辑、素材辅助、导出能力、历史记录、协同能力预留结构。

---

## 2. 页面范围

参考 01Agent Canvas 页面，首期需要覆盖以下模块：

| 区域 | 说明 |
|---|---|
| 顶部栏 | 项目名称、分享、导出按钮 |
| 中间画布区 | 空状态、缩放控制、底部工具条、LeaferJS 画布容器 |
| 右侧 Agent 面板 | 品牌标题、创作引导、输入框、附件/语言/麦克风/发送入口、画布实时监测 |
| 最右侧工具栏 | 评论、图片、图形、文字、线条、图层、快捷键、帮助入口 |
| 图层/属性能力 | 用于控制元素层级、元素属性、编组和解组 |

> 当前版本明确不实现完整左侧业务导航栏。即使参考截图中存在左侧窄栏，也应取消该区域，把首屏空间优先留给 CanvasWorkspace、CanvasStage、ZoomControl、CanvasToolbar、RightAgentPanel、RightToolRail 和 TopBar。

---

## 3. 技术栈

| 类型 | 技术 |
|---|---|
| 前端框架 | Next.js |
| 语言 | TypeScript / TSX |
| 样式 | Tailwind CSS |
| 画布引擎 | LeaferJS |
| 状态管理 | Zustand 或 React Context |
| 数据来源 | 本地 mock 数据 |
| XML 解析 | DOMParser |
| 图标 | lucide-react 或本地 SVG icon |

---

## 4. 推荐项目结构

```txt
src/
  app/
    canvas/
      page.tsx
      layout.tsx
  components/
    canvas/
      CanvasStage.tsx
      CanvasViewport.tsx
      CanvasToolbar.tsx
      EmptyCanvasState.tsx
      ZoomControl.tsx
      LayerPanel.tsx
      PropertyPanel.tsx
    layout/
      TopBar.tsx
      RightAgentPanel.tsx
      RightToolRail.tsx
    ui/
      Button.tsx
      IconButton.tsx
      FloatingPanel.tsx
      Tooltip.tsx
  features/
    canvas/
      canvas.types.ts
      canvas.constants.ts
      canvas.store.ts
      canvas.commands.ts
      canvas.hotkeys.ts
      leafer/
        createLeaferApp.ts
        elementFactory.ts
        selectionManager.ts
        transformManager.ts
        layerManager.ts
        groupManager.ts
        viewportManager.ts
        xmlRenderer.ts
        xmlSchema.ts
  mocks/
    canvas.mock.ts
    posterXml.mock.ts
    agent.mock.ts
  styles/
    globals.css
```

目录原则：

- `app/canvas` 只负责页面入口和路由级组装。
- `components/layout` 负责页面框架 UI。
- `components/canvas` 负责画布周边交互 UI。
- `features/canvas` 负责画布状态、命令、类型和核心逻辑。
- `features/canvas/leafer` 负责 LeaferJS 封装，不要把复杂画布逻辑直接写进 React 组件。
- `mocks` 负责 mock 数据，后续切换接口时从这里替换。

---

## 5. 本地启动

### 5.1 安装依赖

```bash
pnpm install
```

如项目使用 npm 或 yarn，可改用：

```bash
npm install
# 或
 yarn install
```

### 5.2 启动开发环境

```bash
pnpm dev
```

默认访问：

```txt
http://localhost:3000/canvas
```

### 5.3 构建

```bash
pnpm build
```

### 5.4 代码检查

```bash
pnpm lint
```

---

## 6. 3 天开发节奏

### Day 1：页面骨架与 LeaferJS 基础画布

重点完成：

- Canvas 页面整体布局，不包含完整左侧业务导航栏。
- 顶部栏、右侧 Agent 面板、最右工具栏、底部工具条。
- LeaferJS 初始化与销毁。
- 画布缩放、平移、空状态。
- mock 元素基础渲染。
- 单选和拖拽移动的最小闭环。
- 右侧 Agent 面板实时展示画布动态变化，例如元素数量、当前工具、缩放、选中元素。

### Day 2：多选、层级、编组、变换

重点完成：

- 单选、多选、框选。
- 元素拖拽、缩放、旋转。
- 图层列表与画布层级同步。
- 置顶、置底、上移一层、下移一层。
- 多选编组、解组。
- 快捷键和状态同步。

### Day 3：XML 海报解析渲染与复杂场景验收

重点完成：

- XML Schema 设计。
- XML 解析为统一 `CanvasElement` 数据结构。
- XML 渲染为 LeaferJS 可编辑对象。
- 复杂海报 mock 示例，支持更高复杂度的嵌套结构、属性、图层和素材引用。
- XML 渲染后的选择、移动、旋转、缩放、层级调整和编组验证。
- 右侧面板实时监测 XML 渲染后的元素、选中状态、属性变化和交互状态。
- 日志、验收、代码清理和文档补齐。

详细计划见：[`PROJECT_PLAN.md`](./PROJECT_PLAN.md)

---

## 7. 核心画布能力清单

必须实现或预留清晰接口：

- [ ] 画布初始化与销毁
- [ ] 画布缩放
- [ ] 画布平移
- [ ] 元素单选
- [ ] 元素多选
- [ ] 框选
- [ ] 元素拖拽移动
- [ ] 元素缩放
- [ ] 元素旋转
- [ ] 元素锁定 / 解锁
- [ ] 元素显示 / 隐藏
- [ ] 图层列表
- [ ] 置顶 / 置底 / 上移 / 下移
- [ ] 多选编组
- [ ] 解组
- [ ] 属性面板调控
- [ ] 右侧实时监测画布状态
- [ ] XML 解析
- [ ] XML 渲染
- [ ] XML 元素可编辑
- [ ] mock 海报渲染验收
- [ ] 导出能力接口预留

---

## 8. XML 海报示例

```xml
<poster id="summer-sale" width="1080" height="1350" background="#F7E9D2">
  <rect id="bg-card" x="80" y="100" width="920" height="1150" radius="48" fill="#FFFFFF" />
  <image id="product" x="190" y="220" width="700" height="520" src="/mock/product.png" fit="contain" />
  <text id="title" x="140" y="820" width="800" height="120" fontSize="72" fontWeight="700" color="#111111" align="center">
    Summer Sale
  </text>
  <text id="subtitle" x="180" y="940" width="720" height="70" fontSize="32" color="#666666" align="center">
    Up to 50% off selected items
  </text>
  <rect id="cta-bg" x="340" y="1060" width="400" height="96" radius="48" fill="#111111" />
  <text id="cta-text" x="340" y="1084" width="400" height="48" fontSize="30" fontWeight="600" color="#FFFFFF" align="center">
    Shop Now
  </text>
</poster>
```

要求：XML 渲染结果必须拆成可编辑元素，不允许直接转成图片贴到画布上。

---

## 9. 开发约束

开发时必须遵守：

- 页面组件只负责 UI 组合，不承载复杂画布逻辑。
- LeaferJS 初始化、元素创建、事件绑定、选择、变换、层级、编组、XML 渲染必须模块化。
- 所有画布元素必须进入统一数据模型。
- 不允许大量使用 `any`。
- 不允许把 mock 数据写散在组件内部。
- 不允许只做静态样式占位来冒充画布能力。
- 不允许实现完整左侧业务导航栏；相关空间应优先服务画布。
- 右侧面板可以承载 mock 素材或数据列表，但优先级低于画布解析渲染、交互、属性编辑和实时状态监测。
- XML 渲染出的元素必须能继续编辑。
- 每天开发结束后必须更新 `DAILY_LOG.md`。

详细约束见：[`AGENT.md`](./AGENT.md)

---

## 10. 开发日志

所有开发进度统一记录在：[`DAILY_LOG.md`](./DAILY_LOG.md)

每天至少记录：

- 当天目标
- 修改文件
- 完成内容
- 未完成内容
- 问题与风险
- 验收结果
- 下一步计划

---

## 11. 验收标准

### UI 验收

- 页面整体结构接近 01Agent Canvas 目标截图。
- 顶部栏、右侧 Agent 面板、最右工具栏、画布底部工具条完整。
- 不出现完整左侧业务导航栏。
- 空状态、缩放控件、按钮 hover/active 状态基本可用。

### 画布验收

- LeaferJS 正常初始化、销毁，不重复挂载。
- mock 元素可以渲染到画布。
- 元素可以选择、拖拽、缩放、旋转。
- 支持多选和框选。
- 支持图层顺序调整。
- 支持编组和解组。
- React store、图层面板、画布对象之间状态一致。
- 右侧 Agent 面板能实时反映画布元素、选中、工具、缩放等动态变化。

### XML 验收

- 能解析 XML 海报结构。
- 能把 XML 节点转换成统一画布元素。
- 能把 XML 元素渲染为 LeaferJS 对象。
- 渲染后的 XML 元素可以继续选择、移动、旋转、缩放、调整层级。

---

## 12. 后续扩展方向

首期完成后，可继续扩展：

- 导出 PNG / JPEG / SVG / JSON / XML。
- 撤销 / 重做历史记录。
- 智能对齐线、吸附、网格。
- 素材库与图片上传。
- 右侧 Agent 通过 prompt 生成 XML 海报。
- 右侧面板接入更完整的画布状态监测、属性编辑和 XML 结构预览。
- 多画板管理。
- 协同评论与批注。
- 云端保存与项目列表。

---

## 13. 相关文档

- [`PROJECT_PLAN.md`](./PROJECT_PLAN.md)：三天项目计划、功能拆解、验收标准。
- [`AGENT.md`](./AGENT.md)：Codex / AI 编程助手 / 开发者约束。
- [`DAILY_LOG.md`](./DAILY_LOG.md)：每日开发日志。
- `README.md`：项目入口说明和快速启动说明。
