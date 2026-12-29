import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ExternalLink,
  FolderGit2,
  Github,
  Layers,
  Loader2,
  Target,
  UserCheck,
} from 'lucide-react'
import { isFirebaseConfigured } from '../config/firebase'
import {
  getFriendlyFirebaseError,
  getProjectById,
  subscribePublishedProjects,
} from '../services/projectService'
import { formatDisplayDate } from '../utils/validators'
import { ProjectStatusBadge, PublishBadge } from '../components/ui/StatusBadge'
import EmptyState from '../components/ui/EmptyState'
import FirebaseSetupNotice from '../components/ui/FirebaseSetupNotice'
import ProjectCard from '../components/portfolio/ProjectCard'

export default function ProjectDetailsPage() {
  const { id } = useParams()
  const [project, setProject] = useState(null)
  const [related, setRelated] = useState([])
  const [loading, setLoading] = useState(isFirebaseConfigured)
  const [error, setError] = useState('')
  const [notFound, setNotFound] = useState(false)
  const [imageError, setImageError] = useState(false)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [id])

  useEffect(() => {
    let active = true

    if (!isFirebaseConfigured) {
      setLoading(false)
      return undefined
    }

    setLoading(true)
    setError('')
    setNotFound(false)
    setImageError(false)

    getProjectById(id)
      .then((data) => {
        if (!active) return
        if (!data) {
          setNotFound(true)
          setProject(null)
        } else {
          setProject(data)
        }
        setLoading(false)
      })
      .catch((err) => {
        if (!active) return
        if (err?.code === 'permission-denied') {
          setNotFound(true)
          setProject(null)
        } else {
          setError(getFriendlyFirebaseError(err))
        }
        setLoading(false)
      })

    return () => {
      active = false
    }
  }, [id])

  useEffect(() => {
    if (!isFirebaseConfigured || !project) return undefined
    const unsubscribe = subscribePublishedProjects(
      (items) => {
        setRelated(items.filter((item) => item.id !== project.id).slice(0, 3))
      },
      () => {}
    )
    return unsubscribe
  }, [project])

  if (!isFirebaseConfigured) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <Link
          to="/#projects"
          className="mb-8 inline-flex items-center gap-2 text-sm text-slate-400 transition-colors hover:text-electric-300"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Portfolio
        </Link>
        <FirebaseSetupNotice />
      </div>
    )
  }

  if (loading) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-5xl flex-col items-center justify-center px-4 py-20">
        <Loader2 className="h-8 w-8 animate-spin text-electric-400" />
        <p className="mt-3 text-sm text-slate-400">Loading project details...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6">
        <EmptyState
          icon={AlertCircle}
          tone="error"
          title="Could not load project"
          description={error}
          action={
            <Link to="/#projects" className="btn-secondary">
              <ArrowLeft className="h-4 w-4" />
              Back to Projects
            </Link>
          }
        />
      </div>
    )
  }

  if (notFound || !project) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6">
        <EmptyState
          icon={FolderGit2}
          title="Project not found"
          description="This project may have been removed or is currently saved as an unpublished draft."
          action={
            <Link to="/#projects" className="btn-primary">
              <ArrowLeft className="h-4 w-4" />
              Back to Projects
            </Link>
          }
        />
      </div>
    )
  }

  const hasValidImage = Boolean(project.imageUrl) && !imageError

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Back breadcrumb */}
      <Link
        to="/#projects"
        className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-slate-400 transition-colors hover:text-electric-300"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Projects
      </Link>

      {/* Header */}
      <header className="animate-fade-up">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="rounded-full border border-electric-400/30 bg-electric-500/10 px-3 py-1 text-xs font-medium text-electric-300">
            {project.category}
          </span>
          <ProjectStatusBadge status={project.status} />
          {!project.published && <PublishBadge published={false} />}
        </div>

        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
          {project.title}
        </h1>

        <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-300 sm:text-lg">
          {project.shortDescription}
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          {project.liveDemoUrl && (
            <a
              href={project.liveDemoUrl}
              target="_blank"
              rel="noreferrer"
              className="btn-primary px-5 py-2.5"
            >
              <ExternalLink className="h-4 w-4" />
              Live Demo
            </a>
          )}
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="btn-secondary px-5 py-2.5"
            >
              <Github className="h-4 w-4" />
              View Repository
            </a>
          )}
        </div>
      </header>

      {/* Hero Screenshot */}
      <div className="mt-10 overflow-hidden rounded-2xl border border-slate-800/90 bg-navy-950 shadow-card animate-fade-up">
        {hasValidImage ? (
          <img
            src={project.imageUrl}
            alt={`${project.title} full screenshot`}
            onError={() => setImageError(true)}
            className="aspect-video w-full object-cover"
          />
        ) : (
          <div className="bg-grid-pattern flex aspect-video w-full flex-col items-center justify-center bg-gradient-to-br from-navy-800 via-navy-900 to-navy-950 text-slate-400">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-electric-400/30 bg-electric-500/10 text-electric-300">
              <Layers className="h-8 w-8" />
            </div>
            <p className="mt-3 font-mono text-sm text-slate-400">
              No screenshot uploaded for this project
            </p>
          </div>
        )}
      </div>

      {/* Main Content Grid */}
      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-8">
          {/* Full Overview */}
          <section className="rounded-2xl border border-slate-800/85 bg-navy-850/65 p-6 sm:p-8">
            <h2 className="text-xl font-bold text-white">Project Overview</h2>
            <p className="mt-4 whitespace-pre-line text-sm leading-7 text-slate-300 sm:text-base">
              {project.fullOverview}
            </p>
          </section>

          {/* Problem Statement */}
          {project.problemStatement && (
            <section className="rounded-2xl border border-slate-800/85 bg-navy-850/65 p-6 sm:p-8">
              <div className="flex items-center gap-2.5">
                <Target className="h-5 w-5 text-electric-400" />
                <h2 className="text-xl font-bold text-white">Problem Statement</h2>
              </div>
              <p className="mt-4 whitespace-pre-line text-sm leading-7 text-slate-300 sm:text-base">
                {project.problemStatement}
              </p>
            </section>
          )}

          {/* Key Features */}
          {project.keyFeatures.length > 0 && (
            <section className="rounded-2xl border border-slate-800/85 bg-navy-850/65 p-6 sm:p-8">
              <h2 className="text-xl font-bold text-white">Key Features</h2>
              <ul className="mt-4 space-y-3">
                {project.keyFeatures.map((feature, idx) => (
                  <li
                    key={`${feature}-${idx}`}
                    className="flex items-start gap-3 text-sm leading-relaxed text-slate-300 sm:text-base"
                  >
                    <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-electric-400" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        {/* Metadata Sidebar */}
        <aside className="space-y-6 lg:col-span-4">
          <div className="rounded-2xl border border-slate-800/85 bg-navy-850/75 p-6">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-widest text-electric-400">
              Project Details
            </h2>

            <dl className="mt-5 space-y-4 text-sm">
              <div className="flex items-start gap-3 border-b border-slate-800/80 pb-3.5">
                <UserCheck className="mt-0.5 h-4 w-4 shrink-0 text-electric-400" />
                <div>
                  <dt className="text-xs text-slate-500">My Role</dt>
                  <dd className="mt-0.5 font-medium text-white">
                    {project.role || 'Developer'}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3 border-b border-slate-800/80 pb-3.5">
                <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-electric-400" />
                <div>
                  <dt className="text-xs text-slate-500">Completion Date</dt>
                  <dd className="mt-0.5 font-medium text-white">
                    {formatDisplayDate(project.completionDate)}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3 border-b border-slate-800/80 pb-3.5">
                <Layers className="mt-0.5 h-4 w-4 shrink-0 text-electric-400" />
                <div>
                  <dt className="text-xs text-slate-500">Category</dt>
                  <dd className="mt-0.5 font-medium text-white">{project.category}</dd>
                </div>
              </div>

              <div>
                <dt className="mb-2 text-xs text-slate-500">Status</dt>
                <dd>
                  <ProjectStatusBadge status={project.status} />
                </dd>
              </div>
            </dl>
          </div>

          {project.technologies.length > 0 && (
            <div className="rounded-2xl border border-slate-800/85 bg-navy-850/75 p-6">
              <h2 className="font-mono text-xs font-semibold uppercase tracking-widest text-electric-400">
                Technologies Used
              </h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {project.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-lg border border-electric-400/20 bg-electric-500/10 px-2.5 py-1 font-mono text-xs font-medium text-electric-300"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>

      {/* Related Projects */}
      {related.length > 0 && (
        <section className="mt-16 border-t border-slate-800/70 pt-12">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl font-bold text-white">More Projects</h2>
            <Link
              to="/#projects"
              className="text-sm font-medium text-electric-400 transition-colors hover:text-electric-300"
            >
              View All
            </Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item, idx) => (
              <ProjectCard key={item.id} project={item} index={idx} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
