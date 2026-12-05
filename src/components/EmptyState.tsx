export function EmptyState({ title, description }: { title: string; description?: string }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-10 text-center">
      <img src="/empty-list.jpg" alt="" className="h-44 w-auto max-w-[260px] object-contain" />
      <p className="mt-4 text-sm font-medium text-slate-800">{title}</p>
      {description ? <p className="mt-1 max-w-sm text-sm text-slate-500">{description}</p> : null}
    </div>
  );
}
