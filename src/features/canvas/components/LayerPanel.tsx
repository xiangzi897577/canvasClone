'use client';

import {
  ArrowDown,
  ArrowDownToLine,
  ArrowUp,
  ArrowUpToLine,
  Eye,
  EyeOff,
  Layers,
  Lock,
  Unlock,
} from 'lucide-react';
import { useCanvasCommands } from '@/features/canvas/canvas.commands';
import { useCanvasStore } from '@/features/canvas/canvas.store';
import { sortElementsForLayerPanel } from '@/features/canvas/leafer/layerManager';

export function LayerPanel() {
  const { state } = useCanvasStore();
  const commands = useCanvasCommands();
  const layers = sortElementsForLayerPanel(state.elements);
  const hasSelection = state.selectedIds.length > 0;

  return (
    <div className="absolute right-6 top-6 z-20 flex w-[260px] flex-col rounded-lg border border-[#e7ebf0] bg-white shadow-panel">
      <div className="flex h-12 items-center justify-between border-b border-slate-100 px-4">
        <div className="flex items-center gap-2 text-[14px] font-semibold text-slate-900">
          <Layers size={16} />
          图层
        </div>
        <span className="text-[12px] text-slate-400">{layers.length}</span>
      </div>

      <div className="max-h-[320px] overflow-y-auto p-2">
        {layers.map((element) => {
          const selected = state.selectedIds.includes(element.id);
          const indent = element.parentId ? 'pl-7' : 'pl-3';

          return (
            <div
              key={element.id}
              className={`mb-1 grid grid-cols-[1fr_auto] items-center rounded-md border px-2 py-2 transition ${
                selected
                  ? 'border-blue-200 bg-blue-50'
                  : 'border-transparent hover:border-slate-200 hover:bg-slate-50'
              }`}
            >
              <button
                type="button"
                title={element.name}
                onClick={(event) => {
                  const mode = event.shiftKey || event.ctrlKey || event.metaKey ? 'toggle' : 'replace';
                  commands.selectElements([element.id], mode);
                }}
                className={`min-w-0 text-left ${indent}`}
              >
                <div className="truncate text-[13px] font-medium text-slate-800">
                  {element.name}
                </div>
                <div className="text-[11px] text-slate-400">
                  {element.type} · z{element.zIndex}
                </div>
              </button>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  title={element.visible ? '隐藏' : '显示'}
                  onClick={() => commands.toggleVisible(element.id)}
                  className="flex h-7 w-7 items-center justify-center rounded-md text-slate-400 hover:bg-white hover:text-slate-800"
                >
                  {element.visible ? <Eye size={14} /> : <EyeOff size={14} />}
                </button>
                <button
                  type="button"
                  title={element.locked ? '解锁' : '锁定'}
                  onClick={() => commands.toggleLocked(element.id)}
                  className="flex h-7 w-7 items-center justify-center rounded-md text-slate-400 hover:bg-white hover:text-slate-800"
                >
                  {element.locked ? <Lock size={14} /> : <Unlock size={14} />}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-4 gap-1 border-t border-slate-100 p-2">
        <button
          type="button"
          title="置底"
          disabled={!hasSelection}
          onClick={() => commands.sendToBack()}
          className="flex h-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900 disabled:cursor-not-allowed disabled:text-slate-300"
        >
          <ArrowDownToLine size={15} />
        </button>
        <button
          type="button"
          title="下移一层"
          disabled={!hasSelection}
          onClick={() => commands.moveBackward()}
          className="flex h-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900 disabled:cursor-not-allowed disabled:text-slate-300"
        >
          <ArrowDown size={15} />
        </button>
        <button
          type="button"
          title="上移一层"
          disabled={!hasSelection}
          onClick={() => commands.moveForward()}
          className="flex h-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900 disabled:cursor-not-allowed disabled:text-slate-300"
        >
          <ArrowUp size={15} />
        </button>
        <button
          type="button"
          title="置顶"
          disabled={!hasSelection}
          onClick={() => commands.bringToFront()}
          className="flex h-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900 disabled:cursor-not-allowed disabled:text-slate-300"
        >
          <ArrowUpToLine size={15} />
        </button>
      </div>
    </div>
  );
}
