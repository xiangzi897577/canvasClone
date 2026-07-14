import { Group, PointerEvent } from 'leafer-ui';
import type { CanvasElement } from '@/features/canvas/types/canvas';
import { createLeaferElement, type LeaferCanvasNode } from './elementFactory';
import { sortElementsForRender } from './layerManager';

interface RenderMockElementsOptions {
  scene: Group;
  elements: CanvasElement[];
  onSelect: (id: string, additive: boolean) => void;
}

export interface MockRenderHandle {
  updateSelection: (ids: string[]) => void;
  moveElement: (id: string, patch: Pick<CanvasElement, 'x' | 'y'>) => void;
  destroy: () => void;
}

export function renderMockElements({
  scene,
  elements,
  onSelect,
}: RenderMockElementsOptions): MockRenderHandle {
  scene.clear();

  const nodes = new Map<string, LeaferCanvasNode>();
  const childrenByParent = new Map<string, CanvasElement[]>();

  elements.forEach((element) => {
    if (!element.parentId) return;

    const children = childrenByParent.get(element.parentId) ?? [];
    children.push(element);
    childrenByParent.set(element.parentId, children);
  });

  const updateSelection = (_ids: string[]) => {
    void _ids;
  };

  const addElement = (element: CanvasElement, parent: Group) => {
    if (!element.visible) return;

    const node = createLeaferElement(element);
    nodes.set(element.id, node);

    node.on(PointerEvent.TAP, (event: PointerEvent) => {
      event.stop();
      onSelect(element.id, event.shiftKey || event.ctrlKey || event.metaKey);
    });

    parent.add(node);

    if (node instanceof Group) {
      sortElementsForRender(childrenByParent.get(element.id) ?? []).forEach((child) => {
        addElement(child, node);
      });
    }
  };

  sortElementsForRender(elements)
    .filter((element) => !element.parentId)
    .forEach((element) => addElement(element, scene));

  return {
    updateSelection,
    moveElement: (id, patch) => {
      const node = nodes.get(id);
      if (!node) return;
      node.x = patch.x;
      node.y = patch.y;
      updateSelection([id]);
    },
    destroy: () => {
      scene.clear();
      nodes.clear();
    },
  };
}
