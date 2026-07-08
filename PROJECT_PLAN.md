# PROJECT_PLAN.md

# 01Agent Canvas 页面复刻项目计划

> 项目目标：在现有项目文件夹中复刻 01Agent 产品的 Canvas 页面。数据全部使用 mock，技术栈使用 **Next.js + Tailwind CSS + TypeScript/TSX**，画布引擎使用 **LeaferJS**。项目周期为 **3 天**，优先完成画布核心能力、右侧实时监测、复杂 XML 解析渲染与属性编辑，再补齐右侧创作助手、工具栏和导出等页面体验。

---

## 1. 项目背景

本项目需要复刻 01Agent 的 Canvas 工作台页面，页面形态参考当前截图：

- 中间为大面积画布工作区，支持缩放、选择、拖拽、空状态、底部工具条、画布快捷操作。
- 右侧为创作助手面板，包含顶部品牌标题、历史/新增按钮、中间创作引导区、底部输入框。
- 最右侧为垂直工具栏，支持评论、图片、图形、文字、线条/画笔、图层等能力入口。
- 顶部栏包含项目名称、分享、导出等操作。

本次复刻重点不只是静态 UI，而是要形成一个可扩展的设计画布系统，后续能够承载复杂海报、复杂 XML 页面代码解析渲染、元素精细调控、多选、编组、层级管理、旋转、缩放、平移等真实编辑行为。当前需求明确取消完整左侧业务导航栏，优先把空间留给 CanvasWorkspace、CanvasStage、ZoomControl、CanvasToolbar、RightAgentPanel、RightToolRail 和 TopBar。

---

## 2. 总体目标

### 2.1 页面复刻目标

完成一个高度接近 01Agent Canvas 的前端页面，包括：

1. 顶部栏：项目名称、分享按钮、导出按钮、导出下拉态预留。
2. 不实现完整左侧业务导航栏：如果参考截图中存在左侧窄栏，Day 1 直接取消该区域。
3. 中间 Canvas 区：
   - 空状态展示。
   - 顶部缩放控制。
   - 底部浮动工具条。
   - 画布初始化、视口控制、缩放、平移。
4. 右侧 Agent 面板：
   - 品牌标题。
   - 中间创作助手引导。
   - 底部输入框、附件、语言/地球、麦克风、发送按钮。
   - 实时监测画布元素、当前工具、缩放、平移、选中元素和后续 XML 渲染状态。
5. 最右侧垂直工具栏：评论、图片、图形、文字、画笔、图层、键盘、帮助等。

### 2.2 画布能力目标

画布不是单纯展示容器，需要具备以下核心编辑能力：

1. **元素创建**：文本、图片、矩形、圆形、线条、容器、海报画板。
2. **元素选择**：单选、多选、框选、取消选择。
3. **元素变换**：拖拽平移、缩放、旋转、锁定宽高比。
4. **元素层级**：上移一层、下移一层、置顶、置底、图层列表同步。
5. **元素编组**：多选后组合为 Group，支持解组。
6. **元素属性调控**：位置、尺寸、旋转角度、不透明度、填充、描边、字体、字号、对齐等。
7. **视口操作**：缩放、平移、适配画布、重置视图。
8. **XML 渲染**：用 XML 描述一个平面设计海报，解析后在 LeaferJS 画布中渲染为可编辑元素。
9. **状态同步**：画布对象、图层面板、属性面板、右侧 Agent 实时监测、mock 数据之间保持一致。
10. **导出预留**：支持后续导出 PNG/JPEG/SVG/JSON/XML 的接口设计。

---

## 3. 技术栈

| 模块 | 技术 | 说明 |
|---|---|---|
| 前端框架 | Next.js | 使用 App Router，页面组件化开发 |
| 语言 | TypeScript / TSX | 严格类型，核心数据结构必须定义 type/interface |
| 样式 | Tailwind CSS | 复刻 UI，优先使用 utility class，必要时抽象组件样式 |
| 画布引擎 | LeaferJS | 负责画布渲染、元素交互、变换、层级管理 |
| 状态管理 | Zustand 或 React Context | 轻量管理画布状态、选中状态、面板状态 |
| Mock 数据 | 本地 mock 文件 | 不接真实接口，先保证交互闭环 |
| 图标 | lucide-react 或本地 icon | 保持线性图标风格，与截图一致 |
| 代码格式 | ESLint / Prettier | 统一风格，避免临时堆代码 |

