import { Group, PointerEvent, Rect } from 'leafer-ui';
import type { CanvasElement } from '@/features/canvas/types/canvas';
import { createLeaferElement, type LeaferCanvasNode } from './elementFactory';

interface RenderMockElementsOptions {
  scene: Group;
  elements: CanvasElement[];
  onSelect: (id: string | null) => void;
}

export interface MockRenderHandle {
  updateSelection: (id: string | null) => void;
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
  const selectionBox = new Rect({
    name: 'selection-box',
    x: 0,
    y: 0,
    width: 0,
    height: 0,
    fill: 'rgba(37, 99, 235, 0.05)',
    stroke: '#2563eb',
    strokeWidth: 2,
    dashPattern: [7, 5],
    visible: false,
    hittable: false,
  });

  const updateSelection = (id: string | null) => {
    const node = id ? nodes.get(id) : undefined;
    if (!node) {
      selectionBox.visible = false;
      return;
    }

    selectionBox.set({
      x: node.x ?? 0,
      y: node.y ?? 0,
      width: node.width ?? 0,
      height: node.height ?? 0,
      rotation: node.rotation ?? 0,
      visible: true,
    });
  };

  elements
    .filter((element) => element.visible)
    .sort((a, b) => a.zIndex - b.zIndex)
    .forEach((element) => {
      const node = createLeaferElement(element);
      nodes.set(element.id, node);

      const selectNode = () => {
        onSelect(element.id);
        updateSelection(element.id);
      };

      node.on(PointerEvent.DOWN, selectNode);
      node.on(PointerEvent.TAP, (event: PointerEvent) => {
        event.stop();
        selectNode();
      });

      scene.add(node);
    });

  scene.add(selectionBox);

  return {
    updateSelection,
    moveElement: (id, patch) => {
      const node = nodes.get(id);
      if (!node) return;
      node.x = patch.x;
      node.y = patch.y;
      updateSelection(id);
    },
    destroy: () => {
      scene.clear();
      nodes.clear();
    },
  };
}
