# Day 2 Canvas 架构导览

这份文档不是给机器看的，是给接手这个项目的人看的。你可以把当前项目理解成一个很小的 Figma/Canva 编辑器：页面上有 React UI，画布里有 LeaferJS 渲染对象，背后还有一份统一的数据模型。

如果你只记一件事，记这个：

```txt
用户操作
  -> React 组件捕获事件
  -> 调用 canvas.commands.ts
  -> dispatch 到 canvas.store.ts
  -> reducer 更新 CanvasState
  -> UI 和 Leafer 画布根据新 state 重绘
```

## 1. 这个项目到底在干嘛

当前项目目标不是做一张静态页面，而是做一个可编辑画布页面。

它现在已经具备这些基础能力：

- 页面布局：顶部栏、中间画布、右侧 Agent 面板、右侧工具栏、底部工具条。
- 元素模型：所有元素都存在 `CanvasElement[]` 里，不是随便散落在 DOM 或 Leafer 对象里。
- 选择系统：单选、多选、框选、选中包围盒。
- 变换系统：拖拽移动、基础缩放、基础旋转。
- 图层系统：置顶、置底、上移、下移、显隐、锁定。
- 编组系统：多选编组、解组，处理父子坐标。
- 状态同步：右侧 Agent 面板能实时看到元素数量、选中数量、缩放、平移等状态。

未来 Day 3 的 XML 渲染会接到同一套数据模型里：XML 不是变成图片，而是解析成 `CanvasElement[]`，再进入这个画布系统。

## 2. 先看数据模型

入口文件：

- `src/features/canvas/types/canvas.ts`

最重要的是两个类型：

```ts
export type CanvasElement =
  | TextElement
  | ImageElement
  | ShapeElement
  | FrameElement
  | GroupElement;

export interface CanvasState {
  elements: CanvasElement[];
  selectedIds: string[];
  activeTool: CanvasTool;
  zoom: number;
  pan: CanvasPoint;
  layerTreeExpandedIds: string[];
}
```

你可以这样理解：

- `elements`：画布上的所有业务元素，比如文字、矩形、图片、frame、group。
- `selectedIds`：当前选中了哪些元素。选中状态以这里为准。
- `activeTool`：当前工具，比如选择工具、平移工具。
- `zoom`：画布缩放比例。
- `pan`：画布平移偏移。
- `layerTreeExpandedIds`：图层树哪些节点展开，当前只是预留。

元素的核心字段：

```ts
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

这就是整个编辑器的底层事实。Leafer 画出来的东西、右侧面板显示的信息、图层面板的顺序，都应该从这里来。

## 3. 文件分工

### 页面和 UI 组件

- `CanvasPage.tsx`
  - 给页面套上 `CanvasStoreProvider`。
  - 从 store 派生 `snapshot`，传给右侧 Agent 面板。

- `CanvasWorkspace.tsx`
  - 组装画布区域。
  - 把 store 里的状态传给 `CanvasStage`。
  - 挂载 `ZoomControl`、`LayerPanel`、`CanvasToolbar`。
  - 挂载 `useCanvasHotkeys()`。

- `CanvasStage.tsx`
  - 最复杂的组件。
  - 负责挂载 Leafer 实例。
  - 捕获鼠标事件：点击、框选、拖拽、缩放、旋转、平移。
  - 只做交互入口，不直接写复杂业务算法，复杂计算交给 manager。

- `CanvasToolbar.tsx`
  - 底部工具条。
  - 切换工具、编组、解组、置顶、置底。

- `LayerPanel.tsx`
  - 右上角图层面板。
  - 展示图层顺序。
  - 支持选择、显示/隐藏、锁定/解锁、图层移动。

- `RightAgentPanel.tsx`
  - 右侧实时监测面板。
  - 展示元素数量、选中数量、缩放、平移、锁定/隐藏数量。

### 状态和命令

- `canvas.store.ts`
  - 全局画布状态。
  - 类似 Redux reducer。
  - 真正修改 `elements / selectedIds / zoom / pan` 的地方。

- `canvas.commands.ts`
  - 命令封装层。
  - UI 不直接 dispatch，而是调用 `commands.moveElements()` 这种语义化方法。

- `canvas.hotkeys.ts`
  - 快捷键入口。
  - 快捷键也调用 commands，而不是自己改状态。

### manager 算法层

- `selectionManager.ts`
  - 选择相关算法：命中测试、框选、包围盒、多选模式。

- `transformManager.ts`
  - 变换相关算法：移动、缩放、旋转、锁定判断。

- `layerManager.ts`
  - 图层相关算法：排序、置顶、置底、上移、下移、显隐、锁定。

- `groupManager.ts`
  - 编组相关算法：创建 group、坐标转换、解组。

### Leafer 渲染层

- `createLeaferApp.ts`
  - 创建 Leafer 实例。
  - 提供 `setZoom()`、`setPan()`、`destroy()`。

- `elementFactory.ts`
  - 把一个 `CanvasElement` 变成一个 Leafer 节点。

- `renderMockElements.ts`
  - 把 `CanvasElement[]` 渲染进 Leafer scene。
  - 支持 parent/child 层级。

## 4. Store / Commands / Manager 的区别

这三个概念最容易混。

### store 是状态中心

store 只回答一个问题：

```txt
现在画布状态是什么？
```

比如：

```ts
case 'set-zoom':
  return { ...state, zoom: clampZoom(action.zoom) };
