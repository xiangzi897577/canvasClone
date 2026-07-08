# AGENT.md

# 01Agent Canvas 复刻项目开发约束

> 本文件用于约束 Codex / AI 编程助手 / 开发者在本项目中的行为。任何实现都必须优先遵守本文档，再参考 `PROJECT_PLAN.md` 和 `DAILY_LOG.md`。

---

## 1. 项目身份

你正在协助开发一个 **01Agent Canvas 页面复刻项目**。

项目目标不是做一个静态截图页，而是做一个基于 **Next.js + Tailwind CSS + TSX + LeaferJS** 的可编辑设计画布页面。

本项目当前只使用 mock 数据，不接真实后端接口。

---

## 2. 最高优先级原则

1. **先保证画布架构正确，再追求 UI 细节。**
2. **LeaferJS 逻辑必须模块化，不能全部写在 React 页面里。**
3. **所有画布元素都必须可进入统一数据模型。**
4. **XML 渲染出来的内容必须是可编辑元素，不允许只渲染成一张图片。**
5. **层级、多选、编组、平移、旋转、缩放是核心能力，不能只做样式占位。**
6. **所有实现必须可迭代，不能写死成一次性 demo。**
7. **当前需求不实现完整左侧业务导航栏；截图里的左侧窄栏应取消。**
8. **右侧 Agent 面板必须能实时监测左侧画布动态变化，素材/数据列表只是可选 mock。**

---

## 3. 技术约束

### 3.1 必须使用

- Next.js
- TypeScript / TSX
- Tailwind CSS
- LeaferJS
- 本地 mock 数据

### 3.2 可以使用

- Zustand 或 React Context 管理轻量状态。
- lucide-react 作为图标库。
- DOMParser 解析 XML。
- nanoid / uuid 生成元素 id。

### 3.3 暂不使用

- 不接真实后端 API。
- 不引入复杂 UI 组件库，例如 Ant Design、MUI，除非用户明确要求。
- 不引入 Fabric.js / Konva.js 替代 LeaferJS。
- 不把 XML 渲染结果转成图片后贴到画布。

---

## 4. 代码结构约束

推荐并优先使用以下结构：

```txt
src/
  app/
    canvas/
      page.tsx
  components/
    canvas/
    layout/
    ui/
  features/
    canvas/
      canvas.types.ts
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
```

### 强制要求

- `page.tsx` 只组装页面，不写复杂业务逻辑。
- `CanvasStage.tsx` 只负责挂载 Leafer 实例、连接 React 生命周期。
- Leafer 对象创建放在 `elementFactory.ts`。
- 选择逻辑放在 `selectionManager.ts`。
- 缩放、旋转、拖拽逻辑放在 `transformManager.ts`。
- 层级逻辑放在 `layerManager.ts`。
- 编组逻辑放在 `groupManager.ts`。
- XML 解析和渲染放在 `xmlRenderer.ts`。
- 画布命令入口放在 `canvas.commands.ts`。

---

## 5. TypeScript 约束

### 5.1 必须定义清晰类型

必须至少定义：

```ts
type CanvasElementType =
  | 'frame'
  | 'group'
  | 'text'
  | 'image'
  | 'rect'
  | 'ellipse'
  | 'line'
  | 'path';

interface CanvasElementBase {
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
```

### 5.2 禁止事项

- 禁止大量使用 `any`。
- 禁止将复杂对象声明成无类型对象。
- 禁止在多个文件重复定义同一类型。
- 禁止让 mock 数据绕过类型校验。

---

## 6. 画布状态管理约束

画布必须有统一 store，至少包含：

```ts
interface CanvasState {
  elements: CanvasElement[];
  selectedIds: string[];
  activeTool: CanvasTool;
  zoom: number;
  pan: { x: number; y: number };
  isSpacePanning: boolean;
  layerTreeExpandedIds: string[];
}
```

### 状态同步规则

1. React UI 从 store 读取状态。
2. LeaferJS 交互变化后必须写回 store。
3. store 更新后要能同步到 LeaferJS 对象。
4. 图层面板、属性面板、画布显示必须共享同一个状态源。
5. 右侧 Agent 面板的实时监测也必须来自同一个状态源。
6. 不允许画布内部状态和 React 状态长期分裂。

---

## 7. LeaferJS 约束

### 7.1 初始化

Leafer 初始化必须封装：

```ts
createLeaferApp(container: HTMLDivElement, options: CreateLeaferOptions): LeaferAppHandle
```

必须提供销毁方法：

```ts
handle.destroy();
```

避免 Next.js 热更新或路由切换后重复创建画布实例。