---

## 4. 目录结构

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
      ZoomControl.tsx
      EmptyCanvasState.tsx
      SelectionBox.tsx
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

### 目录说明

- `components/layout`：只处理页面布局和复刻 UI。
- `components/canvas`：只处理画布区域周边 UI 和交互入口。
- `features/canvas/leafer`：封装 LeaferJS 相关逻辑，不要把复杂画布逻辑直接写在 React 组件里。
- `mocks`：集中管理 mock 数据，后续替换接口时只改数据来源。
- `canvas.commands.ts`：统一封装可撤销、可记录的编辑命令，例如 `moveElement`、`rotateElement`、`bringToFront`、`groupSelection`。

---

## 5. 核心数据模型草案

```ts
export type CanvasElementType =
  | 'frame'
  | 'group'
  | 'text'
  | 'image'
  | 'rect'
  | 'ellipse'
  | 'line'
  | 'path';

export interface CanvasElementBase {
  id: string;
  type: CanvasElementType;
  name: string;
  parentId?: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  opacity: number;
  visible: boolean;
  locked: boolean;
  zIndex: number;
}

export interface TextElement extends CanvasElementBase {
  type: 'text';
  text: string;
  fontSize: number;
  fontFamily: string;
  fontWeight?: number | string;
  color: string;
  align?: 'left' | 'center' | 'right';
}

export interface ImageElement extends CanvasElementBase {
  type: 'image';
  src: string;
  objectFit?: 'cover' | 'contain' | 'fill';
  radius?: number;
}

export interface ShapeElement extends CanvasElementBase {
  type: 'rect' | 'ellipse' | 'line' | 'path';
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  radius?: number;
}

export type CanvasElement = TextElement | ImageElement | ShapeElement | CanvasElementBase;
```

---

## 6. XML 海报渲染设计

### 6.1 目标

支持用 XML 描述一个平面设计海报，然后解析成 LeaferJS 元素并渲染到画布中。渲染后的元素必须仍然可以被选择、移动、旋转、缩放、编组和修改属性。

### 6.2 示例 XML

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

### 6.3 解析流程

```txt
XML string
  -> DOMParser
  -> validate poster root
  -> normalize attributes
  -> map XML node to CanvasElement model
  -> create LeaferJS display object
  -> insert into Leafer stage
  -> bind selectable/draggable/editable behavior
  -> sync into canvas store
```

### 6.4 必须注意

- XML 解析不能直接信任输入，必须做属性白名单和默认值兜底。
- 不支持的标签要跳过并记录 warning。
- 坐标、尺寸、旋转、透明度等数值必须做类型转换。
- 图片资源暂时使用 mock 路径或占位图。
- XML 渲染结果要能够进入图层面板。
- XML 渲染后，每个元素必须拥有稳定 id。

---

## 7. 三天项目安排

## Day 1：页面骨架 + Leafer 画布基础能力

### 目标

完成 Canvas 页面整体结构复刻，搭建 LeaferJS 画布容器，完成基础视口能力、空状态和右侧画布状态实时监测。Day 1 不实现完整左侧业务导航栏。

### 任务清单

#### A. 项目基础搭建

- [ ] 确认 Next.js + Tailwind CSS + TypeScript 项目可运行。
- [ ] 新建 `/canvas` 页面路由。
- [ ] 整理基础目录结构。
- [ ] 安装并接入 LeaferJS。
- [ ] 安装图标库，例如 `lucide-react`。

#### B. UI 布局复刻

- [ ] 顶部栏 `TopBar`。
- [ ] 中间画布区域 `CanvasViewport`。
- [ ] 右侧 Agent 面板 `RightAgentPanel`。
- [ ] 最右侧工具栏 `RightToolRail`。
- [ ] 底部浮动工具条 `CanvasToolbar`。
- [ ] 缩放控件 `ZoomControl`。
- [ ] 空状态 `EmptyCanvasState`。
- [ ] 页面不出现完整左侧业务导航栏。
- [ ] 右侧 Agent 面板实时展示画布动态变化。

#### C. LeaferJS 初始化

- [ ] 创建 `createLeaferApp.ts`。
- [ ] 在 `CanvasStage.tsx` 中挂载 Leafer 实例。
- [ ] 支持销毁清理，避免页面热更新后重复实例。
- [ ] 设置画布背景、尺寸、初始缩放。
- [ ] 支持基础 pan / zoom。