```

意思是：收到设置缩放的 action，就生成一个新的 state。

### commands 是动作入口

commands 只回答一个问题：

```txt
外部想做某件事，应该发什么 action？
```

比如：

```ts
zoomIn: () => {
  dispatch({ type: 'set-zoom', zoom: clampZoom(state.zoom + ZOOM_STEP) });
}
```

UI 组件不需要知道 action 长什么样，只要调用 `commands.zoomIn()`。

### manager 是纯算法工具箱

manager 只回答一个问题：

```txt
给我旧数据和参数，我算出新数据。
```

比如：

```ts
moveElementsByDelta(elements, ids, delta)
```

它不关心 React，不关心 Leafer，也不 dispatch。它就是纯函数。

## 5. 一次点击选择的数据流

代码主线在 `CanvasStage.tsx`：

```txt
用户点击画布
  -> onPointerDown
  -> getScenePoint() 把屏幕坐标转成画布坐标
  -> hitTestElement() 找到点中的元素
  -> commands.selectElements()
  -> canvas.store.ts 的 select-elements case
  -> selectedIds 更新
  -> CanvasStage 显示选中包围盒
  -> RightAgentPanel 显示选中数量
```

关键点：

- 浏览器给你的是屏幕坐标 `clientX/clientY`。
- 画布内部用的是画布坐标。
- 所以要用 `getScenePoint()` 扣掉 pan，再除以 zoom。

```ts
x: (event.clientX - left - panRef.current.x) / zoom
y: (event.clientY - top - panRef.current.y) / zoom
```

这就是坐标转换。

## 6. 一次拖拽移动的数据流

```txt
鼠标按下元素
  -> hitTestElement() 找到元素
  -> elementDragRef 记录拖拽起点
鼠标移动
  -> 计算 delta
  -> commands.moveElements(ids, delta)
  -> reducer 调用 moveElementsByDelta()
  -> elements 中对应元素的 x/y 更新
  -> CanvasStage 重新渲染 Leafer 元素
```

关键函数：

```ts
moveElementsByDelta(elements, ids, delta)
```

它做的事：

- 找到真正需要移动的顶层选中元素。
- 跳过 locked 或 hidden 的元素。
- 把元素的 `x/y` 加上 delta。

为什么要找顶层选中元素？

因为如果你同时选中了一个 group 和它里面的 child，不能 group 移动一次、child 又移动一次，否则 child 会移动两倍。

## 7. 一次缩放的数据流

这里的缩放有两种，容易混：

```txt
视口缩放：zoom 改变，看东西更大/更小，元素真实 width/height 不变。
元素缩放：拖控制点，元素真实 width/height 改变。
```

### 视口缩放

```txt
点击 ZoomControl +
  -> commands.zoomIn()
  -> dispatch set-zoom
  -> store.zoom 改变
  -> CanvasStage 调用 handle.setZoom(zoom)
  -> Leafer scene scale 改变
