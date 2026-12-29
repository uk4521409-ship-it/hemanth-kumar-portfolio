import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AlertCircle, ArrowLeft, FolderGit2, Loader2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import {
  getFriendlyFirebaseError,
  getProjectById,
} from '../services/projectService'
import ProjectEditorForm from '../components/admin/ProjectEditorForm'
import EmptyState from '../components/ui/EmptyState'

export default function ProjectUploadPage() {
  const { id } = useParams()
  const isEditing = Boolean(id)
  const navigate = useNavigate()
  const { user } = useAuth()
  const { toast } = useToast()

  const [project, setProject] = useState(null)
  const [loading, setLoading] = useState(isEditing)
  const [error, setError] = useState('')
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [id])

  useEffect(() => {
    let active = true
    if (!isEditing) {
      setProject(null)
      setLoading(false)
      setError('')
      setNotFound(false)
      return undefined
    }

    setLoading(true)
    setError('')
    setNotFound(false)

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
        setError(getFriendlyFirebaseError(err))
        setLoading(false)
      })

    return () => {
      active = false
    }
  }, [id, isEditing])

  const handleSaved = (action, title) => {
    toast.success(
      action === 'updated'
        ? `Updated "${title}" in Cloud Firestore.`
        : `Uploaded "${title}" to Cloud Firestore.`
    )
    navigate('/admin')
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/admin"
        className="mb-6 inline-flex items-center gap-2 text-sm text-slate-400 transition-colors hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Admin Dashboard
      </Link>

      <header className="mb-8 border-b border-slate-800/80 pb-6">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-electric-400">
          {isEditing ? 'Edit Project' : 'Project Upload Studio'}
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
          {isEditing ? 'Update Project Details' : 'Upload New Project'}
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-slate-400">
          Fill in your project information, attach a screenshot, preview how the
          card looks on your portfolio, and publish directly to Cloud Firestore.
        </p>
      </header>

      {loading && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-800 bg-navy-850/60 py-20">
          <Loader2 className="h-7 w-7 animate-spin text-electric-400" />
          <p className="mt-3 text-sm text-slate-400">Loading project...</p>
        </div>
      )}

      {!loading && error && (
        <EmptyState
          icon={AlertCircle}
          tone="error"
          title="Could not load project"
          description={error}
          action={
            <Link to="/admin" className="btn-secondary">
              <ArrowLeft className="h-4 w-4" />
              Back to Dashboard
            </Link>
          }
        />
      )}

      {!loading && !error && notFound && (
        <EmptyState
          icon={FolderGit2}
          title="Project not found"
          description="This project may have already been deleted from Firestore."
          action={
            <Link to="/admin" className="btn-primary">
              <ArrowLeft className="h-4 w-4" />
              Back to Dashboard
            </Link>
          }
        />
      )}

      {!loading && !error && !notFound && (
        <ProjectEditorForm
          project={project}
          userUid={user?.uid}
          onSaved={handleSaved}
          onCancel={() => navigate('/admin')}
        />
      )}
    </div>
  )
}
