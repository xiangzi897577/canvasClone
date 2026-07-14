import {
  Activity,
  ArrowUp,
  BoxSelect,
  Globe2,
  Mic,
  MousePointer2,
  Paperclip,
  Plus,
  RefreshCw,
} from 'lucide-react';
import type { CanvasRuntimeSnapshot } from '@/features/canvas/types/canvas';

interface RightAgentPanelProps {
  snapshot: CanvasRuntimeSnapshot | null;
}

const toolLabels: Record<string, string> = {
  select: '选择',
  hand: '平移',
  rect: '矩形',
  text: '文本',
  image: '图片',
};

export function RightAgentPanel({ snapshot }: RightAgentPanelProps) {
  const selectedElements = snapshot
    ? snapshot.elements.filter((element) => snapshot.selectedIds.includes(element.id))
    : [];
  const selectedElement = selectedElements[0];
  const lockedCount = snapshot?.elements.filter((element) => element.locked).length ?? 0;
  const hiddenCount = snapshot?.elements.filter((element) => !element.visible).length ?? 0;

  return (
    <aside className="flex w-[520px] shrink-0 flex-col border-l border-[#e8ebf0] bg-white">
      <div className="flex h-[88px] items-center justify-between px-7">
        <h2 className="font-serif text-[34px] font-bold leading-none tracking-normal text-slate-950">
          01Agent
        </h2>
        <div className="flex items-center gap-4">
          <button
            type="button"
            title="历史"
            className="flex h-12 w-12 items-center justify-center rounded-full border border-[#e6e9ee] text-slate-700 transition hover:bg-slate-50"
          >
            <RefreshCw size={20} strokeWidth={2} />
          </button>
          <button
            type="button"
            title="新建"
            className="flex h-12 w-12 items-center justify-center rounded-full border border-[#e6e9ee] text-slate-900 transition hover:bg-slate-50"
          >
            <Plus size={22} strokeWidth={2} />
          </button>
        </div>
      </div>

      <div className="flex flex-1 flex-col px-8 py-8">
        <div className="relative mx-auto mb-9 h-[140px] w-[310px]">
          <div className="absolute left-0 top-10 h-[120px] w-[92px] rotate-[-7deg] rounded-lg bg-slate-950 shadow-panel" />
          <div className="absolute left-[76px] top-3 h-[128px] w-[126px] rotate-[-2deg] rounded-lg border border-slate-200 bg-white p-3 shadow-panel">
            <div className="mb-3 h-4 w-16 rounded bg-slate-950" />
            <div className="mb-2 h-2 w-24 rounded bg-slate-200" />
            <div className="mb-4 h-2 w-20 rounded bg-slate-200" />
            <div className="h-14 rounded bg-blue-600" />
          </div>
          <div className="absolute left-[180px] top-16 h-[98px] w-[112px] rotate-[3deg] rounded-lg bg-[#fff1dc] shadow-panel">
            <div className="m-4 h-12 rounded bg-[#1f2937]" />
          </div>
          <div className="absolute right-0 top-14 h-[126px] w-[92px] rotate-[8deg] rounded-lg bg-blue-600 shadow-panel">
            <div className="m-3 h-10 rounded bg-white/90" />
            <div className="mx-3 mt-4 h-3 rounded bg-white/70" />
            <div className="mx-3 mt-2 h-3 rounded bg-white/70" />
          </div>
        </div>

        <h3 className="mb-4 text-center text-[28px] font-semibold leading-none text-slate-950">
          创作助手
        </h3>
        <p className="mb-7 text-center text-[17px] leading-7 text-slate-400">
          围绕主题或素材，开始图文内容创作 |
        </p>

        <div className="rounded-lg border border-[#e7ebf0] bg-[#fbfcfd] p-4">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2 text-[15px] font-semibold text-slate-900">
              <Activity size={17} strokeWidth={2} />
              画布实时监测
            </div>
            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[12px] font-medium text-emerald-700">
              live
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-md border border-slate-200 bg-white p-3">
              <div className="mb-2 flex items-center gap-2 text-[12px] text-slate-400">
                <BoxSelect size={14} />
                元素数量
              </div>
              <div className="text-[22px] font-semibold text-slate-950">
                {snapshot?.elements.length ?? 0}
              </div>
            </div>
            <div className="rounded-md border border-slate-200 bg-white p-3">
              <div className="mb-2 flex items-center gap-2 text-[12px] text-slate-400">
                <MousePointer2 size={14} />
                选中数量
              </div>
              <div className="text-[22px] font-semibold text-slate-950">
                {snapshot ? snapshot.selectedIds.length : 0}
              </div>
            </div>
            <div className="rounded-md border border-slate-200 bg-white p-3">
              <div className="mb-2 text-[12px] text-slate-400">当前工具</div>
              <div className="text-[22px] font-semibold text-slate-950">
                {snapshot ? toolLabels[snapshot.activeTool] : '-'}
              </div>
            </div>
            <div className="rounded-md border border-slate-200 bg-white p-3">
              <div className="mb-2 text-[12px] text-slate-400">缩放 / 偏移</div>
              <div className="text-[18px] font-semibold text-slate-950">
                {snapshot
                  ? `${Math.round(snapshot.zoom * 100)}% · ${Math.round(snapshot.pan.x)}, ${Math.round(snapshot.pan.y)}`
                  : '-'}
              </div>
            </div>
          </div>
          <div className="mt-3 rounded-md border border-slate-200 bg-white p-3">
            <div className="mb-2 text-[12px] text-slate-400">选中元素</div>
            <div className="truncate text-[15px] font-medium text-slate-900">
              {selectedElements.length > 1
                ? `${selectedElements.length} 个元素 · 可编组/整体移动`
                : selectedElement
                ? `${selectedElement.name} · ${selectedElement.type} · x:${selectedElement.x} y:${selectedElement.y}`
                : '未选中'}
            </div>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <div className="rounded-md border border-slate-200 bg-white p-3">
              <div className="mb-2 text-[12px] text-slate-400">锁定元素</div>
              <div className="text-[18px] font-semibold text-slate-950">{lockedCount}</div>
            </div>
            <div className="rounded-md border border-slate-200 bg-white p-3">
              <div className="mb-2 text-[12px] text-slate-400">隐藏元素</div>
              <div className="text-[18px] font-semibold text-slate-950">{hiddenCount}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-[#f0f2f5] p-7">
        <div className="flex h-[164px] flex-col justify-between rounded-lg border border-[#e7ebf0] bg-white p-5 shadow-sm">
          <textarea
            aria-label="创作需求"
            placeholder="请输入你的创作需求"
            className="h-20 resize-none border-0 bg-transparent text-[17px] leading-7 text-slate-700 outline-none placeholder:text-slate-400"
          />
          <div className="flex items-center justify-between">
            <button
              type="button"
              title="附件"
              className="flex h-10 w-10 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            >
              <Paperclip size={20} strokeWidth={2} />
            </button>
            <div className="flex items-center gap-3">
              <button
                type="button"
                title="语言"
                className="relative flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-700"
              >
                <Globe2 size={20} strokeWidth={2} />
                <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-emerald-500" />
              </button>
              <button
                type="button"
                title="语音"
                className="flex h-10 w-10 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <Mic size={19} strokeWidth={2} />
              </button>
              <button
                type="button"
                title="发送"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-black text-white transition hover:bg-slate-800"
              >
                <ArrowUp size={20} strokeWidth={2.2} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
