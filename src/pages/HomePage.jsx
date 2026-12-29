import { useEffect, useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import {
  AlertCircle,
  ArrowDownRight,
  ArrowRight,
  CheckCircle2,
  Code2,
  FolderGit2,
  Github,
  Layers,
  Mail,
  MapPin,
  RefreshCw,
  Search,
  Sparkles,
  Terminal,
  X,
} from 'lucide-react'
import { SITE_CONFIG } from '../config/siteConfig'
import { isFirebaseConfigured } from '../config/firebase'
import {
  getFriendlyFirebaseError,
  subscribePublishedProjects,
} from '../services/projectService'
import ProjectCard from '../components/portfolio/ProjectCard'
import ProjectSkeleton from '../components/portfolio/ProjectSkeleton'
import EmptyState from '../components/ui/EmptyState'
import FirebaseSetupNotice from '../components/ui/FirebaseSetupNotice'

export default function HomePage() {
  const { hash } = useLocation()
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

  const categories = useMemo(() => {
    const unique = new Set(projects.map((p) => p.category).filter(Boolean))
    return ['All', ...Array.from(unique).sort()]
  }, [projects])

  const filteredProjects = useMemo(() => {
    const term = searchQuery.trim().toLowerCase()
    return projects.filter((project) => {
      const matchesCategory =
        selectedCategory === 'All' || project.category === selectedCategory
      if (!matchesCategory) return false
      if (!term) return true
      return (
        project.title.toLowerCase().includes(term) ||
        project.shortDescription.toLowerCase().includes(term) ||
        project.category.toLowerCase().includes(term) ||
        project.technologies.some((tech) => tech.toLowerCase().includes(term))
      )
    })
  }, [projects, selectedCategory, searchQuery])

  const hasActiveFilters = selectedCategory !== 'All' || searchQuery.trim().length > 0

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
      {/* Hero */}
      <section className="relative py-16 sm:py-24 lg:py-28">
        <div
          className="bg-grid-pattern pointer-events-none absolute inset-x-0 -top-10 bottom-0 -z-10 opacity-70 [mask-image:radial-gradient(ellipse_75%_65%_at_50%_30%,#000_40%,transparent_100%)]"
          aria-hidden="true"
        />

        <div className="max-w-3xl animate-fade-up">
          <div className="inline-flex items-center gap-2 rounded-full border border-electric-400/25 bg-electric-500/10 px-3.5 py-1.5 text-xs font-medium text-electric-300">
            <span className="h-2 w-2 rounded-full bg-electric-400 animate-pulse" />
            {SITE_CONFIG.availability}
          </div>

          <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-white sm:text-6xl sm:leading-[1.08]">
            Hi, I&apos;m{' '}
            <span className="bg-gradient-to-r from-white via-electric-300 to-electric-500 bg-clip-text text-transparent">
              {SITE_CONFIG.name}
            </span>
          </h1>

          <p className="mt-3 font-mono text-sm font-medium text-electric-400 sm:text-base">
            &lt;{SITE_CONFIG.role} /&gt;
          </p>

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
            {SITE_CONFIG.tagline}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a href="#projects" className="btn-primary px-6 py-3 text-sm">
              Explore Projects
              <ArrowDownRight className="h-4 w-4" />
            </a>
            <a href="#contact" className="btn-secondary px-6 py-3 text-sm">
              <Mail className="h-4 w-4 text-electric-400" />
              Get in Touch
            </a>
            {SITE_CONFIG.githubUrl && (
              <a
                href={SITE_CONFIG.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-ghost px-4 py-3 text-sm"
              >
                <Github className="h-4 w-4" />
                GitHub
              </a>
            )}
          </div>

          {/* Highlights strip */}
          <div className="mt-12 grid gap-4 sm:grid-cols-3">
            {SITE_CONFIG.highlights.map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-slate-800/80 bg-navy-850/60 px-4 py-3.5 backdrop-blur-sm"
              >
                <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
                  {item.label}
                </p>
                <p className="mt-1 text-sm font-semibold text-white">{item.value}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About */}
      <section id="about" className="scroll-mt-24 border-t border-slate-800/70 py-16">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-electric-400">
              01 · About
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Focused on clarity, speed, and real-world impact.
            </h2>
            <div className="mt-4 inline-flex items-center gap-2 text-sm text-slate-400">
              <MapPin className="h-4 w-4 text-electric-400" />
              {SITE_CONFIG.location}
            </div>
          </div>

          <div className="space-y-4 lg:col-span-7">
            {SITE_CONFIG.aboutParagraphs.map((paragraph, idx) => (
              <p
                key={idx}
                className="text-sm leading-relaxed text-slate-300 sm:text-base"
              >
                {paragraph}
              </p>
            ))}

            <div className="grid gap-3 pt-2 sm:grid-cols-2">
              <div className="flex items-start gap-3 rounded-xl border border-slate-800/80 bg-navy-850/60 p-4">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-electric-400" />
                <div>
                  <p className="text-sm font-semibold text-white">Cloud-Managed Content</p>
                  <p className="mt-0.5 text-xs text-slate-400">
                    New projects go live straight from Firestore with zero redeploys.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-xl border border-slate-800/80 bg-navy-850/60 p-4">
                <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-electric-400" />
                <div>
                  <p className="text-sm font-semibold text-white">End-to-End Engineering</p>
                  <p className="mt-0.5 text-xs text-slate-400">
                    From responsive UI architecture to locked-down security rules.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Skills */}
      <section id="skills" className="scroll-mt-24 border-t border-slate-800/70 py-16">
        <div className="mb-10">
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-electric-400">
            02 · Skills &amp; Stack
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Technologies I work with
          </h2>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {SITE_CONFIG.skillGroups.map((group, idx) => {
            const icons = [Code2, Layers, Terminal]
            const Icon = icons[idx % icons.length]
            return (
              <div
                key={group.title}
                className="rounded-2xl border border-slate-800/85 bg-navy-850/65 p-6 transition-colors hover:border-electric-400/35"
              >
                <div className="mb-4 flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-electric-400/25 bg-electric-500/10 text-electric-300">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="text-base font-semibold text-white">{group.title}</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {group.items.map((item) => (
                    <span
                      key={item}
                      className="rounded-lg border border-slate-700/70 bg-navy-900/90 px-2.5 py-1 text-xs font-medium text-slate-200"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* Dynamic Projects Section */}
      <section id="projects" className="scroll-mt-24 border-t border-slate-800/70 py-16">
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <p className="font-mono text-xs font-semibold uppercase tracking-widest text-electric-400">
                03 · Projects
              </p>
              {isFirebaseConfigured && !error && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Live from Firestore
                </span>
              )}
            </div>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Featured Work
            </h2>
            <p className="mt-1.5 text-sm text-slate-400">
              Automatically synced and sorted by latest completion date.
            </p>
          </div>

          {isFirebaseConfigured && projects.length > 0 && (
            <div className="relative w-full md:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search title or tech stack..."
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

        {/* Category Filter Chips */}
        {isFirebaseConfigured && categories.length > 1 && (
          <div className="mb-8 flex flex-wrap items-center gap-2">
            {categories.map((category) => {
              const active = selectedCategory === category
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all duration-200 ${
                    active
                      ? 'border-electric-400 bg-electric-500/20 text-electric-300 shadow-[0_0_16px_-4px_rgba(56,189,248,0.4)]'
                      : 'border-slate-800 bg-navy-850/70 text-slate-400 hover:border-slate-700 hover:text-white'
                  }`}
                >
                  {category}
                </button>
              )
            })}
          </div>
        )}

        {/* Unconfigured Notice */}
        {!isFirebaseConfigured && <FirebaseSetupNotice />}

        {/* Loading State */}
        {isFirebaseConfigured && loading && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((item) => (
              <ProjectSkeleton key={item} />
            ))}
          </div>
        )}

        {/* Error State */}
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

        {/* Empty State (No published projects yet) */}
        {isFirebaseConfigured && !loading && !error && projects.length === 0 && (
          <EmptyState
            icon={FolderGit2}
            title="No published projects yet"
            description="Sign in to the Admin Dashboard to add and publish your first project to Cloud Firestore."
          />
        )}

        {/* Empty Filter Result */}
        {isFirebaseConfigured &&
          !loading &&
          !error &&
          projects.length > 0 &&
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

        {/* Project Cards Grid */}
        {isFirebaseConfigured && !loading && !error && filteredProjects.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProjects.map((project, index) => (
              <ProjectCard key={project.id} project={project} index={index} />
            ))}
          </div>
        )}
      </section>

      {/* Contact */}
      <section id="contact" className="scroll-mt-24 border-t border-slate-800/70 pt-16">
        <div className="relative overflow-hidden rounded-3xl border border-electric-400/20 bg-gradient-to-br from-navy-850 via-navy-800/90 to-navy-950 p-8 sm:p-12">
          <div
            className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-electric-500/15 blur-3xl"
            aria-hidden="true"
          />
          <div className="relative flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
            <div className="max-w-xl">
              <p className="font-mono text-xs font-semibold uppercase tracking-widest text-electric-400">
                04 · Contact
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Let&apos;s build something meaningful together.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
                Have a project idea, collaboration opportunity, or engineering role in
                mind? Reach out directly via email or explore my repositories on GitHub.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {SITE_CONFIG.email && (
                <a
                  href={`mailto:${SITE_CONFIG.email}`}
                  className="btn-primary px-6 py-3 text-sm"
                >
                  <Mail className="h-4 w-4" />
                  Send Email
                  <ArrowRight className="h-4 w-4" />
                </a>
              )}
              {SITE_CONFIG.githubUrl && (
                <a
                  href={SITE_CONFIG.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-secondary px-6 py-3 text-sm"
                >
                  <Github className="h-4 w-4" />
                  View GitHub
                </a>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
