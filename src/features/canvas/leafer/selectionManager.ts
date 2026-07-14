import type { CanvasElement, CanvasPoint, CanvasRect } from '@/features/canvas/types/canvas';

export type SelectionMode = 'replace' | 'toggle' | 'add';

function intersects(a: CanvasRect, b: CanvasRect) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

export function normalizeRect(start: CanvasPoint, end: CanvasPoint): CanvasRect {
  const x = Math.min(start.x, end.x);
  const y = Math.min(start.y, end.y);

  return {
    x,
    y,
    width: Math.abs(end.x - start.x),
    height: Math.abs(end.y - start.y),
  };
}

export function getElementById(elements: CanvasElement[], id: string) {
  return elements.find((element) => element.id === id);
}

export function getElementAbsolutePoint(elements: CanvasElement[], element: CanvasElement): CanvasPoint {
  let x = element.x;
  let y = element.y;
  let parentId = element.parentId;

  while (parentId) {
    const parent = getElementById(elements, parentId);
    if (!parent) break;
    x += parent.x;
    y += parent.y;
    parentId = parent.parentId;
  }

  return { x, y };
}

export function getElementAbsoluteRect(elements: CanvasElement[], element: CanvasElement): CanvasRect {
  const point = getElementAbsolutePoint(elements, element);

  return {
    x: point.x,
    y: point.y,
    width: element.width,
    height: element.height,
  };
}

export function getSelectionBounds(elements: CanvasElement[], selectedIds: string[]): CanvasRect | null {
  const selectedRects = selectedIds
    .map((id) => getElementById(elements, id))
    .filter((element): element is CanvasElement => Boolean(element))
    .map((element) => getElementAbsoluteRect(elements, element));

  if (selectedRects.length === 0) return null;

  const left = Math.min(...selectedRects.map((rect) => rect.x));
  const top = Math.min(...selectedRects.map((rect) => rect.y));
  const right = Math.max(...selectedRects.map((rect) => rect.x + rect.width));
  const bottom = Math.max(...selectedRects.map((rect) => rect.y + rect.height));

  return {
    x: left,
    y: top,
    width: right - left,
    height: bottom - top,
  };
}

export function hitTestElement(elements: CanvasElement[], point: CanvasPoint): CanvasElement | null {
  return [...elements]
    .filter((element) => element.visible)
    .sort((a, b) => b.zIndex - a.zIndex)
    .find((element) => {
      const rect = getElementAbsoluteRect(elements, element);
      return point.x >= rect.x && point.x <= rect.x + rect.width && point.y >= rect.y && point.y <= rect.y + rect.height;
    }) ?? null;
}

export function selectElementsInRect(elements: CanvasElement[], rect: CanvasRect) {
  return elements
    .filter((element) => element.visible)
    .filter((element) => intersects(getElementAbsoluteRect(elements, element), rect))
    .sort((a, b) => a.zIndex - b.zIndex)
    .map((element) => element.id);
}

export function applySelectionMode(currentIds: string[], nextIds: string[], mode: SelectionMode) {
  if (mode === 'replace') return Array.from(new Set(nextIds));

  if (mode === 'add') {
    return Array.from(new Set([...currentIds, ...nextIds]));
  }

  const selected = new Set(currentIds);
  nextIds.forEach((id) => {
    if (selected.has(id)) {
      selected.delete(id);
    } else {
      selected.add(id);
    }
  });

  return Array.from(selected);
}
