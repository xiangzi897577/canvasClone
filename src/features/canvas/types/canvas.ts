export type CanvasElementType = 'text' | 'rect' | 'image';

export type CanvasTool = 'select' | 'hand' | 'rect' | 'text' | 'image';

export interface CanvasElement {
  id: string;
  type: CanvasElementType;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation?: number;
  zIndex: number;
  visible: boolean;
  locked: boolean;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  radius?: number;
  text?: string;
  fontSize?: number;
  fontWeight?: string;
  color?: string;
  src?: string;
}

export interface CanvasPoint {
  x: number;
  y: number;
}

export interface CanvasRuntimeSnapshot {
  elements: CanvasElement[];
  selectedElementId: string | null;
  activeTool: CanvasTool;
  zoom: number;
  pan: CanvasPoint;
}
