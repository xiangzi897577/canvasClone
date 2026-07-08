import {
  Grid2X2,
  Hand,
  ImageIcon,
  MousePointer2,
  Redo2,
  Square,
  Type,
  Undo2,
} from 'lucide-react';
import type { CanvasTool } from '@/features/canvas/types/canvas';

interface CanvasToolbarProps {
  activeTool: CanvasTool;
  onToolChange: (tool: CanvasTool) => void;
}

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

export function CanvasToolbar({ activeTool, onToolChange }: CanvasToolbarProps) {
  return (
    <div className="absolute bottom-8 left-1/2 z-20 flex h-16 -translate-x-1/2 items-center gap-2 rounded-lg border border-[#e6e9ee] bg-white px-4 shadow-canvas">
      {tools.map((tool, index) => {
        const Icon = tool.icon;
        const isActive = tool.value === activeTool;
        return (
          <button
            key={`${tool.label}-${index}`}
            type="button"
            title={tool.label}
            onClick={() => {
              if (tool.value) onToolChange(tool.value);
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
    </div>
  );
}
