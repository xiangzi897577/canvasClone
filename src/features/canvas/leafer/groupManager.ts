import type { CanvasElement, GroupElement } from '@/features/canvas/types/canvas';
import { getElementAbsolutePoint, getElementById, getSelectionBounds } from './selectionManager';
import { sortElementsForRender } from './layerManager';

function createGroupId() {
  return `group-${Date.now().toString(36)}`;
}

function getDescendantIds(elements: CanvasElement[], groupId: string) {
  const descendants = new Set<string>();
  let changed = true;

  while (changed) {
    changed = false;
    elements.forEach((element) => {
      const parentMatched = element.parentId === groupId || (element.parentId && descendants.has(element.parentId));
      if (parentMatched && !descendants.has(element.id)) {
        descendants.add(element.id);
        changed = true;
      }
    });
  }

  return descendants;
}

export function groupCanvasElements(elements: CanvasElement[], ids: string[]) {
  const selected = ids
    .map((id) => getElementById(elements, id))
    .filter((element): element is CanvasElement => Boolean(element))
    .filter((element) => !element.locked && element.visible);

  if (selected.length < 2) return elements;
  const parentId = selected[0].parentId;
  const sameParent = selected.every((element) => element.parentId === parentId);
  if (!sameParent) return elements;

  const bounds = getSelectionBounds(elements, selected.map((element) => element.id));
  if (!bounds) return elements;

  const groupId = createGroupId();
  const topZIndex = Math.max(...elements.map((element) => element.zIndex), 0) + 1;
  const parent = parentId ? getElementById(elements, parentId) : undefined;
  const parentAbsolute = parent ? getElementAbsolutePoint(elements, parent) : { x: 0, y: 0 };
  const group: GroupElement = {
    id: groupId,
    type: 'group',
    name: `Group ${selected.length}`,
    parentId,
    x: Math.round(bounds.x - parentAbsolute.x),
    y: Math.round(bounds.y - parentAbsolute.y),
    width: Math.round(bounds.width),
    height: Math.round(bounds.height),
    rotation: 0,
    opacity: 1,
    visible: true,
    locked: false,
    zIndex: topZIndex,
  };

  const selectedIds = new Set(selected.map((element) => element.id));
  const nextElements = elements.map((element) => {
    if (!selectedIds.has(element.id)) return element;

    const absolute = getElementAbsolutePoint(elements, element);
    return {
      ...element,
      parentId: groupId,
      x: Math.round(absolute.x - bounds.x),
      y: Math.round(absolute.y - bounds.y),
    };
  });

  return sortElementsForRender([...nextElements, group]);
}

export function ungroupCanvasElement(elements: CanvasElement[], groupId: string) {
  const group = getElementById(elements, groupId);
  if (!group || group.type !== 'group') return elements;

  const descendants = getDescendantIds(elements, groupId);

  return sortElementsForRender(
    elements
      .filter((element) => element.id !== groupId)
      .map((element) => {
        if (!descendants.has(element.id) || element.parentId !== groupId) return element;

        return {
          ...element,
          parentId: group.parentId,
          x: Math.round(group.x + element.x),
          y: Math.round(group.y + element.y),
        };
      }),
  );
}

export function getGroupChildren(elements: CanvasElement[], groupId: string) {
  return elements.filter((element) => element.parentId === groupId);
}
