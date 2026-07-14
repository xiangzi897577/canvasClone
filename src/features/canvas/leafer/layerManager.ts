import type { CanvasElement } from '@/features/canvas/types/canvas';

export function sortElementsForRender(elements: CanvasElement[]) {
  return [...elements].sort((a, b) => a.zIndex - b.zIndex);
}

export function sortElementsForLayerPanel(elements: CanvasElement[]) {
  return [...elements].sort((a, b) => b.zIndex - a.zIndex);
}

function normalizeZIndex(elements: CanvasElement[]) {
  return elements.map((element, index) => ({
    ...element,
    zIndex: index,
  }));
}

export function bringElementsToFront(elements: CanvasElement[], ids: string[]) {
  const selected = new Set(ids);
  const base = sortElementsForRender(elements).filter((element) => !selected.has(element.id));
  const moved = sortElementsForRender(elements).filter((element) => selected.has(element.id));

  return normalizeZIndex([...base, ...moved]);
}

export function sendElementsToBack(elements: CanvasElement[], ids: string[]) {
  const selected = new Set(ids);
  const base = sortElementsForRender(elements).filter((element) => !selected.has(element.id));
  const moved = sortElementsForRender(elements).filter((element) => selected.has(element.id));

  return normalizeZIndex([...moved, ...base]);
}

export function moveElementsForward(elements: CanvasElement[], ids: string[]) {
  const selected = new Set(ids);
  const ordered = normalizeZIndex(sortElementsForRender(elements));

  for (let index = ordered.length - 2; index >= 0; index -= 1) {
    if (selected.has(ordered[index].id) && !selected.has(ordered[index + 1].id)) {
      [ordered[index], ordered[index + 1]] = [ordered[index + 1], ordered[index]];
    }
  }

  return normalizeZIndex(ordered);
}

export function moveElementsBackward(elements: CanvasElement[], ids: string[]) {
  const selected = new Set(ids);
  const ordered = normalizeZIndex(sortElementsForRender(elements));

  for (let index = 1; index < ordered.length; index += 1) {
    if (selected.has(ordered[index].id) && !selected.has(ordered[index - 1].id)) {
      [ordered[index], ordered[index - 1]] = [ordered[index - 1], ordered[index]];
    }
  }

  return normalizeZIndex(ordered);
}

export function updateLayerFlag(
  elements: CanvasElement[],
  id: string,
  flag: 'visible' | 'locked',
) {
  return elements.map((element) =>
    element.id === id
      ? {
          ...element,
          [flag]: !element[flag],
        }
      : element,
  );
}
