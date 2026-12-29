import { Link } from 'react-router-dom'
import { FileText, Github, Linkedin, Mail, ShieldCheck } from 'lucide-react'
import { SITE_CONFIG } from '../../config/siteConfig'

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="mt-16 border-t border-slate-800/70 bg-navy-950/50">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-slate-400 sm:flex-row sm:px-6 lg:px-8">
        <p className="text-center sm:text-left">
          © {year}{' '}
          <span className="font-semibold text-slate-200">{SITE_CONFIG.name}</span>
          . Built with React.js, Tailwind CSS &amp; Firebase.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-5">
          {SITE_CONFIG.githubUrl && (
            <a
              href={SITE_CONFIG.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 transition-colors hover:text-white"
            >
              <Github className="h-4 w-4" />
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
              <Linkedin className="h-4 w-4" />
              <span>LinkedIn</span>
            </a>
          )}
          {SITE_CONFIG.email && (
            <a
              href={`mailto:${SITE_CONFIG.email}`}
              className="inline-flex items-center gap-1.5 transition-colors hover:text-white"
            >
              <Mail className="h-4 w-4" />
              <span>Email</span>
            </a>
          )}
          <Link
            to="/resume"
            className="inline-flex items-center gap-1.5 transition-colors hover:text-white"
          >
            <FileText className="h-4 w-4" />
            <span>Resume</span>
          </Link>
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 transition-colors hover:text-white"
          >
            <ShieldCheck className="h-4 w-4" />
            <span>Admin</span>
          </Link>
        </div>
      </div>
    </footer>
  )
}
