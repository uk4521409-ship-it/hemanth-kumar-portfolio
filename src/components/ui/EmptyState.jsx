export default function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  tone = 'default',
}) {
  const borderClass =
    tone === 'error'
      ? 'border-rose-500/30 bg-rose-950/20'
      : 'border-slate-800/90 bg-navy-850/60'
  const iconWrapClass =
    tone === 'error'
      ? 'border-rose-500/30 bg-rose-500/10 text-rose-400'
      : 'border-electric-400/20 bg-electric-500/10 text-electric-400'

  return (
    <div
      className={`flex flex-col items-center justify-center rounded-2xl border px-6 py-14 text-center ${borderClass}`}
    >
      {Icon && (
        <div
          className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl border ${iconWrapClass}`}
        >
          <Icon className="h-6 w-6" />
        </div>
      )}
      <h3 className="text-lg font-semibold text-white">{title}</h3>
      {description && (
        <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-400">
          {description}
        </p>
      )}
      {action && <div className="mt-6 flex flex-wrap items-center justify-center gap-3">{action}</div>}
    </div>
  )
}
