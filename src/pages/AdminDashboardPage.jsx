import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  CheckCircle2,
  Database,
  ExternalLink,
  Eye,
  EyeOff,
  FolderGit2,
  Github,
  Layers,
  Loader2,
  LogOut,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import {
  deleteProject,
  getFriendlyFirebaseError,
  importSampleProjects,
  setProjectPublished,
  subscribeAllProjects,
} from '../services/projectService'
import { formatDisplayDate } from '../utils/validators'
import sampleProjects from '../../docs/sample-projects.json'
import { ProjectStatusBadge, PublishBadge } from '../components/ui/StatusBadge'
import EmptyState from '../components/ui/EmptyState'
import ProjectFormModal from '../components/admin/ProjectFormModal'
import ConfirmModal from '../components/admin/ConfirmModal'

const FILTERS = ['All', 'Published', 'Drafts', 'Completed', 'In Progress']

export default function AdminDashboardPage() {
  const { user, signOut } = useAuth()
  const { toast } = useToast()

  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retryKey, setRetryKey] = useState(0)

  const [search, setSearch] = useState('')
  const [activeFilter, setActiveFilter] = useState('All')

  const [formOpen, setFormOpen] = useState(false)
  const [editingProject, setEditingProject] = useState(null)

  const [projectToDelete, setProjectToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [togglingId, setTogglingId] = useState(null)
  const [seeding, setSeeding] = useState(false)

  useEffect(() => {
    setLoading(true)
    setError('')

    const unsubscribe = subscribeAllProjects(
      (items) => {
        setProjects(items)
        setLoading(false)
        setError('')
      },
      (err) => {
        setError(getFriendlyFirebaseError(err))
        setLoading(false)
      }
    )

    return unsubscribe
  }, [retryKey])

  const stats = useMemo(() => {
    const total = projects.length
    const published = projects.filter((p) => p.published).length
    const drafts = total - published
    const completed = projects.filter((p) => p.status === 'Completed').length
    return { total, published, drafts, completed }
  }, [projects])

  const filteredProjects = useMemo(() => {
    const term = search.trim().toLowerCase()
    return projects.filter((project) => {
      if (activeFilter === 'Published' && !project.published) return false
      if (activeFilter === 'Drafts' && project.published) return false
      if (activeFilter === 'Completed' && project.status !== 'Completed') return false
      if (activeFilter === 'In Progress' && project.status !== 'In Progress') return false

      if (!term) return true
      return (
        project.title.toLowerCase().includes(term) ||
        project.category.toLowerCase().includes(term) ||
        project.shortDescription.toLowerCase().includes(term) ||
        project.technologies.some((t) => t.toLowerCase().includes(term))
      )
    })
  }, [projects, activeFilter, search])

  const openCreateModal = () => {
    setEditingProject(null)
    setFormOpen(true)
  }

  const openEditModal = (project) => {
    setEditingProject(project)
    setFormOpen(true)
  }

  const handleSaved = (action, title) => {
    setFormOpen(false)
    setEditingProject(null)
    toast.success(
      action === 'updated'
        ? `Updated "${title}".`
        : `Added "${title}" to Cloud Firestore.`
    )
  }

  const handleTogglePublish = async (project) => {
    setTogglingId(project.id)
    try {
      const next = !project.published
      await setProjectPublished(project.id, next)
      toast.success(
        next
          ? `"${project.title}" is now live on your portfolio.`
          : `"${project.title}" moved to drafts.`
      )
    } catch (err) {
      toast.error(getFriendlyFirebaseError(err))
    } finally {
      setTogglingId(null)
    }
  }

  const handleConfirmDelete = async () => {
    if (!projectToDelete) return
    setDeleting(true)
    try {
      await deleteProject(projectToDelete.id, projectToDelete.imagePath)
      toast.success(`Deleted "${projectToDelete.title}".`)
      setProjectToDelete(null)
    } catch (err) {
      toast.error(getFriendlyFirebaseError(err))
    } finally {
      setDeleting(false)
    }
  }

  const handleSeedSamples = async () => {
    setSeeding(true)
    try {
      await importSampleProjects(sampleProjects, user?.uid)
      toast.success('Imported 3 starter projects into Cloud Firestore.')
    } catch (err) {
      toast.error(getFriendlyFirebaseError(err))
    } finally {
      setSeeding(false)
    }
  }

  const handleSignOut = async () => {
    try {
      await signOut()
      toast.info('Signed out of Admin Dashboard.')
    } catch (err) {
      toast.error(getFriendlyFirebaseError(err))
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-slate-800/80 pb-6 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Admin Dashboard
            </h1>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Cloud Connected
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-400">
            Signed in as <span className="text-slate-200">{user?.email}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button type="button" onClick={openCreateModal} className="btn-primary">
            <Plus className="h-4 w-4" />
            Add New Project
          </button>
          <button type="button" onClick={handleSignOut} className="btn-secondary">
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-800/85 bg-navy-850/75 p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-400">
            <span>Total Projects</span>
            <Database className="h-4 w-4 text-electric-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-white">{stats.total}</p>
        </div>

        <div className="rounded-2xl border border-slate-800/85 bg-navy-850/75 p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-400">
            <span>Published</span>
            <Eye className="h-4 w-4 text-electric-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-electric-300">{stats.published}</p>
        </div>

        <div className="rounded-2xl border border-slate-800/85 bg-navy-850/75 p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-400">
            <span>Drafts</span>
            <EyeOff className="h-4 w-4 text-slate-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-200">{stats.drafts}</p>
        </div>

        <div className="rounded-2xl border border-slate-800/85 bg-navy-850/75 p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-400">
            <span>Completed</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-emerald-300">{stats.completed}</p>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="mt-8 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {FILTERS.map((filter) => {
            const active = activeFilter === filter
            return (
              <button
                key={filter}
                type="button"
                onClick={() => setActiveFilter(filter)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all ${
                  active
                    ? 'border-electric-400 bg-electric-500/20 text-electric-300'
                    : 'border-slate-800 bg-navy-850/70 text-slate-400 hover:border-slate-700 hover:text-white'
                }`}
              >
                {filter}
              </button>
            )
          })}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter projects..."
            className="input-field py-2 pl-9 pr-9"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
              aria-label="Clear filter"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Content Area */}
      <div className="mt-6">
        {loading && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-800 bg-navy-850/50 py-20">
            <Loader2 className="h-7 w-7 animate-spin text-electric-400" />
            <p className="mt-3 text-sm text-slate-400">Loading projects from Firestore...</p>
          </div>
        )}

        {!loading && error && (
          <EmptyState
            icon={AlertCircle}
            tone="error"
            title="Could not load projects"
            description={error}
            action={
              <button
                type="button"
                onClick={() => setRetryKey((k) => k + 1)}
                className="btn-secondary"
              >
                <RefreshCw className="h-4 w-4" />
                Retry
              </button>
            }
          />
        )}

        {!loading && !error && projects.length === 0 && (
          <EmptyState
            icon={FolderGit2}
            title="Your Firestore database is empty"
            description="Add your first portfolio project now, or import 3 starter sample projects directly into Cloud Firestore to preview the full experience."
            action={
              <>
                <button type="button" onClick={openCreateModal} className="btn-primary">
                  <Plus className="h-4 w-4" />
                  Add First Project
                </button>
                <button
                  type="button"
                  onClick={handleSeedSamples}
                  disabled={seeding}
                  className="btn-secondary"
                >
                  {seeding ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Sparkles className="h-4 w-4 text-electric-400" />
                  )}
                  Import 3 Sample Projects
                </button>
              </>
            }
          />
        )}

        {!loading &&
          !error &&
          projects.length > 0 &&
          filteredProjects.length === 0 && (
            <EmptyState
              icon={Search}
              title="No matching projects"
              description="Try another filter tab or clear your search text."
              action={
                <button
                  type="button"
                  onClick={() => {
                    setActiveFilter('All')
                    setSearch('')
                  }}
                  className="btn-secondary"
                >
                  Reset Filters
                </button>
              }
            />
          )}

        {!loading && !error && filteredProjects.length > 0 && (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-hidden rounded-2xl border border-slate-800/90 bg-navy-850/75 lg:block">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-800 bg-navy-950/70 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    <tr>
                      <th className="px-5 py-3.5">Project</th>
                      <th className="px-4 py-3.5">Category</th>
                      <th className="px-4 py-3.5">Date</th>
                      <th className="px-4 py-3.5">Status</th>
                      <th className="px-4 py-3.5">Visibility</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {filteredProjects.map((project) => (
                      <tr
                        key={project.id}
                        className="transition-colors hover:bg-navy-800/40"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3.5">
                            <div className="h-12 w-20 shrink-0 overflow-hidden rounded-lg border border-slate-800 bg-navy-950">
                              {project.imageUrl ? (
                                <img
                                  src={project.imageUrl}
                                  alt=""
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center text-slate-600">
                                  <Layers className="h-4 w-4" />
                                </div>
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="truncate font-semibold text-white">
                                {project.title}
                              </p>
                              <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                                {project.githubUrl && (
                                  <a
                                    href={project.githubUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1 hover:text-electric-300"
                                  >
                                    <Github className="h-3 w-3" />
                                    Repo
                                  </a>
                                )}
                                {project.liveDemoUrl && (
                                  <a
                                    href={project.liveDemoUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1 hover:text-electric-300"
                                  >
                                    <ExternalLink className="h-3 w-3" />
                                    Demo
                                  </a>
                                )}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4 text-xs text-slate-300">
                          {project.category}
                        </td>
                        <td className="whitespace-nowrap px-4 py-4 font-mono text-xs text-slate-400">
                          {formatDisplayDate(project.completionDate)}
                        </td>
                        <td className="px-4 py-4">
                          <ProjectStatusBadge status={project.status} />
                        </td>
                        <td className="px-4 py-4">
                          <button
                            type="button"
                            disabled={togglingId === project.id}
                            onClick={() => handleTogglePublish(project)}
                            className="inline-flex items-center gap-1.5 rounded-full transition-opacity hover:opacity-80 disabled:opacity-50"
                            title={
                              project.published
                                ? 'Click to unpublish (hide from public site)'
                                : 'Click to publish (show on public site)'
                            }
                          >
                            {togglingId === project.id ? (
                              <Loader2 className="h-4 w-4 animate-spin text-electric-400" />
                            ) : (
                              <PublishBadge published={project.published} />
                            )}
                          </button>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center justify-end gap-1.5">
                            <Link
                              to={`/projects/${project.id}`}
                              className="rounded-lg border border-slate-700/80 bg-navy-900 p-2 text-slate-300 transition-colors hover:border-electric-400/50 hover:text-electric-300"
                              title="View details page"
                            >
                              <Eye className="h-4 w-4" />
                            </Link>
                            <button
                              type="button"
                              onClick={() => openEditModal(project)}
                              className="rounded-lg border border-slate-700/80 bg-navy-900 p-2 text-slate-300 transition-colors hover:border-electric-400/50 hover:text-electric-300"
                              title="Edit project"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setProjectToDelete(project)}
                              className="rounded-lg border border-rose-500/25 bg-rose-500/10 p-2 text-rose-300 transition-colors hover:bg-rose-500/20"
                              title="Delete project"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Mobile / Tablet Cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:hidden">
              {filteredProjects.map((project) => (
                <div
                  key={project.id}
                  className="overflow-hidden rounded-2xl border border-slate-800/90 bg-navy-850/75 p-4"
                >
                  <div className="flex items-start gap-3">
                    <div className="h-14 w-20 shrink-0 overflow-hidden rounded-lg border border-slate-800 bg-navy-950">
                      {project.imageUrl ? (
                        <img
                          src={project.imageUrl}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-slate-600">
                          <Layers className="h-4 w-4" />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-white">
                        {project.title}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-400">
                        {project.category} · {formatDisplayDate(project.completionDate)}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        <ProjectStatusBadge status={project.status} />
                        <PublishBadge published={project.published} />
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-800/80 pt-3">
                    <button
                      type="button"
                      disabled={togglingId === project.id}
                      onClick={() => handleTogglePublish(project)}
                      className="btn-secondary flex-1 px-2.5 py-1.5 text-xs"
                    >
                      {togglingId === project.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : project.published ? (
                        <>
                          <EyeOff className="h-3.5 w-3.5" />
                          Unpublish
                        </>
                      ) : (
                        <>
                          <Eye className="h-3.5 w-3.5" />
                          Publish
                        </>
                      )}
                    </button>
                    <Link
                      to={`/projects/${project.id}`}
                      className="inline-flex items-center justify-center rounded-lg border border-slate-700/80 bg-navy-900 p-2 text-slate-300 transition-colors hover:border-electric-400/50 hover:text-electric-300"
                      aria-label={`View ${project.title}`}
                    >
                      <Eye className="h-3.5 w-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => openEditModal(project)}
                      className="btn-secondary px-2.5 py-1.5 text-xs"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setProjectToDelete(project)}
                      className="inline-flex items-center justify-center rounded-lg border border-rose-500/30 bg-rose-500/10 p-2 text-rose-300 transition-colors hover:bg-rose-500/20"
                      aria-label={`Delete ${project.title}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Add / Edit Modal */}
      <ProjectFormModal
        open={formOpen}
        project={editingProject}
        userUid={user?.uid}
        onClose={() => {
          setFormOpen(false)
          setEditingProject(null)
        }}
        onSaved={handleSaved}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        open={Boolean(projectToDelete)}
        title="Delete project?"
        description={
          projectToDelete
            ? `This will permanently delete "${projectToDelete.title}" from Cloud Firestore${
                projectToDelete.imagePath
                  ? ' and remove its screenshot from Firebase Storage'
                  : ''
              }.`
            : ''
        }
        confirmLabel="Delete Project"
        busy={deleting}
        onCancel={() => !deleting && setProjectToDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  )
}