### 7.2 元素创建

所有元素必须通过 `elementFactory.ts` 创建，不要在组件里直接 new 元素。

推荐接口：

```ts
createLeaferElement(element: CanvasElement): LeaferDisplayObject;
```

### 7.3 事件绑定

事件绑定必须集中管理，避免每次 render 都重复绑定。

需要处理：

- click / tap
- drag start
- drag move
- drag end
- transform start
- transform change
- transform end
- wheel zoom
- pointer down / move / up

---

## 8. 元素选择约束

### 8.1 必须支持

- 单选。
- Shift/Ctrl 多选。
- 框选。
- 点击空白区域取消选中。
- 图层面板点击选中。
- 多选包围盒。

### 8.2 选择状态规则

```txt
selectedIds 是唯一可信选择状态
Leafer 选中态只是 selectedIds 的可视化结果
```

### 8.3 禁止事项

- 不允许只在 Leafer 对象上保存选中状态，而不写入 store。
- 不允许多选包围盒被保存为真实业务元素。
- 不允许锁定元素被选择后仍然可拖拽或变换。

---

## 9. 变换操作约束

### 9.1 必须区分

#### 视口变换

改变用户视角，不改变元素真实属性：

- 画布平移。
- 画布缩放。
- 适配视图。
- 重置视图。

#### 元素变换

改变元素属性，必须写回 store：

- x / y。
- width / height。
- rotation。
- scale。
- opacity。

### 9.2 必须支持

- 单元素拖拽移动。
- 多元素整体移动。
- 缩放。
- 旋转。
- 锁定宽高比。
- 变换结束后写回 store。

### 9.3 禁止事项

- 不允许使用 CSS transform 伪造画布元素变换。
- 不允许只改变 Leafer 对象而不更新数据模型。
- 不允许把 viewport transform 写成 element transform。

---

## 10. 图层系统约束

### 10.1 数据源

图层顺序必须以 `store.elements` + `zIndex` 为唯一可信源。

### 10.2 展示规则

```txt
画布渲染：zIndex 小的在下，zIndex 大的在上
图层面板：zIndex 大的显示在列表上方
```

### 10.3 必须提供命令

```ts
bringToFront(ids: string[]): void;
sendToBack(ids: string[]): void;
moveForward(ids: string[]): void;
moveBackward(ids: string[]): void;
toggleVisible(id: string): void;
toggleLocked(id: string): void;
```

### 10.4 禁止事项

- 不允许直接依赖数组下标作为永久图层顺序。
- 不允许图层面板顺序和画布显示顺序不一致。
- 不允许隐藏元素仍然响应画布点击。

---

## 11. 编组系统约束

### 11.1 必须支持

- 多选元素编组。
- Group 整体移动。
- Group 整体缩放。
- Group 整体旋转。
- Group 解组。
- 图层树显示父子关系。

### 11.2 坐标规则

编组时必须做坐标转换：

```txt
child absolute position -> child relative position inside group
```

解组时必须做反向转换：

```txt
child relative position inside group -> child absolute position
```

### 11.3 禁止事项

- 不允许编组后元素跳位。
- 不允许编组后丢失原来的层级顺序。
- 不允许 group 只是 UI 上的假组合。

---

## 12. XML 渲染约束

### 12.1 XML 渲染目标

XML 代码必须被解析为真实画布元素。

错误做法：

```txt
XML -> 截图 -> 图片贴到画布
```

正确做法：

```txt
XML -> CanvasElement[] -> LeaferJS objects -> editable canvas
```

### 12.2 最低支持标签

```txt
poster
frame
group
rect
ellipse
text
image
line
```

### 12.3 最低支持属性

```txt
id
name
x
y
width
height
rotation
opacity
visible
locked
fill
stroke
strokeWidth
radius
fontSize
fontFamily
fontWeight
color
align
src
fit
```

### 12.4 解析安全

- 必须用属性白名单。
- 必须给数值属性默认值。
- 必须 try/catch。
- 不支持的标签要 warning，不要直接崩溃。
- 空文本节点要 trim。
- id 缺失时自动生成稳定 id。

### 12.5 XML mock 示例要求

必须至少包含一个复杂海报：

- 背景。
- 主视觉图片。
- 标题。
- 副标题。
- 价格或优惠信息。
- CTA 按钮。
- 装饰形状。
- 至少一个 group。
- 至少一处嵌套 group/frame 结构。
- 能覆盖锁定、隐藏、旋转、透明度、字体和图片素材引用等常见属性。

---

## 13. UI 复刻约束

### 13.1 布局优先级