```

这不会改元素数据，只改视角。

### 元素缩放

```txt
拖选中框四角控制点
  -> getResizeBounds() 算新包围盒
  -> 鼠标松开
  -> commands.resizeSelection()
  -> reducer 调用 resizeSelectionToBounds()
  -> 元素 x/y/width/height 改变
```

关键函数：

```ts
resizeSelectionToBounds(elements, ids, originBounds, nextBounds)
```

它做的事：

- 用旧包围盒和新包围盒算 `scaleX/scaleY`。
- 把每个选中元素的位置按比例映射过去。
- 同时缩放每个元素的宽高。

## 8. 一次旋转的数据流

当前旋转是基础版，只支持单元素。

```txt
拖旋转点
  -> getRotationFromPoint(center, mousePoint)
  -> commands.rotateElement(id, rotation)
  -> reducer 调用 rotateElementTo()
  -> element.rotation 更新
```

关键函数：

```ts
getRotationFromPoint(center, point)
```

它用 `Math.atan2()` 算鼠标点相对中心点的角度。

## 9. 图层置顶为什么不是只改数组位置

图层顺序由 `zIndex` 决定。

渲染规则：

```txt
zIndex 小：下面
zIndex 大：上面
```

图层面板规则反过来：

```txt
zIndex 大：列表上方
zIndex 小：列表下方
```

所以有两个排序函数：

```ts
sortElementsForRender(elements)      // 小到大
sortElementsForLayerPanel(elements)  // 大到小
```

置顶的核心逻辑：

```ts
bringElementsToFront(elements, ids)
```

它做的事：

- 把未选中的元素放前面。
- 把选中的元素放后面。
- 重新生成连续的 zIndex。

之前置顶没反应，就是因为 `normalizeZIndex()` 又按旧 zIndex 排了一遍，把刚刚调整的顺序撤销了。现在它会保留传入数组的顺序。

## 10. 编组到底发生了什么

编组不是简单加一个数组。它必须处理坐标系。

假设有两个元素：

```txt
A: x=100, y=100
B: x=200, y=150
```

它们编组后，group 可能是：

```txt
Group: x=100, y=100
A: parentId=Group, x=0, y=0
B: parentId=Group, x=100, y=50
```

也就是说：

```txt
child absolute position
  -> child relative position inside group
```

关键函数：

```ts
groupCanvasElements(elements, ids)
```

它做的事：

- 只允许同一父级下的元素编组。
- 算出所有选中元素的整体包围盒。
- 创建一个 group 元素。
- 把 child 的绝对坐标转成 group 内相对坐标。

解组反过来：

```ts
ungroupCanvasElement(elements, groupId)
```

把 child 的相对坐标加上 group 坐标，恢复到外部坐标系。

## 11. 为什么不把所有逻辑写在 CanvasStage.tsx

因为 `CanvasStage.tsx` 已经要处理：

- React 生命周期
- Leafer 初始化和销毁
- pointer 事件
- 坐标转换
- overlay 控制点
- 选择框
- 平移和缩放

如果再把选择算法、图层算法、编组算法、变换算法都写进去，这个文件会变成几千行，而且非常难测。

现在的拆法是：

```txt
CanvasStage.tsx
  负责“事件发生了”

selectionManager.ts
  负责“点中了谁”

transformManager.ts
  负责“怎么移动/缩放/旋转”

layerManager.ts
  负责“谁在上谁在下”

groupManager.ts
  负责“父子关系和坐标转换”

canvas.store.ts
  负责“最终状态怎么变”
```

这就是编辑器项目常见的分层。

## 12. 后续 Day 3 XML 应该接在哪里

Day 3 要做 XML 海报渲染，正确接法是：

```txt
XML string
  -> xmlRenderer.ts
  -> parse 成 CanvasElement[]
  -> dispatch 到 canvas.store.ts
  -> renderMockElements.ts 负责画出来
