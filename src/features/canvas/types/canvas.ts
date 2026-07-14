export type CanvasElementType =
  | 'frame'
  | 'group'
  | 'text'
  | 'image'
  | 'rect'
  | 'ellipse'
  | 'line'
  | 'path';

export type CanvasTool = 'select' | 'hand' | 'rect' | 'text' | 'image';

export interface CanvasPoint {
  x: number;
  y: number;
}

export interface CanvasRect extends CanvasPoint {
  width: number;
  height: number;
}

export interface CanvasElementBase extends CanvasRect {
  id: string;
  type: CanvasElementType;
  name: string;
  parentId?: string;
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
  fontWeight?: string;
  color: string;
  align?: 'left' | 'center' | 'right';
}

export interface ImageElement extends CanvasElementBase {
  type: 'image';
  src: string;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  radius?: number;
  fit?: 'cover' | 'contain' | 'fill';
}

export interface ShapeElement extends CanvasElementBase {
  type: 'rect' | 'ellipse' | 'line' | 'path';
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  radius?: number;
}

export interface FrameElement extends CanvasElementBase {
  type: 'frame';
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  radius?: number;
}

export interface GroupElement extends CanvasElementBase {
  type: 'group';
}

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

export interface CanvasRuntimeSnapshot {
  elements: CanvasElement[];
  selectedIds: string[];
  activeTool: CanvasTool;
  zoom: number;
  pan: CanvasPoint;
}

export interface CanvasDragSession {
  pointerId: number;
  startX: number;
  startY: number;
  origin: CanvasPoint;
}

export interface CanvasElementDragSession extends CanvasDragSession {
  ids: string[];
}

export interface CanvasResizeSession extends CanvasDragSession {
  handle: 'nw' | 'ne' | 'sw' | 'se';
  originBounds: CanvasRect;
}

export interface CanvasRotateSession {
  pointerId: number;
  center: CanvasPoint;
  id: string;
}

export interface CanvasSelectionBoxSession extends CanvasDragSession {
  additive: boolean;
}

export interface CanvasSelectionBox extends CanvasRect {
  visible: boolean;
}

export type RenderableCanvasElement = CanvasElement & {
  absoluteX: number;
  absoluteY: number;
};

export type CanvasElementPatch = Partial<
  Pick<
    CanvasElementBase,
    | 'name'
    | 'parentId'
    | 'x'
    | 'y'
    | 'width'
    | 'height'
    | 'rotation'
    | 'opacity'
    | 'visible'
    | 'locked'
    | 'zIndex'
  >
> &
  Partial<TextElement> &
  Partial<ImageElement> &
  Partial<ShapeElement> &
  Partial<FrameElement>;

export const MIN_ELEMENT_SIZE = 16;

export function isGroupLikeElement(element: CanvasElement): element is GroupElement | FrameElement {
  return element.type === 'group' || element.type === 'frame';
}

export function hasVisualFill(element: CanvasElement): element is ShapeElement | ImageElement | FrameElement {
  return element.type === 'rect' || element.type === 'ellipse' || element.type === 'image' || element.type === 'frame';
}
