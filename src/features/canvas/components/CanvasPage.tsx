'use client';

import { useMemo } from 'react';
import { useCanvasStore, CanvasStoreProvider } from '@/features/canvas/canvas.store';
import { CanvasWorkspace } from './CanvasWorkspace';
import { RightAgentPanel } from './RightAgentPanel';
import { RightToolRail } from './RightToolRail';
import { TopBar } from './TopBar';

export function CanvasPage() {
  return (
    <CanvasStoreProvider>
      <CanvasPageContent />
    </CanvasStoreProvider>
  );
}

function CanvasPageContent() {
  const { state } = useCanvasStore();
  const snapshot = useMemo(
    () => ({
      elements: state.elements,
      selectedIds: state.selectedIds,
      activeTool: state.activeTool,
      zoom: state.zoom,
      pan: state.pan,
    }),
    [state.activeTool, state.elements, state.pan, state.selectedIds, state.zoom],
  );

  return (
    <main className="flex h-screen w-screen overflow-hidden bg-[#f5f6f8] text-slate-900">
      <section className="flex min-w-0 flex-1 flex-col">
        <TopBar />
        <div className="flex min-h-0 flex-1 overflow-hidden">
          <CanvasWorkspace />
          <RightAgentPanel snapshot={snapshot} />
          <RightToolRail />
        </div>
      </section>
    </main>
  );
}
