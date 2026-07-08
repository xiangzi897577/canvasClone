export function EmptyCanvasState() {
  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
      <div className="-mt-4 text-center">
        <p className="mb-5 text-[28px] font-medium leading-none text-slate-500">
          暂无内容
        </p>
        <p className="text-[18px] leading-none text-slate-400">
          右侧画板开始生成你的设计吧
        </p>
      </div>
    </div>
  );
}