```

不要这样做：

```txt
XML -> 截图 -> 图片贴到画布
```

应该这样做：

```txt
XML -> CanvasElement[] -> Leafer nodes
```

未来建议新增：

- `xmlSchema.ts`
  - 定义 XML 支持哪些标签和属性。

- `xmlRenderer.ts`
  - 把 XML DOM 节点转成 `CanvasElement`。

- `posterXml.mock.ts`
  - 放复杂海报 mock XML。

- `canvas.commands.ts`
  - 增加 `loadXmlPoster(xml)` 命令。

- `canvas.store.ts`
  - 增加 action，例如 `load-elements`。

## 13. 关键函数速查

### `useCanvasCommands()`

位置：`canvas.commands.ts`

给 UI 用的命令集合。按钮、快捷键、画布事件都通过它改状态。它是 UI 和 reducer 之间的薄封装。

### `canvasReducer()`

位置：`canvas.store.ts`

真正决定状态如何变化的地方。每个 `case` 都对应一个画布动作，比如选择、移动、缩放、置顶、编组。

### `hitTestElement()`

位置：`selectionManager.ts`

根据鼠标点判断点中了哪个元素。它会按 zIndex 从上到下找，所以优先选中最上面的元素。

### `getSelectionBounds()`

位置：`selectionManager.ts`

根据 `selectedIds` 算一个总包围盒。多选框、缩放控制点都靠它定位。

### `moveElementsByDelta()`

位置：`transformManager.ts`

把选中元素移动一段距离。会跳过锁定/隐藏元素，也会避免父子同时选中导致重复移动。

### `resizeSelectionToBounds()`

位置：`transformManager.ts`

把旧包围盒映射到新包围盒，并按比例更新选中元素的坐标和大小。

### `getRotationFromPoint()`

位置：`transformManager.ts`

用鼠标点和元素中心点算旋转角度。内部用的是 `Math.atan2()`。

### `bringElementsToFront()`

位置：`layerManager.ts`

把选中元素移动到最高 zIndex。图层面板和画布渲染都会反映这个顺序。

### `groupCanvasElements()`

位置：`groupManager.ts`

创建 group，并把 child 的绝对坐标改成 group 内相对坐标。这是编组不跳位的关键。

### `renderMockElements()`

位置：`renderMockElements.ts`

把 `CanvasElement[]` 渲染成 Leafer 节点。它会处理 parent/child 层级，把子元素加进父 group/frame。

## 14. 推荐阅读顺序

不要从 `CanvasStage.tsx` 开始读。它是最复杂的。

建议顺序：

1. `types/canvas.ts`
2. `canvas.store.ts`
3. `canvas.commands.ts`
4. `components/CanvasWorkspace.tsx`
5. `components/LayerPanel.tsx`
6. `leafer/selectionManager.ts`
7. `leafer/layerManager.ts`
8. `leafer/transformManager.ts`
9. `leafer/groupManager.ts`
10. `components/CanvasStage.tsx`

读完前 5 个，你就能理解大架构。后 5 个是编辑器算法细节。

## 15. 你应该怎么继续接手

你不要试图一次读懂所有代码。更好的办法是每次只追一条数据流。

比如今天只追“点置顶”：

```txt
LayerPanel button
  -> commands.bringToFront()
  -> dispatch bring-to-front
  -> canvasReducer
  -> bringElementsToFront()
  -> elements zIndex 改变
  -> LayerPanel 顺序改变
  -> renderMockElements 重画
```

明天只追“拖动元素”：

```txt
CanvasStage onPointerDown
  -> hitTestElement()
  -> elementDragRef
  -> onPointerMove
  -> commands.moveElements()
  -> moveElementsByDelta()
  -> elements x/y 改变
```

这样读，你会越来越清楚。编辑器项目不是靠一口气读懂的，是靠一条一条操作链路拆开的。
