import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Calendar,
  ExternalLink,
  Github,
  Star,
  UserCheck,
} from 'lucide-react'
import { ProjectStatusBadge } from '../ui/StatusBadge'
import { formatDisplayDate } from '../../utils/validators'

function deriveDisplaySlug(project) {
  if (project.repoSlug) return project.repoSlug
  if (project.liveDemoUrl) {
    try {
      const url = new URL(project.liveDemoUrl)
      return url.hostname + (url.pathname !== '/' ? url.pathname.replace(/\/$/, '') : '')
    } catch {
      return ''
    }
  }
  if (project.githubUrl) {
    try {
      const url = new URL(project.githubUrl)
      return url.pathname.replace(/^\//, '').replace(/\/$/, '')
    } catch {
      return ''
    }
  }
  return project.category || 'project'
}

export default function ProjectCard({ project, variant = 'default' }) {
  const [imageError, setImageError] = useState(false)
  const hasValidImage = Boolean(project.imageUrl) && !imageError
  const isExternalPreview = Boolean(project.isExternalPreview)
  const isSpotlight = variant === 'spotlight'
  const visibleTech = (project.technologies || []).slice(0, isSpotlight ? 6 : 5)
  const extraTechCount = Math.max(
    0,
    (project.technologies || []).length - visibleTech.length
  )
  const slug = deriveDisplaySlug(project)

  const thumbnailInner = hasValidImage ? (
    <img
      src={project.imageUrl}
      alt={`${project.title} screenshot`}
      loading="lazy"
      onError={() => setImageError(true)}
      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
    />
  ) : (
    <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-navy-800/95 via-navy-900 to-navy-950 p-4 sm:p-5">
      {/* Subtle browser chrome */}
      <div className="flex items-center gap-2 rounded-lg border border-slate-700/60 bg-navy-950/70 px-3 py-1.5">
        <span className="flex items-center gap-1" aria-hidden="true">
          <span className="h-2 w-2 rounded-full bg-slate-600/80" />
          <span className="h-2 w-2 rounded-full bg-slate-600/80" />
          <span className="h-2 w-2 rounded-full bg-slate-600/80" />
        </span>
        <span className="truncate font-mono text-[10px] text-slate-400">
          {slug}
        </span>
      </div>

      {/* Typography preview centerpiece */}
      <div className="my-auto py-3">
        <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-electric-400">
          {project.category}
        </span>
        <p
          className={`mt-1 line-clamp-2 font-bold tracking-tight text-white/95 ${
            isSpotlight ? 'text-xl sm:text-2xl' : 'text-lg'
          }`}
        >
          {project.title}
        </p>
      </div>

      {/* Bottom mini tech preview */}
      <div className="flex flex-wrap gap-1.5">
        {(project.technologies || []).slice(0, 3).map((tech) => (
          <span
            key={tech}
            className="rounded border border-electric-400/20 bg-electric-500/10 px-2 py-0.5 font-mono text-[10px] text-electric-300"
          >
            {tech}
          </span>
        ))}
      </div>
    </div>
  )

  const badgeOverlay = hasValidImage && project.featured ? (
    <div className="absolute right-3 top-3 flex items-center gap-1.5">
      <span className="inline-flex items-center gap-1 rounded-md border border-electric-400/40 bg-navy-950/90 px-2 py-0.5 text-[11px] font-medium text-electric-300 backdrop-blur-sm">
        <Star className="h-3 w-3" />
        Featured
      </span>
    </div>
  ) : null

  const mediaElement = isExternalPreview ? (
    <div
      className={`relative block overflow-hidden bg-navy-950 ${
        isSpotlight
          ? 'aspect-video border-b border-slate-800/80 md:col-span-6 md:aspect-auto md:min-h-[260px] md:border-b-0 md:border-r'
          : 'aspect-video w-full border-b border-slate-800/80'
      }`}
    >
      {thumbnailInner}
      {badgeOverlay}
    </div>
  ) : (
    <Link
      to={`/projects/${project.id}`}
      className={`relative block overflow-hidden bg-navy-950 ${
        isSpotlight
          ? 'aspect-video border-b border-slate-800/80 md:col-span-6 md:aspect-auto md:min-h-[260px] md:border-b-0 md:border-r'
          : 'aspect-video w-full border-b border-slate-800/80'
      }`}
    >
      {thumbnailInner}
      {badgeOverlay}
    </Link>
  )

  return (
    <article
      className={`group overflow-hidden rounded-xl border border-slate-800/90 bg-navy-850/80 transition-colors duration-200 hover:border-electric-400/45 ${
        isSpotlight ? 'grid md:grid-cols-12' : 'flex h-full flex-col'
      }`}
    >
      {mediaElement}

      {/* Body */}
      <div
        className={`flex flex-1 flex-col ${
          isSpotlight ? 'justify-between p-6 sm:p-7 md:col-span-6' : 'p-5'
        }`}
      >
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <ProjectStatusBadge status={project.status} />
              <span className="rounded-md border border-slate-700/70 bg-navy-900 px-2 py-0.5 text-[11px] font-medium text-slate-300">
                {project.category}
              </span>
              {!hasValidImage && project.featured && (
                <span className="inline-flex items-center gap-1 rounded-md border border-electric-400/35 bg-electric-500/15 px-2 py-0.5 text-[11px] font-medium text-electric-300">
                  <Star className="h-3 w-3" />
                  Featured
                </span>
              )}
            </div>
            {project.completionDate && (
              <span className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-400">
                <Calendar className="h-3 w-3 text-slate-500" />
                {formatDisplayDate(project.completionDate)}
              </span>
            )}
          </div>

          <h3
            className={`mt-3.5 font-bold tracking-tight text-white ${
              isSpotlight ? 'text-xl sm:text-2xl' : 'text-lg'
            }`}
          >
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

          {project.role && (
            <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-slate-400">
              <UserCheck className="h-3.5 w-3.5 text-electric-400" />
              {project.role}
            </p>
          )}

          <p
            className={`mt-3 text-sm leading-relaxed text-slate-300/90 ${
              isSpotlight ? 'line-clamp-4' : 'line-clamp-3'
            }`}
          >
            {project.shortDescription}
          </p>

          {visibleTech.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {visibleTech.map((tech) => (
                <span
                  key={tech}
                  className="rounded-md border border-electric-400/20 bg-electric-500/10 px-2.5 py-0.5 font-mono text-[11px] text-electric-300"
                >
                  {tech}
                </span>
              ))}
              {extraTechCount > 0 && (
                <span className="rounded-md border border-slate-700/70 bg-navy-900 px-2 py-0.5 font-mono text-[11px] text-slate-400">
                  +{extraTechCount}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Actions — Live Demo shown ONLY when available */}
        <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-slate-800/80 pt-4">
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
