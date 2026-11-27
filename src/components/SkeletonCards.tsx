type SkeletonVariant = 'lesson' | 'article' | 'day' | 'stat' | 'flashcard';

function SkeletonCard({ variant, index, label }: { variant: SkeletonVariant; index: number; label?: string }) {
  if (variant === 'day') {
    return (
      <div className="flex min-h-28 items-center gap-4 rounded-2xl bg-white p-5 shadow-soft dark:bg-slate-900">
        <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-brand-50 font-bold text-brand-600 dark:bg-slate-800">{index + 1}</div>
        <div className="min-w-0 flex-1 space-y-3">
          <div className="text-xs font-semibold text-slate-400">День {index + 1}</div>
          <div className="h-5 w-3/4 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
        </div>
      </div>
    );
  }

  if (variant === 'stat') {
    return (
      <div className="rounded-2xl bg-white p-6 shadow-soft dark:bg-slate-900">
        {label ? <div className="text-sm text-slate-500">{label}</div> : <div className="h-3 w-2/3 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />}
        <div className="mt-4 h-7 w-1/2 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
      </div>
    );
  }

  if (variant === 'flashcard') {
    return (
      <div className="grid min-h-64 place-items-center rounded-3xl bg-brand-50 p-8 shadow-soft dark:bg-slate-900">
        <div className="w-full space-y-4">
          <div className="mx-auto h-8 w-2/3 animate-pulse rounded bg-brand-100 dark:bg-slate-700" />
          <div className="mx-auto h-4 w-1/3 animate-pulse rounded bg-brand-100 dark:bg-slate-700" />
        </div>
      </div>
    );
  }

  return (
    <article className="overflow-hidden rounded-2xl bg-white shadow-soft dark:bg-slate-900">
      <div className="h-48 animate-pulse bg-slate-200 dark:bg-slate-800" />
      <div className="space-y-4 p-6">
        <div className="h-3 w-1/3 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
        <div className="h-6 w-4/5 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
        <div className="h-4 w-full animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
        <div className="h-4 w-2/3 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
      </div>
    </article>
  );
}

export function SkeletonCards({
  count,
  variant,
  className,
  labels,
}: {
  count: number;
  variant: SkeletonVariant;
  className: string;
  labels?: string[];
}) {
  return (
    <div className={className} aria-busy="true" aria-label="Загружаем содержимое">
      {Array.from({ length: count }, (_, index) => (
        <SkeletonCard key={`${variant}-${index}`} variant={variant} index={index} label={labels?.[index]} />
      ))}
    </div>
  );
}
