import { useEffect, useRef, useState } from 'react'
import { Loader2, Plus, Save, X } from 'lucide-react'
import {
  PROJECT_CATEGORIES,
  PROJECT_STATUSES,
  TECH_SUGGESTIONS,
} from '../../config/siteConfig'
import {
  createProject,
  deleteProjectImage,
  getFriendlyFirebaseError,
  updateProject,
} from '../../services/projectService'
import { todayIsoDate, validateProjectForm } from '../../utils/validators'
import ImageUploader from './ImageUploader'

const EMPTY_FORM = {
  title: '',
  category: 'Full-Stack',
  shortDescription: '',
  fullOverview: '',
  problemStatement: '',
  keyFeatures: [],
  technologies: [],
  role: '',
  githubUrl: '',
  liveDemoUrl: '',
  imageUrl: '',
  imagePath: '',
  completionDate: todayIsoDate(),
  status: 'Completed',
  published: true,
  featured: false,
}

export default function ProjectFormModal({
  open,
  project,
  userUid,
  onClose,
  onSaved,
}) {
  const isEditing = Boolean(project?.id)
  const [values, setValues] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [saving, setSaving] = useState(false)
  const [uploadingImage, setUploadingImage] = useState(false)

  const [featureDraft, setFeatureDraft] = useState('')
  const [techDraft, setTechDraft] = useState('')

  const initialImagePathRef = useRef('')
  const sessionUploadedPathsRef = useRef([])

  useEffect(() => {
    if (!open) return

    if (project) {
      setValues({
        title: project.title || '',
        category: project.category || 'Full-Stack',
        shortDescription: project.shortDescription || '',
        fullOverview: project.fullOverview || '',
        problemStatement: project.problemStatement || '',
        keyFeatures: [...(project.keyFeatures || [])],
        technologies: [...(project.technologies || [])],
        role: project.role || '',
        githubUrl: project.githubUrl || '',
        liveDemoUrl: project.liveDemoUrl || '',
        imageUrl: project.imageUrl || '',
        imagePath: project.imagePath || '',
        completionDate: project.completionDate || todayIsoDate(),
        status: project.status === 'In Progress' ? 'In Progress' : 'Completed',
        published: Boolean(project.published),
        featured: Boolean(project.featured),
      })
      initialImagePathRef.current = project.imagePath || ''
    } else {
      setValues({ ...EMPTY_FORM, completionDate: todayIsoDate() })
      initialImagePathRef.current = ''
    }

    sessionUploadedPathsRef.current = []
    setFeatureDraft('')
    setTechDraft('')
    setErrors({})
    setSubmitError('')
    setSaving(false)
    setUploadingImage(false)
  }, [open, project])

  if (!open) return null

  const updateField = (name, value) => {
    setValues((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev }
        delete next[name]
        return next
      })
    }
  }

  const addFeature = () => {
    const clean = featureDraft.trim()
    if (!clean) return
    if (values.keyFeatures.length >= 30) return
    setValues((prev) => ({
      ...prev,
      keyFeatures: [...prev.keyFeatures, clean],
    }))
    setFeatureDraft('')
  }

  const removeFeature = (idx) => {
    setValues((prev) => ({
      ...prev,
      keyFeatures: prev.keyFeatures.filter((_, i) => i !== idx),
    }))
  }

  const addTechnology = (raw) => {
    const clean = (raw ?? techDraft).trim()
    if (!clean) return
    if (
      values.technologies.some((t) => t.toLowerCase() === clean.toLowerCase()) ||
      values.technologies.length >= 30
    ) {
      setTechDraft('')
      return
    }
    setValues((prev) => ({
      ...prev,
      technologies: [...prev.technologies, clean],
    }))
    setTechDraft('')
  }

  const removeTechnology = (tech) => {
    setValues((prev) => ({
      ...prev,
      technologies: prev.technologies.filter((t) => t !== tech),
    }))
  }

  const handleCancel = async () => {
    if (saving || uploadingImage) return
    // Clean up any images uploaded during this unsaved session.
    const orphanPaths = [...sessionUploadedPathsRef.current]
    sessionUploadedPathsRef.current = []
    onClose()
    for (const path of orphanPaths) {
      if (path !== initialImagePathRef.current) {
        await deleteProjectImage(path)
      }
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (uploadingImage) return

    const validationErrors = validateProjectForm(values)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      setSubmitError('Please review the highlighted fields before saving.')
      return
    }

    setSaving(true)
    setSubmitError('')

    try {
      const pendingPayload = {
        ...values,
        keyFeatures: featureDraft.trim()
          ? [...values.keyFeatures, featureDraft.trim()]
          : values.keyFeatures,
        technologies: techDraft.trim()
          ? Array.from(new Set([...values.technologies, techDraft.trim()]))
          : values.technologies,
      }

      if (isEditing) {
        await updateProject(project.id, pendingPayload)
      } else {
        await createProject(pendingPayload, userUid)
      }

      // Clean up unused images uploaded earlier in this session and old replaced image.
      const keepPath = pendingPayload.imagePath
      const pathsToClean = new Set(
        sessionUploadedPathsRef.current.filter((p) => p && p !== keepPath)
      )
      if (
        initialImagePathRef.current &&
        initialImagePathRef.current !== keepPath
      ) {
        pathsToClean.add(initialImagePathRef.current)
      }
      sessionUploadedPathsRef.current = []

      for (const path of pathsToClean) {
        await deleteProjectImage(path)
      }

      onSaved(isEditing ? 'updated' : 'created', pendingPayload.title)
    } catch (err) {
      setSubmitError(getFriendlyFirebaseError(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-navy-950/85 p-4 py-8 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-form-title"
    >
      <div className="my-auto w-full max-w-3xl rounded-2xl border border-slate-800 bg-navy-850 shadow-2xl animate-fade-up">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <div>
            <h2 id="project-form-title" className="text-lg font-bold text-white">
              {isEditing ? 'Edit Project' : 'Add New Project'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Changes sync immediately to Cloud Firestore.
            </p>
          </div>
          <button
            type="button"
            onClick={handleCancel}
            disabled={saving || uploadingImage}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-navy-800 hover:text-white disabled:opacity-50"
            aria-label="Close form"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-6 p-6">
          {submitError && (
            <div className="rounded-xl border border-rose-500/35 bg-rose-950/30 px-4 py-3 text-sm text-rose-200">
              {submitError}
            </div>
          )}

          {/* Row 1: Title & Category */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="pf-title" className="mb-1.5 block text-sm font-medium text-slate-200">
                Project Title <span className="text-rose-400">*</span>
              </label>
              <input
                id="pf-title"
                type="text"
                value={values.title}
                onChange={(e) => updateField('title', e.target.value)}
                placeholder="e.g. CloudTask Workspace"
                className="input-field"
              />
              {errors.title && (
                <p className="mt-1 text-xs text-rose-400">{errors.title}</p>
              )}
            </div>

            <div>
              <label htmlFor="pf-category" className="mb-1.5 block text-sm font-medium text-slate-200">
                Project Category <span className="text-rose-400">*</span>
              </label>
              <input
                id="pf-category"
                list="project-category-options"
                value={values.category}
                onChange={(e) => updateField('category', e.target.value)}
                placeholder="Select or type category"
                className="input-field"
              />
              <datalist id="project-category-options">
                {PROJECT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat} />
                ))}
              </datalist>
              {errors.category && (
                <p className="mt-1 text-xs text-rose-400">{errors.category}</p>
              )}
            </div>
          </div>

          {/* Short Description */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="pf-short" className="text-sm font-medium text-slate-200">
                Short Description <span className="text-rose-400">*</span>
              </label>
              <span className="font-mono text-[11px] text-slate-500">
                {values.shortDescription.length}/320
              </span>
            </div>
            <textarea
              id="pf-short"
              rows={2}
              value={values.shortDescription}
              onChange={(e) => updateField('shortDescription', e.target.value)}
              placeholder="Concise summary displayed on the portfolio card."
              className="input-field resize-none"
            />
            {errors.shortDescription && (
              <p className="mt-1 text-xs text-rose-400">{errors.shortDescription}</p>
            )}
          </div>

          {/* Full Overview */}
          <div>
            <label htmlFor="pf-overview" className="mb-1.5 block text-sm font-medium text-slate-200">
              Full Project Overview <span className="text-rose-400">*</span>
            </label>
            <textarea
              id="pf-overview"
              rows={4}
              value={values.fullOverview}
              onChange={(e) => updateField('fullOverview', e.target.value)}
              placeholder="Detailed project architecture, goals, outcomes, and workflow shown on the details page."
              className="input-field"
            />
            {errors.fullOverview && (
              <p className="mt-1 text-xs text-rose-400">{errors.fullOverview}</p>
            )}
          </div>

          {/* Problem Statement */}
          <div>
            <label htmlFor="pf-problem" className="mb-1.5 block text-sm font-medium text-slate-200">
              Problem Statement
            </label>
            <textarea
              id="pf-problem"
              rows={3}
              value={values.problemStatement}
              onChange={(e) => updateField('problemStatement', e.target.value)}
              placeholder="What problem or bottleneck did this project solve?"
              className="input-field"
            />
            {errors.problemStatement && (
              <p className="mt-1 text-xs text-rose-400">{errors.problemStatement}</p>
            )}
          </div>

          {/* Key Features Editor */}
          <div>
            <label htmlFor="pf-feature" className="mb-1.5 block text-sm font-medium text-slate-200">
              Key Features
            </label>
            <div className="flex gap-2">
              <input
                id="pf-feature"
                type="text"
                value={featureDraft}
                onChange={(e) => setFeatureDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    addFeature()
                  }
                }}
                placeholder="Type a feature and press Enter or click Add"
                className="input-field"
              />
              <button
                type="button"
                onClick={addFeature}
                className="btn-secondary shrink-0 px-3.5"
              >
                <Plus className="h-4 w-4" />
                Add
              </button>
            </div>
            {values.keyFeatures.length > 0 && (
              <ul className="mt-2.5 space-y-1.5">
                {values.keyFeatures.map((feature, idx) => (
                  <li
                    key={`${feature}-${idx}`}
                    className="flex items-center justify-between gap-3 rounded-lg border border-slate-800 bg-navy-950/70 px-3 py-2 text-xs text-slate-200"
                  >
                    <span>{feature}</span>
                    <button
                      type="button"
                      onClick={() => removeFeature(idx)}
                      className="rounded p-0.5 text-slate-500 hover:text-rose-400"
                      aria-label={`Remove feature ${feature}`}
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Technologies Used Editor */}
          <div>
            <label htmlFor="pf-tech" className="mb-1.5 block text-sm font-medium text-slate-200">
              Technologies Used
            </label>
            <div className="flex gap-2">
              <input
                id="pf-tech"
                type="text"
                value={techDraft}
                onChange={(e) => setTechDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    addTechnology()
                  }
                }}
                placeholder="e.g. React, Firebase, Tailwind CSS"
                className="input-field"
              />
              <button
                type="button"
                onClick={() => addTechnology()}
                className="btn-secondary shrink-0 px-3.5"
              >
                <Plus className="h-4 w-4" />
                Add
              </button>
            </div>

            {values.technologies.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {values.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="inline-flex items-center gap-1 rounded-md border border-electric-400/25 bg-electric-500/15 px-2.5 py-1 font-mono text-xs text-electric-300"
                  >
                    {tech}
                    <button
                      type="button"
                      onClick={() => removeTechnology(tech)}
                      className="text-electric-300/70 hover:text-white"
                      aria-label={`Remove ${tech}`}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {TECH_SUGGESTIONS.filter(
                (item) =>
                  !values.technologies.some(
                    (t) => t.toLowerCase() === item.toLowerCase()
                  )
              )
                .slice(0, 8)
                .map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => addTechnology(suggestion)}
                    className="rounded-md border border-slate-800 bg-navy-950/60 px-2 py-0.5 text-[11px] text-slate-400 transition-colors hover:border-electric-400/40 hover:text-electric-300"
                  >
                    + {suggestion}
                  </button>
                ))}
            </div>
          </div>

          {/* Role, Completion Date, Status */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="pf-role" className="mb-1.5 block text-sm font-medium text-slate-200">
                My Role
              </label>
              <input
                id="pf-role"
                type="text"
                value={values.role}
                onChange={(e) => updateField('role', e.target.value)}
                placeholder="Full-Stack Developer"
                className="input-field"
              />
              {errors.role && (
                <p className="mt-1 text-xs text-rose-400">{errors.role}</p>
              )}
            </div>

            <div>
              <label htmlFor="pf-date" className="mb-1.5 block text-sm font-medium text-slate-200">
                Completion Date <span className="text-rose-400">*</span>
              </label>
              <input
                id="pf-date"
                type="date"
                value={values.completionDate}
                onChange={(e) => updateField('completionDate', e.target.value)}
                className="input-field [color-scheme:dark]"
              />
              {errors.completionDate && (
                <p className="mt-1 text-xs text-rose-400">{errors.completionDate}</p>
              )}
            </div>

            <div>
              <label htmlFor="pf-status" className="mb-1.5 block text-sm font-medium text-slate-200">
                Project Status <span className="text-rose-400">*</span>
              </label>
              <select
                id="pf-status"
                value={values.status}
                onChange={(e) => updateField('status', e.target.value)}
                className="input-field"
              >
                {PROJECT_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
              {errors.status && (
                <p className="mt-1 text-xs text-rose-400">{errors.status}</p>
              )}
            </div>
          </div>

          {/* GitHub & Live Demo Links */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="pf-github" className="mb-1.5 block text-sm font-medium text-slate-200">
                GitHub Repository URL
              </label>
              <input
                id="pf-github"
                type="url"
                value={values.githubUrl}
                onChange={(e) => updateField('githubUrl', e.target.value)}
                placeholder="https://github.com/username/repo"
                className="input-field"
              />
              {errors.githubUrl && (
                <p className="mt-1 text-xs text-rose-400">{errors.githubUrl}</p>
              )}
            </div>

            <div>
              <label htmlFor="pf-demo" className="mb-1.5 block text-sm font-medium text-slate-200">
                Live Demo URL
              </label>
              <input
                id="pf-demo"
                type="url"
                value={values.liveDemoUrl}
                onChange={(e) => updateField('liveDemoUrl', e.target.value)}
                placeholder="https://my-project.vercel.app"
                className="input-field"
              />
              {errors.liveDemoUrl && (
                <p className="mt-1 text-xs text-rose-400">{errors.liveDemoUrl}</p>
              )}
            </div>
          </div>

          {/* Screenshot Uploader */}
          <ImageUploader
            imageUrl={values.imageUrl}
            imagePath={values.imagePath}
            error={errors.imageUrl}
            onUploadingChange={setUploadingImage}
            onUploadedPath={(newPath) => {
              sessionUploadedPathsRef.current.push(newPath)
            }}
            onChange={({ imageUrl, imagePath }) => {
              setValues((prev) => ({ ...prev, imageUrl, imagePath }))
              if (errors.imageUrl) {
                setErrors((prev) => {
                  const next = { ...prev }
                  delete next.imageUrl
                  return next
                })
              }
            }}
          />

          {/* Publish & Featured Toggles */}
          <div className="space-y-3">
            <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-slate-800 bg-navy-950/70 p-4 transition-colors hover:border-electric-400/35">
              <div>
                <p className="text-sm font-semibold text-white">
                  Highlight as Featured Project
                </p>
                <p className="mt-0.5 text-xs text-slate-400">
                  Featured projects appear first on the portfolio before chronological sorting.
                </p>
              </div>
              <input
                type="checkbox"
                checked={values.featured}
                onChange={(e) => updateField('featured', e.target.checked)}
                className="peer sr-only"
              />
              <span className="relative h-6 w-11 shrink-0 rounded-full bg-slate-700 transition-colors after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-transform peer-checked:bg-electric-500 peer-checked:after:translate-x-5" />
            </label>

            <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-slate-800 bg-navy-950/70 p-4 transition-colors hover:border-electric-400/35">
              <div>
                <p className="text-sm font-semibold text-white">
                  Publish on Public Portfolio
                </p>
                <p className="mt-0.5 text-xs text-slate-400">
                  When enabled, visitors can immediately see this project on the home page.
                </p>
              </div>
              <input
                type="checkbox"
                checked={values.published}
                onChange={(e) => updateField('published', e.target.checked)}
                className="peer sr-only"
              />
              <span className="relative h-6 w-11 shrink-0 rounded-full bg-slate-700 transition-colors after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-transform peer-checked:bg-electric-500 peer-checked:after:translate-x-5" />
            </label>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-3 border-t border-slate-800 pt-5">
            <button
              type="button"
              onClick={handleCancel}
              disabled={saving || uploadingImage}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || uploadingImage}
              className="btn-primary min-w-[140px]"
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  {isEditing ? 'Save Changes' : 'Create Project'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
