export function ProjectStatusBadge({ status }) {
  const isCompleted = status === 'Completed'
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
        isCompleted
          ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
          : 'border-amber-500/30 bg-amber-500/10 text-amber-300'
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          isCompleted ? 'bg-emerald-400' : 'bg-amber-400 animate-pulse'
        }`}
      />
      {isCompleted ? 'Completed' : 'In Progress'}
    </span>
  )
}

export function PublishBadge({ published }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
        published
          ? 'border-electric-400/30 bg-electric-500/15 text-electric-300'
          : 'border-slate-600/50 bg-slate-700/30 text-slate-300'
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          published ? 'bg-electric-400' : 'bg-slate-400'
        }`}
      />
      {published ? 'Published' : 'Draft'}
    </span>
  )
}
