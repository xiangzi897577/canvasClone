import { Maximize2, Minus, Plus } from 'lucide-react';
import { formatZoom } from '@/features/canvas/utils/canvasMath';

interface ZoomControlProps {
  zoom: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFit: () => void;
}

export function ZoomControl({ zoom, onZoomIn, onZoomOut, onFit }: ZoomControlProps) {
  return (
    <div className="absolute left-6 top-6 z-20 flex h-12 items-center gap-2 rounded-lg border border-[#e7ebf0] bg-white px-3 text-slate-500 shadow-panel">
      <button
        type="button"
        title="缩小"
        onClick={onZoomOut}
        className="flex h-8 w-8 items-center justify-center rounded-lg transition hover:bg-slate-100 hover:text-slate-800"
      >
        <Minus size={17} strokeWidth={2} />
      </button>
      <span className="w-14 text-center text-[15px] font-semibold text-slate-500">
        {formatZoom(zoom)}
      </span>
      <button
        type="button"
        title="放大"
        onClick={onZoomIn}
        className="flex h-8 w-8 items-center justify-center rounded-lg transition hover:bg-slate-100 hover:text-slate-800"
      >
        <Plus size={17} strokeWidth={2} />
      </button>
      <div className="h-6 w-px bg-slate-200" />
      <button
        type="button"
        title="适配画布"
        onClick={onFit}
        className="flex h-8 w-8 items-center justify-center rounded-lg transition hover:bg-slate-100 hover:text-slate-800"
      >
        <Maximize2 size={17} strokeWidth={2} />
      </button>
    </div>
  );
}