#### D. 基础元素渲染

- [ ] 用 mock 数据渲染文本、矩形、图片占位。
- [ ] 支持单击选择元素。
- [ ] 支持拖拽移动元素。
- [ ] 支持显示选中态边框或控制点。

### Day 1 验收标准

- 页面结构与截图大体一致，比例正确。
- 不出现完整左侧业务导航栏。
- Leafer 画布能够成功加载和销毁。
- 画布支持缩放和平移。
- 至少能渲染 3 种 mock 元素：文本、矩形、图片。
- 元素可以单选和拖拽移动。
- 右侧 Agent 面板能实时反映画布元素数量、工具、缩放、平移和选中元素。
- 空画布时显示“暂无内容 / 右侧画板开始生成你的设计吧”。

---

## Day 2：核心编辑能力 + 图层/多选/编组/变换

### 目标

完成画布核心交互：多选、框选、平移、旋转、缩放、图层顺序、组合/解组、属性同步。

### 任务清单

#### A. 选择系统

- [ ] 新建 `selectionManager.ts`。
- [ ] 支持单选。
- [ ] 支持 Shift/Ctrl 多选。
- [ ] 支持画布框选。
- [ ] 支持点击空白区域取消选择。
- [ ] 多选时生成统一选择包围盒。

#### B. 变换系统

- [ ] 新建 `transformManager.ts`。
- [ ] 支持拖拽移动。
- [ ] 支持元素缩放。
- [ ] 支持元素旋转。
- [ ] 支持多选元素一起移动。
- [ ] 支持旋转角度写回 store。
- [ ] 支持锁定元素不可编辑。

#### C. 图层系统

- [ ] 新建 `layerManager.ts`。
- [ ] 支持置顶。
- [ ] 支持置底。
- [ ] 支持上移一层。
- [ ] 支持下移一层。
- [ ] 支持图层列表展示。
- [ ] 支持图层显隐。
- [ ] 支持图层锁定。

#### D. 编组系统

- [ ] 新建 `groupManager.ts`。
- [ ] 多选后支持 group。
- [ ] group 后图层树要正确显示。
- [ ] 支持 ungroup。
- [ ] group 内元素保留相对位置。
- [ ] group 本身可整体移动、缩放、旋转。

#### E. 状态管理

- [ ] 新建 `canvas.store.ts`。
- [ ] 保存元素列表、选中 id、缩放比例、当前工具、图层展开状态。
- [ ] UI 工具条、右侧 Agent 实时监测与画布状态双向同步。
- [ ] 属性变化后更新 Leafer 对象和 store。

#### F. 快捷键

