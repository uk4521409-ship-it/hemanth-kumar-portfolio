import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ExternalLink, Github, Layers, Star } from 'lucide-react'
import { ProjectStatusBadge } from '../ui/StatusBadge'
import { formatDisplayDate } from '../../utils/validators'

export default function ProjectCard({ project }) {
  const [imageError, setImageError] = useState(false)
  const hasValidImage = Boolean(project.imageUrl) && !imageError
  const isExternalPreview = Boolean(project.isExternalPreview)
  const visibleTech = (project.technologies || []).slice(0, 5)
  const extraTechCount = Math.max(0, (project.technologies || []).length - visibleTech.length)

  const thumbnailContent = hasValidImage ? (
    <img
      src={project.imageUrl}
      alt={`${project.title} screenshot`}
      loading="lazy"
      onError={() => setImageError(true)}
      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
    />
  ) : (
    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-navy-800 via-navy-900 to-navy-950">
      <div className="flex flex-col items-center gap-2 text-slate-400">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-700/80 bg-navy-800/80 text-electric-300">
          <Layers className="h-5 w-5" />
        </div>
        <span className="font-mono text-xs text-slate-400">{project.category}</span>
      </div>
    </div>
  )

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-slate-800/85 bg-navy-850/75 transition-colors duration-200 hover:border-electric-400/45">
      {/* Thumbnail */}
      {isExternalPreview ? (
        <div className="relative block aspect-video w-full overflow-hidden border-b border-slate-800/80 bg-navy-950">
          {thumbnailContent}
          <div className="absolute left-3 top-3 flex items-center gap-1.5">
            <span className="rounded-md border border-slate-700/80 bg-navy-950/90 px-2 py-0.5 text-[11px] font-medium text-slate-200">
              {project.category}
            </span>
            {project.featured && (
              <span className="inline-flex items-center gap-1 rounded-md border border-electric-400/35 bg-electric-500/20 px-2 py-0.5 text-[11px] font-medium text-electric-300">
                <Star className="h-3 w-3" />
                Featured
              </span>
            )}
          </div>
        </div>
      ) : (
        <Link
          to={`/projects/${project.id}`}
          className="relative block aspect-video w-full overflow-hidden border-b border-slate-800/80 bg-navy-950"
        >
          {thumbnailContent}
          <div className="absolute left-3 top-3 flex items-center gap-1.5">
            <span className="rounded-md border border-slate-700/80 bg-navy-950/90 px-2 py-0.5 text-[11px] font-medium text-slate-200">
              {project.category}
            </span>
            {project.featured && (
              <span className="inline-flex items-center gap-1 rounded-md border border-electric-400/35 bg-electric-500/20 px-2 py-0.5 text-[11px] font-medium text-electric-300">
                <Star className="h-3 w-3" />
                Featured
              </span>
            )}
          </div>
        </Link>
      )}

      {/* Body */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2">
          <ProjectStatusBadge status={project.status} />
          {project.completionDate && (
            <span className="font-mono text-[11px] text-slate-400">
              {formatDisplayDate(project.completionDate)}
            </span>
          )}
        </div>

        <h3 className="mt-3 text-lg font-semibold tracking-tight text-white">
          {isExternalPreview ? (
            project.title
          ) : (
            <Link
              to={`/projects/${project.id}`}
              className="transition-colors hover:text-electric-300"
            >
              {project.title}
            </Link>
          )}
        </h3>

        <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-400">
          {project.shortDescription}
        </p>

        {/* Technologies */}
        {visibleTech.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {visibleTech.map((tech) => (
              <span
                key={tech}
                className="rounded-md border border-slate-700/70 bg-navy-900/90 px-2 py-0.5 font-mono text-[11px] text-slate-300"
              >
                {tech}
              </span>
            ))}
            {extraTechCount > 0 && (
              <span className="rounded-md border border-slate-700/70 bg-navy-900/90 px-2 py-0.5 font-mono text-[11px] text-slate-400">
                +{extraTechCount}
              </span>
            )}
          </div>
        )}

        {/* Action buttons — Live Demo shown ONLY when available */}
        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-800/80 pt-4">
          {!isExternalPreview && (
            <Link
              to={`/projects/${project.id}`}
              className="btn-primary px-3.5 py-2 text-xs"
            >
              View Details
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}

          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="btn-secondary px-3.5 py-2 text-xs"
              aria-label={`${project.title} GitHub repository`}
            >
              <Github className="h-3.5 w-3.5" />
              GitHub
            </a>
          )}

          {project.liveDemoUrl && (
            <a
              href={project.liveDemoUrl}
              target="_blank"
              rel="noreferrer"
              className={`${
                isExternalPreview ? 'btn-primary' : 'btn-secondary'
              } px-3.5 py-2 text-xs`}
              aria-label={`${project.title} live demo`}
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Live Demo
            </a>
          )}
        </div>
      </div>
    </article>
  )
}
