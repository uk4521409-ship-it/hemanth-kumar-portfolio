import { Link } from 'react-router-dom'
import { ArrowLeft, ExternalLink, Github, Linkedin, Mail, Printer } from 'lucide-react'
import { FEATURED_GITHUB_PROJECTS, SITE_CONFIG } from '../config/siteConfig'

export default function ResumePage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Screen-only toolbar */}
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-slate-400 transition-colors hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Portfolio
        </Link>
        <button
          type="button"
          onClick={() => window.print()}
          className="btn-primary px-4 py-2 text-sm"
        >
          <Printer className="h-4 w-4" />
          Print / Save as PDF
        </button>
      </div>

      {/* ATS-Friendly Resume Sheet */}
      <article className="rounded-2xl border border-slate-800 bg-navy-850/90 p-8 text-slate-200 shadow-card print:border-0 print:bg-white print:p-0 print:text-slate-900 print:shadow-none sm:p-10">
        <header className="border-b border-slate-800 pb-6 print:border-slate-300">
          <h1 className="text-3xl font-bold tracking-tight text-white print:text-slate-900">
            {SITE_CONFIG.name}
          </h1>
          <p className="mt-1.5 text-sm font-medium text-electric-300 print:text-slate-700">
            {SITE_CONFIG.headline}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-400 print:text-slate-600">
            <span>{SITE_CONFIG.location}</span>
            {SITE_CONFIG.email && (
              <a
                href={`mailto:${SITE_CONFIG.email}`}
                className="inline-flex items-center gap-1 hover:text-white print:text-slate-700"
              >
                <Mail className="h-3.5 w-3.5" />
                {SITE_CONFIG.email}
              </a>
            )}
            {SITE_CONFIG.githubUrl && (
              <a
                href={SITE_CONFIG.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 hover:text-white print:text-slate-700"
              >
                <Github className="h-3.5 w-3.5" />
                github.com/uk4521409-ship-it
              </a>
            )}
            {SITE_CONFIG.linkedinUrl && (
              <a
                href={SITE_CONFIG.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 hover:text-white print:text-slate-700"
              >
                <Linkedin className="h-3.5 w-3.5" />
                LinkedIn
              </a>
            )}
          </div>
        </header>

        {/* Summary */}
        <section className="mt-6">
          <h2 className="font-mono text-xs font-semibold uppercase tracking-widest text-electric-400 print:text-slate-800">
            Summary
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-300 print:text-slate-700">
            {SITE_CONFIG.aboutParagraphs[0]} {SITE_CONFIG.aboutParagraphs[1]}
          </p>
        </section>

        {/* Education */}
        <section className="mt-7">
          <h2 className="font-mono text-xs font-semibold uppercase tracking-widest text-electric-400 print:text-slate-800">
            Education
          </h2>
          {SITE_CONFIG.education.map((edu) => (
            <div key={edu.degree} className="mt-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-sm font-semibold text-white print:text-slate-900">
                  {edu.degree}
                </h3>
                <span className="font-mono text-xs text-slate-400 print:text-slate-600">
                  {edu.period}
                </span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-400 print:text-slate-600">
                Focus: {edu.focusAreas.join(' · ')}
              </p>
            </div>
          ))}
        </section>

        {/* Technical Skills */}
        <section className="mt-7">
          <h2 className="font-mono text-xs font-semibold uppercase tracking-widest text-electric-400 print:text-slate-800">
            Technical Skills
          </h2>
          <dl className="mt-3 space-y-2 text-sm">
            {SITE_CONFIG.skillGroups.map((group) => (
              <div key={group.title} className="flex flex-col sm:flex-row sm:gap-3">
                <dt className="w-32 shrink-0 font-semibold text-white print:text-slate-900">
                  {group.title}:
                </dt>
                <dd className="text-slate-300 print:text-slate-700">
                  {group.items.join(', ')}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Selected Projects */}
        <section className="mt-7">
          <h2 className="font-mono text-xs font-semibold uppercase tracking-widest text-electric-400 print:text-slate-800">
            Projects
          </h2>
          <div className="mt-3 space-y-4">
            {FEATURED_GITHUB_PROJECTS.map((project) => (
              <div key={project.id}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-sm font-semibold text-white print:text-slate-900">
                    {project.title}
                  </h3>
                  <div className="flex items-center gap-3 text-xs text-electric-300 print:text-slate-600">
                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 hover:underline"
                      >
                        GitHub
                        <ExternalLink className="h-3 w-3 no-print" />
                      </a>
                    )}
                    {project.liveDemoUrl && (
                      <a
                        href={project.liveDemoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 hover:underline"
                      >
                        Live Demo
                        <ExternalLink className="h-3 w-3 no-print" />
                      </a>
                    )}
                  </div>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-300 print:text-slate-700">
                  {project.shortDescription}
                </p>
                <p className="mt-1 font-mono text-[11px] text-slate-400 print:text-slate-600">
                  Stack: {project.technologies.join(', ')}
                </p>
              </div>
            ))}
          </div>
        </section>
      </article>
    </div>
  )
}
