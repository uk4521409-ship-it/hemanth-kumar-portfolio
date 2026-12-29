import { useEffect, useRef, useState } from 'react'
import { Loader2, Plus, Save, UploadCloud, X } from 'lucide-react'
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
import ProjectCard from '../portfolio/ProjectCard'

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

export default function ProjectEditorForm({
  project,
  userUid,
  onSaved,
  onCancel,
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
  }, [project])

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
    if (!clean || values.keyFeatures.length >= 30) return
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
    const orphanPaths = [...sessionUploadedPathsRef.current]
    sessionUploadedPathsRef.current = []
    onCancel?.()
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
      window.scrollTo({ top: 0, behavior: 'smooth' })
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

      let savedId = project?.id || ''
      if (isEditing) {
        await updateProject(project.id, pendingPayload)
      } else {
        savedId = await createProject(pendingPayload, userUid)
      }

      const keepPath = pendingPayload.imagePath
      const pathsToClean = new Set(
        sessionUploadedPathsRef.current.filter((p) => p && p !== keepPath)
      )
      if (initialImagePathRef.current && initialImagePathRef.current !== keepPath) {
        pathsToClean.add(initialImagePathRef.current)
      }
      sessionUploadedPathsRef.current = []

      for (const path of pathsToClean) {
        await deleteProjectImage(path)
      }

      onSaved?.(isEditing ? 'updated' : 'created', pendingPayload.title, savedId)
    } catch (err) {
      setSubmitError(getFriendlyFirebaseError(err))
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } finally {
      setSaving(false)
    }
  }

  const previewProject = {
    id: project?.id || 'preview',
    title: values.title.trim() || 'Your Project Title',
    category: values.category.trim() || 'Full-Stack',
    role: values.role.trim() || 'Developer',
    shortDescription:
      values.shortDescription.trim() ||
      'Your concise recruiter-ready project summary will appear here as you type.',
    technologies:
      values.technologies.length > 0
        ? values.technologies
        : ['Java', 'React.js', 'Firebase'],
    githubUrl: values.githubUrl.trim(),
    liveDemoUrl: values.liveDemoUrl.trim(),
    imageUrl: values.imageUrl.trim(),
    completionDate: values.completionDate || todayIsoDate(),
    status: values.status,
    featured: values.featured,
    isExternalPreview: true,
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="grid gap-8 lg:grid-cols-12 lg:items-start"
    >
      {/* Main Form Column */}
      <div className="space-y-6 lg:col-span-8">
        {submitError && (
          <div className="rounded-xl border border-rose-500/35 bg-rose-950/30 px-4 py-3 text-sm text-rose-200">
            {submitError}
          </div>
        )}

        {/* Section 1: Basic Information */}
        <section className="rounded-2xl border border-slate-800/85 bg-navy-850/75 p-6">
          <div className="mb-5">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-electric-400">
              Step 1 · Basic Info
            </p>
            <h2 className="mt-1 text-lg font-semibold text-white">
              Project Identity
            </h2>
          </div>

          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="up-title"
                  className="mb-1.5 block text-sm font-medium text-slate-200"
                >
                  Project Title <span className="text-rose-400">*</span>
                </label>
                <input
                  id="up-title"
                  type="text"
                  value={values.title}
                  onChange={(e) => updateField('title', e.target.value)}
                  placeholder="e.g. Student Management System"
                  className="input-field"
                />
                {errors.title && (
                  <p className="mt-1 text-xs text-rose-400">{errors.title}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="up-category"
                  className="mb-1.5 block text-sm font-medium text-slate-200"
                >
                  Project Category <span className="text-rose-400">*</span>
                </label>
                <input
                  id="up-category"
                  list="upload-category-options"
                  value={values.category}
                  onChange={(e) => updateField('category', e.target.value)}
                  placeholder="Select or type category"
                  className="input-field"
                />
                <datalist id="upload-category-options">
                  {PROJECT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat} />
                  ))}
                </datalist>
                {errors.category && (
                  <p className="mt-1 text-xs text-rose-400">{errors.category}</p>
                )}
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="up-short"
                  className="text-sm font-medium text-slate-200"
                >
                  Short Description <span className="text-rose-400">*</span>
                </label>
                <span className="font-mono text-[11px] text-slate-500">
                  {values.shortDescription.length}/320
                </span>
              </div>
              <textarea
                id="up-short"
                rows={2}
                value={values.shortDescription}
                onChange={(e) => updateField('shortDescription', e.target.value)}
                placeholder="One crisp summary displayed on the portfolio project card."
                className="input-field resize-none"
              />
              {errors.shortDescription && (
                <p className="mt-1 text-xs text-rose-400">
                  {errors.shortDescription}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Section 2: Case Study Details */}
        <section className="rounded-2xl border border-slate-800/85 bg-navy-850/75 p-6">
          <div className="mb-5">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-electric-400">
              Step 2 · Details
            </p>
            <h2 className="mt-1 text-lg font-semibold text-white">
              Overview, Problem &amp; Key Features
            </h2>
          </div>

          <div className="space-y-4">
            <div>
              <label
                htmlFor="up-overview"
                className="mb-1.5 block text-sm font-medium text-slate-200"
              >
                Full Project Overview <span className="text-rose-400">*</span>
              </label>
              <textarea
                id="up-overview"
                rows={4}
                value={values.fullOverview}
                onChange={(e) => updateField('fullOverview', e.target.value)}
                placeholder="Explain the architecture, goals, workflow, and outcomes shown on the project details page."
                className="input-field"
              />
              {errors.fullOverview && (
                <p className="mt-1 text-xs text-rose-400">
                  {errors.fullOverview}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="up-problem"
                className="mb-1.5 block text-sm font-medium text-slate-200"
              >
                Problem Statement
              </label>
              <textarea
                id="up-problem"
                rows={3}
                value={values.problemStatement}
                onChange={(e) => updateField('problemStatement', e.target.value)}
                placeholder="What real-world problem does this project solve?"
                className="input-field"
              />
              {errors.problemStatement && (
                <p className="mt-1 text-xs text-rose-400">
                  {errors.problemStatement}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="up-feature"
                className="mb-1.5 block text-sm font-medium text-slate-200"
              >
                Key Features
              </label>
              <div className="flex gap-2">
                <input
                  id="up-feature"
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
                <ul className="mt-3 space-y-1.5">
                  {values.keyFeatures.map((feature, idx) => (
                    <li
                      key={`${feature}-${idx}`}
                      className="flex items-center justify-between gap-3 rounded-lg border border-slate-800 bg-navy-950/70 px-3.5 py-2 text-xs text-slate-200"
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
          </div>
        </section>

        {/* Section 3: Technologies, Role & Timeline */}
        <section className="rounded-2xl border border-slate-800/85 bg-navy-850/75 p-6">
          <div className="mb-5">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-electric-400">
              Step 3 · Stack &amp; Metadata
            </p>
            <h2 className="mt-1 text-lg font-semibold text-white">
              Technologies Used, Role &amp; Status
            </h2>
          </div>

          <div className="space-y-4">
            <div>
              <label
                htmlFor="up-tech"
                className="mb-1.5 block text-sm font-medium text-slate-200"
              >
                Technologies Used
              </label>
              <div className="flex gap-2">
                <input
                  id="up-tech"
                  type="text"
                  value={techDraft}
                  onChange={(e) => setTechDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      addTechnology()
                    }
                  }}
                  placeholder="e.g. Java, React.js, MySQL, Firebase"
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

              <div className="mt-3 flex flex-wrap gap-1.5">
                {TECH_SUGGESTIONS.filter(
                  (item) =>
                    !values.technologies.some(
                      (t) => t.toLowerCase() === item.toLowerCase()
                    )
                )
                  .slice(0, 10)
                  .map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => addTechnology(suggestion)}
                      className="rounded-md border border-slate-800 bg-navy-950/60 px-2.5 py-1 text-[11px] text-slate-400 transition-colors hover:border-electric-400/40 hover:text-electric-300"
                    >
                      + {suggestion}
                    </button>
                  ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="up-role"
                  className="mb-1.5 block text-sm font-medium text-slate-200"
                >
                  My Role
                </label>
                <input
                  id="up-role"
                  type="text"
                  value={values.role}
                  onChange={(e) => updateField('role', e.target.value)}
                  placeholder="Full Stack Developer"
                  className="input-field"
                />
                {errors.role && (
                  <p className="mt-1 text-xs text-rose-400">{errors.role}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="up-date"
                  className="mb-1.5 block text-sm font-medium text-slate-200"
                >
                  Completion Date <span className="text-rose-400">*</span>
                </label>
                <input
                  id="up-date"
                  type="date"
                  value={values.completionDate}
                  onChange={(e) => updateField('completionDate', e.target.value)}
                  className="input-field [color-scheme:dark]"
                />
                {errors.completionDate && (
                  <p className="mt-1 text-xs text-rose-400">
                    {errors.completionDate}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="up-status"
                  className="mb-1.5 block text-sm font-medium text-slate-200"
                >
                  Project Status <span className="text-rose-400">*</span>
                </label>
                <select
                  id="up-status"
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
          </div>
        </section>

        {/* Section 4: Links & Screenshot */}
        <section className="rounded-2xl border border-slate-800/85 bg-navy-850/75 p-6">
          <div className="mb-5">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-electric-400">
              Step 4 · Media &amp; Links
            </p>
            <h2 className="mt-1 text-lg font-semibold text-white">
              Links &amp; Project Screenshot
            </h2>
          </div>

          <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="up-github"
                  className="mb-1.5 block text-sm font-medium text-slate-200"
                >
                  GitHub Repository URL
                </label>
                <input
                  id="up-github"
                  type="url"
                  value={values.githubUrl}
                  onChange={(e) => updateField('githubUrl', e.target.value)}
                  placeholder="https://github.com/username/repo"
                  className="input-field"
                />
                {errors.githubUrl && (
                  <p className="mt-1 text-xs text-rose-400">
                    {errors.githubUrl}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="up-demo"
                  className="mb-1.5 block text-sm font-medium text-slate-200"
                >
                  Live Demo URL{' '}
                  <span className="text-xs font-normal text-slate-500">
                    (shown only if provided)
                  </span>
                </label>
                <input
                  id="up-demo"
                  type="url"
                  value={values.liveDemoUrl}
                  onChange={(e) => updateField('liveDemoUrl', e.target.value)}
                  placeholder="https://your-project.vercel.app"
                  className="input-field"
                />
                {errors.liveDemoUrl && (
                  <p className="mt-1 text-xs text-rose-400">
                    {errors.liveDemoUrl}
                  </p>
                )}
              </div>
            </div>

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
          </div>
        </section>
      </div>

      {/* Right Sticky Column: Live Card Preview & Publish Controls */}
      <aside className="space-y-6 lg:sticky lg:top-24 lg:col-span-4">
        <div>
          <p className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-widest text-electric-400">
            Live Card Preview
          </p>
          <ProjectCard project={previewProject} />
        </div>

        <div className="space-y-3 rounded-2xl border border-slate-800/85 bg-navy-850/80 p-5">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-slate-400">
            Visibility &amp; Ordering
          </p>

          <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-800 bg-navy-950/70 p-3.5 transition-colors hover:border-electric-400/35">
            <div>
              <p className="text-sm font-medium text-white">Featured Project</p>
              <p className="text-xs text-slate-400">Pin to top of Projects</p>
            </div>
            <input
              type="checkbox"
              checked={values.featured}
              onChange={(e) => updateField('featured', e.target.checked)}
              className="peer sr-only"
            />
            <span className="relative h-6 w-11 shrink-0 rounded-full bg-slate-700 transition-colors after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-transform peer-checked:bg-electric-500 peer-checked:after:translate-x-5" />
          </label>

          <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-800 bg-navy-950/70 p-3.5 transition-colors hover:border-electric-400/35">
            <div>
              <p className="text-sm font-medium text-white">Publish Live</p>
              <p className="text-xs text-slate-400">Visible to all visitors</p>
            </div>
            <input
              type="checkbox"
              checked={values.published}
              onChange={(e) => updateField('published', e.target.checked)}
              className="peer sr-only"
            />
            <span className="relative h-6 w-11 shrink-0 rounded-full bg-slate-700 transition-colors after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-transform peer-checked:bg-electric-500 peer-checked:after:translate-x-5" />
          </label>

          <div className="space-y-2.5 pt-2">
            <button
              type="submit"
              disabled={saving || uploadingImage}
              className="btn-primary w-full py-3"
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving to Firestore...
                </>
              ) : isEditing ? (
                <>
                  <Save className="h-4 w-4" />
                  Save Changes
                </>
              ) : (
                <>
                  <UploadCloud className="h-4 w-4" />
                  Upload Project
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleCancel}
              disabled={saving || uploadingImage}
              className="btn-secondary w-full"
            >
              Cancel
            </button>
          </div>
        </div>
      </aside>
    </form>
  )
}
