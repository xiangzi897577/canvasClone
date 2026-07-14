import {
  MIN_ELEMENT_SIZE,
  type CanvasElement,
  type CanvasPoint,
  type CanvasRect,
} from '@/features/canvas/types/canvas';
import { getElementAbsolutePoint, getElementById } from './selectionManager';

function hasSelectedAncestor(element: CanvasElement, selectedIds: Set<string>, elements: CanvasElement[]) {
  let parentId = element.parentId;

  while (parentId) {
    if (selectedIds.has(parentId)) return true;
    parentId = getElementById(elements, parentId)?.parentId;
  }

  return false;
}

export function getTopLevelTransformIds(elements: CanvasElement[], ids: string[]) {
  const selectedIds = new Set(ids);

  return ids.filter((id) => {
    const element = getElementById(elements, id);
    return element && !hasSelectedAncestor(element, selectedIds, elements);
  });
}

export function canTransformSelection(elements: CanvasElement[], ids: string[]) {
  const transformIds = getTopLevelTransformIds(elements, ids);
  if (transformIds.length === 0) return false;

  return transformIds.every((id) => {
    const element = getElementById(elements, id);
    return element && element.visible && !element.locked;
  });
}

export function moveElementsByDelta(elements: CanvasElement[], ids: string[], delta: CanvasPoint) {
  const transformIds = new Set(getTopLevelTransformIds(elements, ids));

  return elements.map((element) => {
    if (!transformIds.has(element.id) || element.locked || !element.visible) return element;

    return {
      ...element,
      x: Math.round(element.x + delta.x),
      y: Math.round(element.y + delta.y),
    };
  });
}

export function resizeElementByPatch(elements: CanvasElement[], id: string, size: Partial<CanvasRect>) {
  return elements.map((element) => {
    if (element.id !== id || element.locked || !element.visible) return element;

    return {
      ...element,
      width: Math.max(MIN_ELEMENT_SIZE, Math.round(size.width ?? element.width)),
      height: Math.max(MIN_ELEMENT_SIZE, Math.round(size.height ?? element.height)),
    };
  });
}

export function rotateElementTo(elements: CanvasElement[], id: string, rotation: number) {
  return elements.map((element) => {
    if (element.id !== id || element.locked || !element.visible) return element;

    return {
      ...element,
      rotation: Math.round(rotation),
    };
  });
}

export function resizeSelectionToBounds(
  elements: CanvasElement[],
  ids: string[],
  originBounds: CanvasRect,
  nextBounds: CanvasRect,
) {
  if (originBounds.width <= 0 || originBounds.height <= 0) return elements;

  const transformIds = new Set(getTopLevelTransformIds(elements, ids));
  const scaleX = nextBounds.width / originBounds.width;
  const scaleY = nextBounds.height / originBounds.height;

  return elements.map((element) => {
    if (!transformIds.has(element.id) || element.locked || !element.visible) return element;

    const absolute = getElementAbsolutePoint(elements, element);
    const nextAbsoluteX = nextBounds.x + (absolute.x - originBounds.x) * scaleX;
    const nextAbsoluteY = nextBounds.y + (absolute.y - originBounds.y) * scaleY;
    const parentAbsolute = element.parentId
      ? getElementAbsolutePoint(elements, getElementById(elements, element.parentId) ?? element)
      : { x: 0, y: 0 };

    return {
      ...element,
      x: Math.round(nextAbsoluteX - parentAbsolute.x),
      y: Math.round(nextAbsoluteY - parentAbsolute.y),
      width: Math.max(MIN_ELEMENT_SIZE, Math.round(element.width * scaleX)),
      height: Math.max(MIN_ELEMENT_SIZE, Math.round(element.height * scaleY)),
    };
  });
}

export function getResizeBounds(origin: CanvasRect, handle: 'nw' | 'ne' | 'sw' | 'se', point: CanvasPoint) {
  const right = origin.x + origin.width;
  const bottom = origin.y + origin.height;
  let x = origin.x;
  let y = origin.y;
  let width = origin.width;
  let height = origin.height;

  if (handle.includes('w')) {
    x = Math.min(point.x, right - MIN_ELEMENT_SIZE);
    width = right - x;
  }

  if (handle.includes('e')) {
    width = Math.max(MIN_ELEMENT_SIZE, point.x - origin.x);
  }

  if (handle.includes('n')) {
    y = Math.min(point.y, bottom - MIN_ELEMENT_SIZE);
    height = bottom - y;
  }

  if (handle.includes('s')) {
    height = Math.max(MIN_ELEMENT_SIZE, point.y - origin.y);
  }

  return {
    x,
    y,
    width,
    height,
  };
}

export function getRotationFromPoint(center: CanvasPoint, point: CanvasPoint) {
  return (Math.atan2(point.y - center.y, point.x - center.x) * 180) / Math.PI + 90;
}
