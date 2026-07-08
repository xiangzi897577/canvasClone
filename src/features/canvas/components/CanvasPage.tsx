'use client';

import { useState } from 'react';
import type { CanvasRuntimeSnapshot, CanvasTool } from '@/features/canvas/types/canvas';
import { CanvasWorkspace } from './CanvasWorkspace';
import { RightAgentPanel } from './RightAgentPanel';
import { RightToolRail } from './RightToolRail';
import { TopBar } from './TopBar';

export function CanvasPage() {
  const [activeTool, setActiveTool] = useState<CanvasTool>('select');
  const [snapshot, setSnapshot] = useState<CanvasRuntimeSnapshot | null>(null);

  return (
    <main className="flex h-screen w-screen overflow-hidden bg-[#f5f6f8] text-slate-900">
      <section className="flex min-w-0 flex-1 flex-col">
        <TopBar />
        <div className="flex min-h-0 flex-1 overflow-hidden">
          <CanvasWorkspace
            activeTool={activeTool}
            onToolChange={setActiveTool}
            onSnapshotChange={setSnapshot}
          />
          <RightAgentPanel snapshot={snapshot} />
          <RightToolRail />
        </div>
      </section>
    </main>
  );
}