按以下顺序保证视觉一致性：

1. 页面整体比例。
2. 不出现完整左侧业务导航栏。
3. 中间画布背景和空状态。
4. 右侧 Agent 面板宽度和实时监测信息。
5. 顶部栏高度。
6. 底部工具条位置、圆角、阴影。
7. 图标大小、文字颜色、hover 状态。

### 13.2 样式建议

- 页面背景：浅灰。
- 面板背景：白色。
- 边框：浅灰。
- 主要文字：深灰/黑色。
- 次要文字：灰色。
- 当前工具按钮：深色背景 + 白色图标。
- 浮动面板：白底、圆角、轻阴影。

### 13.3 禁止事项

- 不允许使用大面积截图作为背景来假装复刻。
- 不允许把整个页面写成一张图片。
- 不允许用绝对定位堆死所有内容导致无法响应窗口大小。
- 不允许为了贴近截图而补回完整左侧业务导航栏。

---

## 14. Mock 数据约束

所有 mock 数据必须集中放在 `src/mocks`。

示例：

```ts
src/mocks/canvas.mock.ts
src/mocks/posterXml.mock.ts
src/mocks/agent.mock.ts
```

禁止将大量 mock 数据散落在组件内部。

右侧素材库、数据列表和 Agent 对话可以使用 mock，但优先级低于画布解析渲染、元素交互、属性编辑和右侧实时状态监测。

---

## 15. 命令系统约束

所有画布编辑动作都应该封装为 command，便于后续接入撤销/重做。

推荐命令：

```ts
addElement(element: CanvasElement): void;
updateElement(id: string, patch: Partial<CanvasElement>): void;
deleteElements(ids: string[]): void;
selectElements(ids: string[]): void;
moveElements(ids: string[], delta: Point): void;
resizeElement(id: string, size: Size): void;
rotateElement(id: string, rotation: number): void;
groupElements(ids: string[]): void;
ungroupElement(groupId: string): void;
bringToFront(ids: string[]): void;
sendToBack(ids: string[]): void;
loadXmlPoster(xml: string): void;
clearCanvas(): void;
```

---

## 16. 快捷键约束

必须预留 `canvas.hotkeys.ts`。

基础快捷键：

| 快捷键 | 功能 |
|---|---|
| V | 选择工具 |
| H / Space | 平移工具 |
| T | 文本工具 |
| R | 矩形工具 |
| Delete / Backspace | 删除选中元素 |
| Cmd/Ctrl + G | 编组 |
| Cmd/Ctrl + Shift + G | 解组 |
| Cmd/Ctrl + ] | 上移一层 |
| Cmd/Ctrl + [ | 下移一层 |
| Cmd/Ctrl + + | 放大 |
| Cmd/Ctrl + - | 缩小 |
| Cmd/Ctrl + 0 | 适配画布 |
```

---

## 17. 日志约束

每天开发后必须更新 `DAILY_LOG.md`。

更新内容至少包括：

- 日期。
- 当天目标。
- 修改文件。
- 完成内容。
- 未完成内容。
- 风险问题。
- 下一步计划。
- 验收结果。

禁止只写“完成了一些功能”这类无效日志。

---

## 18. 每次提交前检查

提交或交付前必须检查：

- [ ] 页面能正常打开。
- [ ] 没有明显 TypeScript 报错。
- [ ] 没有明显 ESLint 报错。
- [ ] 不出现完整左侧业务导航栏。
- [ ] Leafer 实例不会重复初始化。
- [ ] 画布元素选择状态正常。
- [ ] 右侧 Agent 面板能实时反映画布动态变化。
- [ ] 图层顺序与画布显示一致。
- [ ] XML 示例可以成功加载。
- [ ] `DAILY_LOG.md` 已更新。

---

## 19. 回答用户时的要求

当用户要求生成某一天的 prompt 时，必须输出可直接复制给 Codex 的任务 prompt，结构包含：

1. 当前目标。
2. 需要读取的文档。
3. 需要修改的文件。
4. 具体任务清单。
5. 实现约束。
6. 验收标准。
7. 完成后需要更新 `DAILY_LOG.md`。

不要只给建议，要给可执行的开发指令。

---

## 20. 本项目核心判断标准

本项目是否成功，不看是否只像截图，而看以下三点：

1. **页面是否像 01Agent Canvas。**
2. **画布是否真的具备编辑能力。**
3. **XML 复杂海报是否能解析成可编辑画布元素。**
4. **右侧面板是否能实时监测画布状态变化。**

任何实现如果牺牲第 2、3、4 点，只做第 1 点，都视为不合格。
