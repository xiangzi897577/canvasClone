import {
  CircleHelp,
  ImageIcon,
  Keyboard,
  Layers,
  MessageSquare,
  PenLine,
  Shapes,
  Type,
} from 'lucide-react';

const railItems = [
  { label: '对话', icon: MessageSquare },
  { label: '图片', icon: ImageIcon },
  { label: '图形', icon: Shapes },
  { label: '文本', icon: Type },
  { label: '画笔', icon: PenLine },
  { label: '图层', icon: Layers },
  { label: '键盘', icon: Keyboard },
  { label: '帮助', icon: CircleHelp },
];

export function RightToolRail() {
  return (
    <aside className="flex w-16 shrink-0 flex-col items-center justify-between border-l border-[#e8ebf0] bg-white py-6">
      <div className="flex flex-col items-center gap-5">
        {railItems.slice(0, 6).map((item, index) => {
          const Icon = item.icon;
          return (
            <button
              key={item.label}
              type="button"
              title={item.label}
              className={`flex h-11 w-11 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 ${
                index === 0 ? 'bg-slate-100 text-slate-900' : ''
              }`}
            >
              <Icon size={23} strokeWidth={1.9} />
            </button>
          );
        })}
      </div>
      <div className="flex flex-col items-center gap-5">
        {railItems.slice(6).map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.label}
              type="button"
              title={item.label}
              className="flex h-11 w-11 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
            >
              <Icon size={22} strokeWidth={1.9} />
            </button>
          );
        })}
      </div>
    </aside>
  );
}
