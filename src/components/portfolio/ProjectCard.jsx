import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Calendar, ExternalLink, Github, Layers } from 'lucide-react'
import { ProjectStatusBadge } from '../ui/StatusBadge'
import { formatDisplayDate } from '../../utils/validators'

export default function ProjectCard({ project, index = 0 }) {
  const [imageError, setImageError] = useState(false)
  const hasValidImage = Boolean(project.imageUrl) && !imageError
  const visibleTech = project.technologies.slice(0, 4)
  const extraTechCount = Math.max(0, project.technologies.length - visibleTech.length)

  return (
    <article
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-800/90 bg-navy-850/75 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-electric-400/50 hover:shadow-glow animate-fade-up"
      style={{ animationDelay: `${Math.min(index * 60, 300)}ms` }}
    >
      {/* Thumbnail */}
      <Link
        to={`/projects/${project.id}`}
        className="relative block aspect-video w-full overflow-hidden border-b border-slate-800/80 bg-navy-950"
      >
        {hasValidImage ? (
          <img
            src={project.imageUrl}
            alt={`${project.title} screenshot`}
            loading="lazy"
            onError={() => setImageError(true)}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="bg-grid-pattern relative flex h-full w-full items-center justify-center bg-gradient-to-br from-navy-800 via-navy-900 to-navy-950">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_25%,rgba(37,99,235,0.28),transparent_60%)]" />
            <div className="relative flex flex-col items-center gap-2 text-slate-400">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-electric-400/30 bg-electric-500/10 text-electric-300">
                <Layers className="h-6 w-6" />
              </div>
              <span className="font-mono text-xs tracking-wide text-slate-400">
                {project.category}
              </span>
            </div>
          </div>
        )}

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-navy-950/70 to-transparent" />
        <span className="absolute left-3 top-3 rounded-full border border-slate-700/70 bg-navy-950/80 px-2.5 py-0.5 text-[11px] font-medium text-electric-300 backdrop-blur-md">
          {project.category}
        </span>
      </Link>

      {/* Body */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2">
          <ProjectStatusBadge status={project.status} />
          <span className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-400">
            <Calendar className="h-3 w-3 text-slate-500" />
            {formatDisplayDate(project.completionDate)}
          </span>
        </div>

        <Link to={`/projects/${project.id}`} className="mt-3 block">
          <h3 className="text-lg font-bold tracking-tight text-white transition-colors group-hover:text-electric-300">
            {project.title}
          </h3>
        </Link>

        <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-400">
          {project.shortDescription}
        </p>

        {/* Technology tags */}
        {visibleTech.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {visibleTech.map((tech) => (
              <span
                key={tech}
                className="rounded-md border border-electric-400/20 bg-electric-500/10 px-2 py-0.5 font-mono text-[11px] font-medium text-electric-300"
              >
                {tech}
              </span>
            ))}
            {extraTechCount > 0 && (
              <span className="rounded-md border border-slate-700/70 bg-navy-800 px-2 py-0.5 font-mono text-[11px] text-slate-400">
                +{extraTechCount}
              </span>
            )}
          </div>
        )}

        {/* Action buttons */}
        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-800/80 pt-4">
          <Link
            to={`/projects/${project.id}`}
            className="btn-primary flex-1 whitespace-nowrap px-3 py-2 text-xs"
          >
            View Details
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>

          {project.githubUrl ? (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="btn-secondary whitespace-nowrap px-3 py-2 text-xs"
              aria-label={`${project.title} GitHub repository`}
            >
              <Github className="h-3.5 w-3.5" />
              GitHub
            </a>
          ) : (
            <span
              className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-lg border border-slate-800 bg-navy-900/60 px-3 py-2 text-xs font-medium text-slate-500"
              title="GitHub link not provided"
            >
              <Github className="h-3.5 w-3.5" />
              GitHub
            </span>
          )}

          {project.liveDemoUrl ? (
            <a
              href={project.liveDemoUrl}
              target="_blank"
              rel="noreferrer"
              className="btn-secondary whitespace-nowrap px-3 py-2 text-xs"
              aria-label={`${project.title} live demo`}
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Live Demo
            </a>
          ) : (
            <span
              className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-lg border border-slate-800 bg-navy-900/60 px-3 py-2 text-xs font-medium text-slate-500"
              title="Live demo not provided"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Live Demo
            </span>
          )}
        </div>
      </div>
    </article>
  )
}
