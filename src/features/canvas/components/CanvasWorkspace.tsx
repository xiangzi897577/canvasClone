'use client';

import { useCanvasCommands } from '@/features/canvas/canvas.commands';
import { useCanvasHotkeys } from '@/features/canvas/canvas.hotkeys';
import { useCanvasStore } from '@/features/canvas/canvas.store';
import { CanvasStage } from './CanvasStage';
import { CanvasToolbar } from './CanvasToolbar';
import { EmptyCanvasState } from './EmptyCanvasState';
import { LayerPanel } from './LayerPanel';
import { ZoomControl } from './ZoomControl';

export function CanvasWorkspace() {
  const { state } = useCanvasStore();
  const commands = useCanvasCommands();
  useCanvasHotkeys();

  const { activeTool, elements, pan, selectedIds, zoom } = state;
  const hasElements = elements.length > 0;

  return (
    <section className="relative min-w-0 flex-1 overflow-hidden bg-[#f6f7f9]">
      <CanvasStage
        activeTool={activeTool}
        elements={elements}
        selectedIds={selectedIds}
        zoom={zoom}
        pan={pan}
      />

      {!hasElements && <EmptyCanvasState />}

      <ZoomControl
        zoom={zoom}
        onZoomIn={commands.zoomIn}
        onZoomOut={commands.zoomOut}
        onFit={commands.fitView}
      />

      <LayerPanel />
      <CanvasToolbar />
    </section>
  );
}