- [ ] Delete / Backspace 删除选中元素。
- [ ] Ctrl/Cmd + G 编组。
- [ ] Ctrl/Cmd + Shift + G 解组。
- [ ] Ctrl/Cmd + ] 上移。
- [ ] Ctrl/Cmd + [ 下移。
- [ ] Ctrl/Cmd + 0 适配视图。
- [ ] Ctrl/Cmd + +/- 缩放。

### Day 2 验收标准

- 支持单选、多选、框选。
- 支持元素移动、缩放、旋转。
- 支持多选后整体移动和编组。
- 支持图层置顶、置底、上移、下移。
- 图层列表和画布元素顺序保持一致。
- 工具条按钮可以触发对应画布行为。
- 锁定/隐藏元素在交互上有正确表现。

---

## Day 3：XML 海报解析渲染 + 复杂画布验证 + 体验收尾

### 目标

完成 XML 海报代码解析能力，将 XML 生成的复杂设计渲染到画布，并保证每个元素可被全面调控。重点支持复杂度较高的 XML，例如嵌套 group/frame、多图层、多属性和素材引用；右侧面板要实时监测 XML 渲染后的画布变化。补齐 UI 细节、mock 交互和导出预留。

### 任务清单

#### A. XML 解析器

- [ ] 新建 `xmlSchema.ts`。
- [ ] 新建 `xmlRenderer.ts`。
- [ ] 支持 `<poster>` 根节点。
- [ ] 支持 `<frame>`、`<group>`、`<rect>`、`<ellipse>`、`<text>`、`<image>`、`<line>`。
- [ ] 支持基础属性解析：id、x、y、width、height、rotation、opacity、fill、stroke、fontSize 等。
- [ ] 支持 XML 子节点递归解析。
- [ ] 支持更高复杂度 XML：嵌套 group/frame、多层级结构、锁定/隐藏、图片素材引用和文本样式属性。
- [ ] 对非法 XML 给出错误提示。
- [ ] 对不支持的标签给出 warning。

#### B. 复杂海报 mock

- [ ] 创建 `posterXml.mock.ts`。
- [ ] 写入至少 1 个复杂海报 XML 示例。
- [ ] 海报内包含背景、图片、标题、副标题、价格、CTA、装饰元素。
- [ ] 支持一键加载 XML 到画布。
- [ ] 加载后自动适配画布视图。

#### C. XML 渲染后编辑验证

- [ ] XML 生成的文本可编辑属性。
- [ ] XML 生成的图片可移动、缩放、旋转。
- [ ] XML 生成的形状可调整填充、描边、圆角。
- [ ] XML 生成的元素进入图层列表。
- [ ] XML 生成的 group 可以整体操作。
- [ ] XML 渲染结果可再次导出为 JSON/XML，接口先预留。
- [ ] 右侧 Agent 面板实时显示 XML 渲染后的元素数量、选中元素、属性变化和警告状态。

#### D. UI 细节补齐

- [ ] 右侧 Agent 面板 mock 对话。
- [ ] 输入框交互：输入、发送、清空。
- [ ] “生成设计”按钮或命令触发 XML 加载。
- [ ] 导出按钮下拉 UI。
- [ ] 分享按钮 hover/active 状态。
- [ ] 空状态和有内容状态切换。
- [ ] 加载状态、错误状态、toast 提示。

#### E. 质量收尾

- [ ] 运行 lint。
- [ ] 检查 TypeScript 类型。
- [ ] 清理无用 console。
- [ ] 补充核心函数注释。
- [ ] 完成 README 或页面内开发说明。
- [ ] 更新 DAILY_LOG.md。

### Day 3 验收标准

- 能将 XML 海报代码解析并渲染为复杂画布。
- XML 渲染后的元素仍可选择、移动、缩放、旋转、编组、调整层级。
- 页面视觉接近目标截图。
- 主要按钮和工具入口具备 mock 交互。
- 状态管理清晰，后续接真实接口不会推倒重写。
- 代码结构清晰，Codex/开发者能继续扩展。

---

## 8. 关键交互细节

### 8.1 元素层级

图层顺序必须统一来源，避免出现画布显示顺序、图层面板顺序、store 顺序不一致的问题。

推荐规则：

```txt
store.elements 按 zIndex 从小到大存储
Leafer stage.children 顺序与 store.elements 保持一致
LayerPanel 从大到小展示，即最上层显示在列表顶部
```

命令设计：

```ts
bringToFront(ids: string[]): void;
sendToBack(ids: string[]): void;
moveForward(ids: string[]): void;
moveBackward(ids: string[]): void;
```

---

### 8.2 多选

多选需要处理三种情况：

1. Shift/Ctrl 点击添加或移除选中。
2. 鼠标拖拽框选。
3. 图层面板中多选。

多选后要生成临时 selection bounds，但不要把它当作真实业务元素写入 `elements`。

---

### 8.3 编组

编组不是简单把元素数组包起来，需要处理坐标系转换。

推荐流程：

```txt
selected elements
  -> calculate bounding box
  -> create group element
  -> convert child absolute x/y to group-relative x/y
  -> update parentId
  -> insert group into element tree
  -> render group in Leafer
```

解组则反向处理：

```txt
group children
  -> convert relative position to absolute position
  -> remove parentId
  -> remove group node
  -> insert children back to parent layer
```

---

### 8.4 平移、缩放、旋转

需要区分两类操作：

- 视口平移/缩放：改变用户看画布的方式，不改变元素真实坐标。
- 元素平移/缩放/旋转：改变元素真实属性，需要写回 store。

不要混用 viewport transform 和 element transform。

---

### 8.5 XML 渲染

XML 渲染不是截图式渲染。每个 XML 节点必须被转换成独立可编辑元素。

最低支持标签：

```txt
poster, frame, group, rect, ellipse, text, image, line
```

最低支持属性：

```txt
id, name, x, y, width, height, rotation, opacity, visible, locked,
fill, stroke, strokeWidth, radius,
fontSize, fontFamily, fontWeight, color, align,
src, fit
```

---

## 9. Mock 数据策略

### 9.1 页面 mock

- 右侧工具栏 mock。
- Agent 引导文案 mock。
- Agent 对话 mock。
- 导出菜单 mock。
- 右侧素材/数据列表可用轻量 mock，但不是 Day 1 重点。

### 9.2 画布 mock

- 空画布状态。
- 简单元素状态。
- XML 海报状态。
- 图层列表状态。
- 选中元素属性状态。

### 9.3 不做真实接口

本阶段所有接口均使用本地 mock：

```ts
export async function mockGeneratePosterFromPrompt(prompt: string) {
  return posterXmlMock;
}
```

后续真实接口接入时，只替换 service 层，不改变画布渲染和编辑逻辑。

---

## 10. 质量要求

### 10.1 代码质量

- 组件不要过大，单文件建议不超过 250 行。
- LeaferJS 操作必须封装在 `features/canvas/leafer` 中。
- React 组件只负责生命周期、状态绑定和 UI，不直接堆复杂画布算法。
- 所有核心函数要有明确输入输出类型。
- 命令型操作统一进入 `canvas.commands.ts`。

### 10.2 视觉质量

- 复刻时优先保证整体比例、留白、边框、阴影、圆角和色彩层次。
- 背景色参考截图：主画布区域接近 `#f6f6f6`，面板背景为白色。
- 不实现完整左侧业务导航栏，参考截图中的左侧窄栏在当前需求下取消。
- 右侧 Agent 面板宽度固定，避免压缩画布。
- 浮动工具条需要有圆角、阴影、白色背景。

### 10.3 交互质量

- 所有按钮至少要有 hover/active 状态。
- 当前工具要有选中态。
- 禁用操作要有 disabled 样式。
- 画布操作不应影响页面滚动。
- 拖拽、缩放、旋转过程需要流畅。

---

## 11. 风险与解决方案

| 风险 | 表现 | 解决方案 |
|---|---|---|
| LeaferJS 与 React 生命周期冲突 | 重复初始化、内存泄漏 | 使用 `useEffect` 初始化并在 cleanup 中 destroy |
| 图层顺序不一致 | 画布显示和图层面板不同步 | 统一以 store 的 zIndex 为唯一数据源 |
| 多选和编组坐标错乱 | group 后元素跳位 | 编组时做 absolute/relative 坐标转换 |
| XML 解析不可控 | 错误 XML 导致页面崩溃 | schema 校验、try/catch、warning 收集 |
| UI 复刻变成纯静态页面 | 缺少真实画布能力 | Day 1 就接入 Leafer，不拖到最后 |
| 代码堆在页面组件中 | 后续难维护 | 从第一天开始按目录拆分 canvas manager |

---

## 12. 最终交付物

项目 3 天结束时，至少应包含：

- [ ] `src/app/canvas/page.tsx`
- [ ] 页面布局组件。
- [ ] LeaferJS 画布初始化模块。
- [ ] 元素工厂 `elementFactory.ts`。
- [ ] 选择管理 `selectionManager.ts`。
- [ ] 变换管理 `transformManager.ts`。
- [ ] 图层管理 `layerManager.ts`。
- [ ] 编组管理 `groupManager.ts`。
- [ ] XML 渲染模块 `xmlRenderer.ts`。
- [ ] XML mock 示例 `posterXml.mock.ts`。
- [ ] Mock 数据文件。
- [ ] 可运行的 Canvas 页面。
- [ ] 更新完成的 `DAILY_LOG.md`。

---

## 13. 最终验收 Checklist

- [ ] 页面整体布局与目标图接近。
- [ ] 不出现完整左侧业务导航栏。
- [ ] 空画布状态正确。
- [ ] Agent 面板状态正确。
- [ ] 右侧 Agent 面板能实时监测画布状态。
- [ ] 底部工具条可用。
- [ ] 缩放控件可用。
- [ ] LeaferJS 画布运行稳定。
- [ ] 单选可用。
- [ ] 多选可用。
- [ ] 框选可用。
- [ ] 拖拽移动可用。
- [ ] 缩放元素可用。
- [ ] 旋转元素可用。
- [ ] 图层置顶/置底/上移/下移可用。
- [ ] 编组/解组可用。
- [ ] XML 可解析。
- [ ] XML 海报可渲染。
- [ ] XML 生成元素可再次编辑。
- [ ] TypeScript 无明显类型错误。
- [ ] 代码结构可维护。
