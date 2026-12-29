import { Database, ExternalLink, Terminal } from 'lucide-react'
import { missingFirebaseKeys } from '../../config/firebase'

export default function FirebaseSetupNotice({ compact = false }) {
  return (
    <div className="rounded-2xl border border-amber-500/30 bg-amber-950/15 p-6 text-left backdrop-blur-sm">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-300">
          <Database className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-base font-semibold text-amber-200">
            Firebase Cloud Configuration Required
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
            This portfolio reads and manages projects directly from Cloud Firestore.
            Add your Firebase Web App credentials in a local <code className="rounded bg-navy-950 px-1.5 py-0.5 font-mono text-xs text-electric-300">.env</code>{' '}
            file (copied from <code className="rounded bg-navy-950 px-1.5 py-0.5 font-mono text-xs text-electric-300">.env.example</code>) and restart Vite to connect live data.
          </p>

          {!compact && missingFirebaseKeys.length > 0 && (
            <div className="mt-4 rounded-xl border border-slate-800 bg-navy-950/80 p-3.5">
              <div className="mb-2 flex items-center gap-2 text-xs font-medium text-slate-400">
                <Terminal className="h-3.5 w-3.5 text-electric-400" />
                Missing environment variables:
              </div>
              <div className="flex flex-wrap gap-1.5">
                {missingFirebaseKeys.map((key) => (
                  <code
                    key={key}
                    className="rounded-md border border-amber-500/20 bg-amber-500/10 px-2 py-0.5 font-mono text-[11px] text-amber-200"
                  >
                    {key}
                  </code>
                ))}
              </div>
            </div>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-slate-400">
            <span>
              Full setup guide: <code className="font-mono text-electric-300">docs/FIREBASE_SETUP.md</code>
            </span>
            <a
              href="https://console.firebase.google.com/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-medium text-electric-300 transition-colors hover:text-electric-400"
            >
              Firebase Console
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
