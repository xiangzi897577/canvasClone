import { ChevronDown, Download, Share2 } from 'lucide-react';

export function TopBar() {
  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-[#e8ebf0] bg-white px-12">
      <h1 className="text-[22px] font-bold leading-none tracking-normal text-slate-950">
        01Canvas
      </h1>
      <div className="flex items-center gap-4">
        <button
          type="button"
          className="flex h-10 items-center gap-2 rounded-lg border border-[#e6e9ee] bg-white px-4 text-[15px] font-medium text-slate-700 shadow-sm transition hover:bg-slate-50"
        >
          <Share2 size={18} strokeWidth={2} />
          分享
        </button>
        <button
          type="button"
          className="flex h-10 items-center gap-2 rounded-lg bg-[#7b7d82] px-4 text-[15px] font-semibold text-white shadow-sm transition hover:bg-[#686b70]"
        >
          <Download size={18} strokeWidth={2} />
          导出
          <ChevronDown size={16} strokeWidth={2} />
        </button>
      </div>
    </header>
  );
}
