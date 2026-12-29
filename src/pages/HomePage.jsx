import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  AlertCircle,
  ArrowDownRight,
  Code2,
  Database,
  FileDown,
  FolderGit2,
  Github,
  GraduationCap,
  Layout,
  Linkedin,
  Mail,
  MapPin,
  RefreshCw,
  Search,
  Server,
  UploadCloud,
  Wrench,
  X,
} from 'lucide-react'
import { FEATURED_GITHUB_PROJECTS, SITE_CONFIG } from '../config/siteConfig'
import { isFirebaseConfigured } from '../config/firebase'
import { useAuth } from '../context/AuthContext'
import {
  getFriendlyFirebaseError,
  subscribePublishedProjects,
} from '../services/projectService'
import ProjectCard from '../components/portfolio/ProjectCard'
import ProjectSkeleton from '../components/portfolio/ProjectSkeleton'
import EmptyState from '../components/ui/EmptyState'
import FirebaseSetupNotice from '../components/ui/FirebaseSetupNotice'

const SKILL_ICON_MAP = {
  code: Code2,
  layout: Layout,
  server: Server,
  database: Database,
  wrench: Wrench,
}

export default function HomePage() {
  const { hash } = useLocation()
  const { user, isAdmin } = useAuth()
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(isFirebaseConfigured)
  const [error, setError] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [retryKey, setRetryKey] = useState(0)

  useEffect(() => {
    if (!hash) return
    const targetId = hash.replace('#', '')
    const el = document.getElementById(targetId)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [hash])

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setLoading(false)
      setProjects([])
      setError('')
      return undefined
    }

    setLoading(true)
    setError('')

    const unsubscribe = subscribePublishedProjects(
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

  const displayedSource = isFirebaseConfigured ? projects : FEATURED_GITHUB_PROJECTS

  const categories = useMemo(() => {
    const unique = new Set(displayedSource.map((p) => p.category).filter(Boolean))
    return ['All', ...Array.from(unique).sort()]
  }, [displayedSource])

  const filteredProjects = useMemo(() => {
    const term = searchQuery.trim().toLowerCase()
    return displayedSource.filter((project) => {
      const matchesCategory =
        selectedCategory === 'All' || project.category === selectedCategory
      if (!matchesCategory) return false
      if (!term) return true
      return (
        project.title.toLowerCase().includes(term) ||
        project.shortDescription.toLowerCase().includes(term) ||
        project.category.toLowerCase().includes(term) ||
        (project.technologies || []).some((tech) =>
          tech.toLowerCase().includes(term)
        )
      )
    })
  }, [displayedSource, selectedCategory, searchQuery])

  const hasActiveFilters =
    selectedCategory !== 'All' || searchQuery.trim().length > 0

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
      {/* Hero Section */}
      <section className="py-16 sm:py-24">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <p className="font-mono text-xs font-medium uppercase tracking-widest text-electric-400">
              Software Developer Portfolio
            </p>

            <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
              {SITE_CONFIG.name}
            </h1>

            <p className="mt-4 max-w-2xl text-base font-medium leading-snug text-electric-300 sm:text-lg">
              {SITE_CONFIG.headline}
            </p>

            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
              {SITE_CONFIG.tagline}
            </p>

            {/* Primary CTA Buttons */}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a href="#projects" className="btn-primary px-5 py-2.5">
                View Projects
                <ArrowDownRight className="h-4 w-4" />
              </a>

              {SITE_CONFIG.resumeUrl ? (
                <a
                  href={SITE_CONFIG.resumeUrl}
                  download
                  className="btn-secondary px-5 py-2.5"
                >
                  <FileDown className="h-4 w-4 text-electric-400" />
                  Download Resume
                </a>
              ) : (
                <Link to="/resume" className="btn-secondary px-5 py-2.5">
                  <FileDown className="h-4 w-4 text-electric-400" />
                  Download Resume
                </Link>
              )}
            </div>

            {/* Social Links */}
            <div className="mt-6 flex flex-wrap items-center gap-5 text-sm text-slate-400">
              {SITE_CONFIG.githubUrl && (
                <a
                  href={SITE_CONFIG.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-white"
                >
                  <Github className="h-4 w-4 text-slate-300" />
                  <span>GitHub</span>
                </a>
              )}
              {SITE_CONFIG.linkedinUrl && (
                <a
                  href={SITE_CONFIG.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-white"
                >
                  <Linkedin className="h-4 w-4 text-slate-300" />
                  <span>LinkedIn</span>
                </a>
              )}
              {SITE_CONFIG.email && (
                <a
                  href={`mailto:${SITE_CONFIG.email}`}
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-white"
                >
                  <Mail className="h-4 w-4 text-slate-300" />
                  <span>{SITE_CONFIG.email}</span>
                </a>
              )}
            </div>
          </div>

          {/* Portrait / Monogram Card */}
          <div className="flex justify-start lg:col-span-4 lg:justify-end">
            <div className="relative aspect-[4/5] w-56 overflow-hidden rounded-2xl border border-slate-800 bg-navy-850/90 sm:w-64 lg:w-72">
              {SITE_CONFIG.photoUrl ? (
                <img
                  src={SITE_CONFIG.photoUrl}
                  alt={SITE_CONFIG.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-between bg-gradient-to-b from-navy-800/80 to-navy-950 p-6">
                  <div className="flex w-full items-center justify-between">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                      B.E. ECE
                    </span>
                    <span className="h-2 w-2 rounded-full bg-electric-400" />
                  </div>

                  <div className="flex h-28 w-28 items-center justify-center rounded-2xl border border-electric-400/25 bg-navy-900/90 text-4xl font-bold tracking-tight text-white">
                    {SITE_CONFIG.shortName}
                  </div>

                  <div className="w-full border-t border-slate-800/80 pt-3 text-center">
                    <p className="text-sm font-semibold text-white">
                      {SITE_CONFIG.name}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-400">
                      Java &amp; Full Stack Developer
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* About Me */}
      <section id="about" className="scroll-mt-24 border-t border-slate-800/70 py-16">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-4">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-electric-400">
              01 · About Me
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Engineering mindset with a full-stack focus.
            </h2>
            <div className="mt-4 inline-flex items-center gap-2 text-sm text-slate-400">
              <MapPin className="h-4 w-4 text-electric-400" />
              {SITE_CONFIG.location}
            </div>
          </div>

          <div className="space-y-4 lg:col-span-8">
            {SITE_CONFIG.aboutParagraphs.map((paragraph, idx) => (
              <p
                key={idx}
                className="text-sm leading-7 text-slate-300 sm:text-base"
              >
                {paragraph}
              </p>
            ))}

            <div className="grid gap-4 pt-3 sm:grid-cols-3">
              {SITE_CONFIG.aboutHighlights.map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-slate-800/85 bg-navy-850/70 px-4 py-3.5"
                >
                  <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
                    {item.label}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-white">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Technical Skills — Balanced 3 + 2 Bento Grid */}
      <section id="skills" className="scroll-mt-24 border-t border-slate-800/70 py-16">
        <div className="mb-10 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-electric-400">
              02 · Technical Skills
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Core Technologies &amp; Tools
            </h2>
          </div>
          <p className="text-sm text-slate-400">
            5 categories ·{' '}
            {SITE_CONFIG.skillGroups.reduce(
              (sum, group) => sum + group.items.length,
              0
            )}{' '}
            core skills
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-6">
          {SITE_CONFIG.skillGroups.map((group, index) => {
            const Icon = SKILL_ICON_MAP[group.key] || Code2
            const spanClass =
              index < 3
                ? 'lg:col-span-2'
                : index === 4
                  ? 'sm:col-span-2 lg:col-span-3'
                  : 'lg:col-span-3'
            return (
              <div
                key={group.title}
                className={`group flex flex-col rounded-xl border border-slate-800/90 bg-navy-850/75 p-6 transition-colors duration-200 hover:border-electric-400/40 ${spanClass}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-electric-400/20 bg-electric-500/10 text-electric-300 transition-colors group-hover:border-electric-400/40">
                      <Icon className="h-[18px] w-[18px]" />
                    </span>
                    <div>
                      <h3 className="text-base font-semibold text-white">
                        {group.title}
                      </h3>
                      {group.subtitle && (
                        <p className="mt-0.5 text-xs text-slate-400">
                          {group.subtitle}
                        </p>
                      )}
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full border border-slate-700/70 bg-navy-900 px-2 py-0.5 font-mono text-[10px] text-slate-400">
                    {group.items.length}
                  </span>
                </div>

                <div className="mt-5 flex flex-wrap gap-2">
                  {group.items.map((item) => (
                    <span
                      key={item}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/75 bg-navy-900/90 px-3 py-1.5 text-xs font-medium text-slate-100 transition-colors hover:border-electric-400/45 hover:text-white"
                    >
                      <span
                        className="h-1.5 w-1.5 rounded-full bg-electric-400/80"
                        aria-hidden="true"
                      />
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* Projects Section */}
      <section id="projects" className="scroll-mt-24 border-t border-slate-800/70 py-16">
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-electric-400">
              03 · Projects
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Selected Work
            </h2>
            <p className="mt-1.5 text-sm text-slate-400">
              {isFirebaseConfigured
                ? 'Synced live from Cloud Firestore — strongest projects highlighted first.'
                : 'Verified GitHub repositories preview. Connect Firebase to upload and manage projects dynamically.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {user && isAdmin && (
              <Link
                to="/admin/upload"
                className="btn-primary px-4 py-2 text-xs"
              >
                <UploadCloud className="h-4 w-4" />
                Upload Project
              </Link>
            )}

            {displayedSource.length > 2 && (
              <div className="relative w-full md:w-64">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search title or tech..."
                  className="input-field py-2 pl-9 pr-9 text-sm"
                  aria-label="Search projects"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-white"
                    aria-label="Clear search"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Project summary strip */}
        {!loading && !error && displayedSource.length > 0 && (
          <div className="mb-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-400">
            <span>
              <strong className="font-semibold text-white">
                {displayedSource.length}
              </strong>{' '}
              {displayedSource.length === 1 ? 'Project' : 'Projects'}
            </span>
            <span className="h-3 w-px bg-slate-800" aria-hidden="true" />
            <span>
              <strong className="font-semibold text-white">
                {displayedSource.filter((p) => p.status === 'Completed').length}
              </strong>{' '}
              Completed
            </span>
            <span className="h-3 w-px bg-slate-800" aria-hidden="true" />
            <span>
              <strong className="font-semibold text-white">
                {displayedSource.filter((p) => Boolean(p.liveDemoUrl)).length}
              </strong>{' '}
              Live Demo
              {displayedSource.filter((p) => Boolean(p.liveDemoUrl)).length === 1
                ? ''
                : 's'}
            </span>
          </div>
        )}

        {/* Category filter chips */}
        {categories.length > 2 && (
          <div className="mb-8 flex flex-wrap items-center gap-2">
            {categories.map((category) => {
              const active = selectedCategory === category
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'border-electric-400 bg-electric-500/20 text-electric-300'
                      : 'border-slate-800 bg-navy-850/70 text-slate-400 hover:border-slate-700 hover:text-white'
                  }`}
                >
                  {category}
                </button>
              )
            })}
          </div>
        )}

        {/* Loading State (Firebase mode) */}
        {isFirebaseConfigured && loading && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((item) => (
              <ProjectSkeleton key={item} />
            ))}
          </div>
        )}

        {/* Error State (Firebase mode) */}
        {isFirebaseConfigured && !loading && error && (
          <EmptyState
            icon={AlertCircle}
            tone="error"
            title="Unable to load projects"
            description={error}
            action={
              <button
                type="button"
                onClick={() => setRetryKey((k) => k + 1)}
                className="btn-secondary"
              >
                <RefreshCw className="h-4 w-4" />
                Try Again
              </button>
            }
          />
        )}

        {/* Empty State (Firebase connected, 0 published docs) */}
        {isFirebaseConfigured && !loading && !error && projects.length === 0 && (
          <EmptyState
            icon={FolderGit2}
            title="No published projects yet"
            description="Sign in to the Admin Dashboard to add and publish your first project to Cloud Firestore."
          />
        )}

        {/* Empty Filter Result */}
        {!loading &&
          !error &&
          displayedSource.length > 0 &&
          filteredProjects.length === 0 && (
            <EmptyState
              icon={Search}
              title="No matching projects"
              description="Try clearing your search term or selecting a different category."
              action={
                hasActiveFilters && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory('All')
                      setSearchQuery('')
                    }}
                    className="btn-secondary"
                  >
                    Clear Filters
                  </button>
                )
              }
            />
          )}

        {/* Project Cards: Spotlight #1 + Balanced Grid */}
        {!loading && !error && filteredProjects.length > 0 && (
          <div className="space-y-6">
            {filteredProjects[0].featured && (
              <ProjectCard project={filteredProjects[0]} variant="spotlight" />
            )}

            {(() => {
              const rest = filteredProjects[0].featured
                ? filteredProjects.slice(1)
                : filteredProjects
              if (rest.length === 0) return null
              if (rest.length === 1) {
                return <ProjectCard project={rest[0]} variant="spotlight" />
              }
              const colsClass =
                rest.length === 2
                  ? 'md:grid-cols-2'
                  : 'sm:grid-cols-2 lg:grid-cols-3'
              return (
                <div className={`grid gap-6 ${colsClass}`}>
                  {rest.map((project) => (
                    <ProjectCard key={project.id} project={project} />
                  ))}
                </div>
              )
            })()}
          </div>
        )}

        {/* Compact Firebase setup note when running without secrets */}
        {!isFirebaseConfigured && (
          <div className="mt-8">
            <FirebaseSetupNotice compact />
          </div>
        )}
      </section>

      {/* Education Timeline */}
      <section id="education" className="scroll-mt-24 border-t border-slate-800/70 py-16">
        <div className="mb-10">
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-electric-400">
            04 · Education
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Academic Background
          </h2>
        </div>

        <div className="relative space-y-6 border-l border-slate-800 pl-6 sm:pl-8">
          {SITE_CONFIG.education.map((edu) => (
            <div key={edu.degree} className="relative">
              <span
                className="absolute -left-[31px] top-1.5 flex h-3.5 w-3.5 items-center justify-center rounded-full border-2 border-electric-400 bg-navy-900 sm:-left-[39px]"
                aria-hidden="true"
              />
              <div className="rounded-xl border border-slate-800/85 bg-navy-850/70 p-6">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-700/80 bg-navy-900 text-electric-400">
                      <GraduationCap className="h-4 w-4" />
                    </span>
                    <div>
                      <h3 className="text-lg font-semibold text-white">
                        {edu.degree}
                      </h3>
                      <p className="mt-0.5 text-sm text-slate-400">
                        {edu.institution}
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex w-fit rounded-full border border-slate-700/70 bg-navy-900 px-3 py-1 font-mono text-xs text-electric-300">
                    {edu.period}
                  </span>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-slate-300">
                  {edu.summary}
                </p>

                {edu.focusAreas?.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {edu.focusAreas.map((area) => (
                      <span
                        key={area}
                        className="rounded-md border border-slate-700/70 bg-navy-900/90 px-2.5 py-1 text-xs text-slate-300"
                      >
                        {area}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="scroll-mt-24 border-t border-slate-800/70 pt-16">
        <div className="rounded-2xl border border-slate-800/85 bg-navy-850/80 p-8 sm:p-10">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-xl">
              <p className="font-mono text-xs font-semibold uppercase tracking-widest text-electric-400">
                05 · Contact
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Open to software development opportunities.
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-300 sm:text-base">
                Recruiters, hiring managers, and developers can reach me directly
                by email or connect on GitHub and LinkedIn.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {SITE_CONFIG.email && (
                <a
                  href={`mailto:${SITE_CONFIG.email}`}
                  className="btn-primary px-5 py-2.5"
                >
                  <Mail className="h-4 w-4" />
                  Email Me
                </a>
              )}
              {SITE_CONFIG.githubUrl && (
                <a
                  href={SITE_CONFIG.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-secondary px-5 py-2.5"
                >
                  <Github className="h-4 w-4" />
                  GitHub
                </a>
              )}
              {SITE_CONFIG.linkedinUrl && (
                <a
                  href={SITE_CONFIG.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-secondary px-5 py-2.5"
                >
                  <Linkedin className="h-4 w-4" />
                  LinkedIn
                </a>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
