'use client';

import { useCallback, useEffect, useState } from 'react';
import { CanvasStage } from './CanvasStage';
import { CanvasToolbar } from './CanvasToolbar';
import { EmptyCanvasState } from './EmptyCanvasState';
import { ZoomControl } from './ZoomControl';
import {
  mockCanvasElements,
  SHOW_MOCK_ELEMENTS,
} from '@/features/canvas/mock/canvasMockData';
import type {
  CanvasElement,
  CanvasPoint,
  CanvasRuntimeSnapshot,
  CanvasTool,
} from '@/features/canvas/types/canvas';
import { clampZoom, ZOOM_STEP } from '@/features/canvas/utils/canvasMath';

interface CanvasWorkspaceProps {
  activeTool: CanvasTool;
  onToolChange: (tool: CanvasTool) => void;
  onSnapshotChange: (snapshot: CanvasRuntimeSnapshot) => void;
}

export function CanvasWorkspace({
  activeTool,
  onToolChange,
  onSnapshotChange,
}: CanvasWorkspaceProps) {
  const [elements, setElements] = useState<CanvasElement[]>(
    SHOW_MOCK_ELEMENTS ? mockCanvasElements : [],
  );
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(0.5);
  const [pan, setPan] = useState<CanvasPoint>({ x: 96, y: 96 });

  const hasElements = elements.length > 0;
  const handleElementMove = useCallback((id: string, patch: Pick<CanvasElement, 'x' | 'y'>) => {
    setElements((current) =>
      current.map((element) =>
        element.id === id ? { ...element, ...patch } : element,
      ),
    );
  }, []);

  useEffect(() => {
    onSnapshotChange({
      elements,
      selectedElementId,
      activeTool,
      zoom,
      pan,
    });
  }, [activeTool, elements, onSnapshotChange, pan, selectedElementId, zoom]);

  return (
    <section className="relative min-w-0 flex-1 overflow-hidden bg-[#f6f7f9]">
      <CanvasStage
        activeTool={activeTool}
        elements={elements}
        selectedElementId={selectedElementId}
        zoom={zoom}
        pan={pan}
        onPanChange={setPan}
        onSelectElement={setSelectedElementId}
        onElementMove={handleElementMove}
      />

      {!hasElements && <EmptyCanvasState />}

      <ZoomControl
        zoom={zoom}
        onZoomIn={() => setZoom((value) => clampZoom(value + ZOOM_STEP))}
        onZoomOut={() => setZoom((value) => clampZoom(value - ZOOM_STEP))}
        onFit={() => {
          setZoom(0.5);
          setPan({ x: 96, y: 96 });
        }}
      />

      <CanvasToolbar activeTool={activeTool} onToolChange={onToolChange} />
    </section>
  );
}
