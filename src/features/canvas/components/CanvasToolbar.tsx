import {
  BringToFront,
  Grid2X2,
  Group,
  Hand,
  ImageIcon,
  MousePointer2,
  Redo2,
  SendToBack,
  Square,
  Type,
  Ungroup,
  Undo2,
} from 'lucide-react';
import { useCanvasCommands } from '@/features/canvas/canvas.commands';
import { useCanvasStore } from '@/features/canvas/canvas.store';
import type { CanvasTool } from '@/features/canvas/types/canvas';

const tools: Array<{ label: string; icon: typeof MousePointer2; value?: CanvasTool }> = [
  { label: '撤销', icon: Undo2 },
  { label: '重做', icon: Redo2 },
  { label: '选择', icon: MousePointer2, value: 'select' },
  { label: '平移', icon: Hand, value: 'hand' },
  { label: '矩形', icon: Square, value: 'rect' },
  { label: '文字', icon: Type, value: 'text' },
  { label: '图片', icon: ImageIcon, value: 'image' },
  { label: '网格', icon: Grid2X2 },
];

export function CanvasToolbar() {
  const { state } = useCanvasStore();
  const commands = useCanvasCommands();
  const selectedCount = state.selectedIds.length;
  const hasSelection = selectedCount > 0;
  const canGroup = selectedCount > 1;
  const canUngroup = state.selectedIds.some(
    (id) => state.elements.find((element) => element.id === id)?.type === 'group',
  );

  return (
    <div className="absolute bottom-8 left-1/2 z-20 flex h-16 -translate-x-1/2 items-center gap-2 rounded-lg border border-[#e6e9ee] bg-white px-4 shadow-canvas">
      {tools.map((tool, index) => {
        const Icon = tool.icon;
        const isActive = tool.value === state.activeTool;
        return (
          <button
            key={`${tool.label}-${index}`}
            type="button"
            title={tool.label}
            onClick={() => {
              if (tool.value) commands.setActiveTool(tool.value);
            }}
            className={`flex h-11 w-11 items-center justify-center rounded-lg transition ${
              isActive
                ? 'bg-slate-900 text-white'
                : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
            } ${!tool.value && index < 2 ? 'text-slate-300' : ''}`}
          >
            <Icon size={21} strokeWidth={2} />
          </button>
        );
      })}
      <div className="mx-1 h-8 w-px bg-slate-200" />
      <button
        type="button"
        title="编组"
        disabled={!canGroup}
        onClick={commands.groupElements}
        className="flex h-11 w-11 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 disabled:cursor-not-allowed disabled:text-slate-300"
      >
        <Group size={20} strokeWidth={2} />
      </button>
      <button
        type="button"
        title="解组"
        disabled={!canUngroup}
        onClick={commands.ungroupElement}
        className="flex h-11 w-11 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 disabled:cursor-not-allowed disabled:text-slate-300"
      >
        <Ungroup size={20} strokeWidth={2} />
      </button>
      <button
        type="button"
        title="置底"
        disabled={!hasSelection}
        onClick={() => commands.sendToBack()}
        className="flex h-11 w-11 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 disabled:cursor-not-allowed disabled:text-slate-300"
      >
        <SendToBack size={20} strokeWidth={2} />
      </button>
      <button
        type="button"
        title="置顶"
        disabled={!hasSelection}
        onClick={() => commands.bringToFront()}
        className="flex h-11 w-11 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 disabled:cursor-not-allowed disabled:text-slate-300"
      >
        <BringToFront size={20} strokeWidth={2} />
      </button>
    </div>
  );
}
