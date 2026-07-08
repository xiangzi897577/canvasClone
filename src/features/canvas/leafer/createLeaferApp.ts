import { Group, Leafer } from 'leafer-ui';
import type { CanvasPoint } from '@/features/canvas/types/canvas';

export interface LeaferAppHandle {
  app: Leafer;
  scene: Group;
  resize: () => void;
  setPan: (pan: CanvasPoint) => void;
  setZoom: (zoom: number) => void;
  destroy: () => void;
}

export function createLeaferApp(container: HTMLDivElement): LeaferAppHandle {
  const rect = container.getBoundingClientRect();
  const parentRect = container.parentElement?.getBoundingClientRect();
  const width = rect.width || parentRect?.width || 800;
  const height = rect.height || parentRect?.height || 600;
  const app = new Leafer({
    view: container,
    width,
    height,
    fill: '#f6f7f9',
    move: {
      drag: false,
      dragOut: false,
    },
  });

  const scene = new Group({
    name: 'canvas-scene',
    x: 96,
    y: 96,
    scaleX: 0.5,
    scaleY: 0.5,
  });

  app.add(scene);

  const resize = () => {
    const nextRect = container.getBoundingClientRect();
    const nextParentRect = container.parentElement?.getBoundingClientRect();
    app.resize({
      width: nextRect.width || nextParentRect?.width || width,
      height: nextRect.height || nextParentRect?.height || height,
    });
  };

  return {
    app,
    scene,
    resize,
    setPan: (pan) => {
      scene.x = pan.x;
      scene.y = pan.y;
      app.forceRender();
    },
    setZoom: (zoom) => {
      scene.scaleX = zoom;
      scene.scaleY = zoom;
      app.forceRender();
    },
    destroy: () => {
      app.destroy();
    },
  };
}
