import { Group, Rect, Text } from 'leafer-ui';
import type { CanvasElement } from '@/features/canvas/types/canvas';

export type LeaferCanvasNode = Group | Rect | Text;

export function createLeaferElement(element: CanvasElement): LeaferCanvasNode {
  const base = {
    id: element.id,
    name: element.name,
    x: element.x,
    y: element.y,
    width: element.width,
    height: element.height,
    rotation: element.rotation ?? 0,
    visible: element.visible,
    locked: element.locked,
    draggable: false,
    cursor: element.locked ? 'not-allowed' : 'move',
  };

  if (element.type === 'text') {
    return new Text({
      ...base,
      text: element.text ?? '',
      fill: element.color ?? '#111827',
      fontSize: element.fontSize ?? 28,
      fontWeight: element.fontWeight ?? '600',
      lineHeight: 1.15,
    });
  }

  if (element.type === 'image') {
    const group = new Group(base);
    const placeholder = new Rect({
      x: 0,
      y: 0,
      width: element.width,
      height: element.height,
      fill: element.fill ?? '#f3f4f6',
      stroke: element.stroke ?? '#d1d5db',
      strokeWidth: element.strokeWidth ?? 1,
      cornerRadius: element.radius ?? 16,
    });
    const label = new Text({
      x: 0,
      y: element.height / 2 - 12,
      width: element.width,
      height: 28,
      text: 'Image',
      fill: '#94a3b8',
      fontSize: 22,
      fontWeight: '600',
      textAlign: 'center',
    });

    group.add(placeholder);
    group.add(label);
    return group;
  }

  return new Rect({
    ...base,
    fill: element.fill ?? '#ffffff',
    stroke: element.stroke ?? '#e5e7eb',
    strokeWidth: element.strokeWidth ?? 1,
    cornerRadius: element.radius ?? 0,
  });
}
