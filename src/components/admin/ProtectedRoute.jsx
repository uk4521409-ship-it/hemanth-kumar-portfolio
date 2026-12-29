import { Navigate, useLocation } from 'react-router-dom'
import { Copy, Loader2, LogOut, ShieldAlert } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import FirebaseSetupNotice from '../ui/FirebaseSetupNotice'

export default function ProtectedRoute({ children }) {
  const { user, loading, isAdmin, isFirebaseConfigured, adminConfigMode, signOut } =
    useAuth()
  const { toast } = useToast()
  const location = useLocation()

  if (!isFirebaseConfigured) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <FirebaseSetupNotice />
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-4">
        <Loader2 className="h-8 w-8 animate-spin text-electric-400" />
        <p className="mt-3 text-sm text-slate-400">Verifying admin session...</p>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/admin/login" replace state={{ from: location }} />
  }

  if (!isAdmin) {
    const handleCopyUid = async () => {
      try {
        await navigator.clipboard.writeText(user.uid)
        toast.success('Copied your Firebase UID to clipboard.')
      } catch {
        toast.error('Unable to copy automatically — please select and copy the UID.')
      }
    }

    return (
      <div className="mx-auto max-w-xl px-4 py-20 sm:px-6">
        <div className="rounded-2xl border border-rose-500/35 bg-navy-850/90 p-8 text-center shadow-card">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-400">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-xl font-bold text-white">Access Denied</h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-300">
            {adminConfigMode === 'unconfigured' ? (
              <>
                No administrator UID or email is configured yet. Set{' '}
                <code className="rounded bg-navy-950 px-1.5 py-0.5 font-mono text-xs text-electric-300">
                  VITE_ADMIN_UID
                </code>{' '}
                in your <code className="font-mono text-electric-300">.env</code> file
                (and in <code className="font-mono text-electric-300">firestore.rules</code>{' '}
                / <code className="font-mono text-electric-300">storage.rules</code>).
              </>
            ) : (
              <>
                The signed-in account (<span className="text-white">{user.email}</span>)
                is not authorized to manage this portfolio.
              </>
            )}
          </p>

          <div className="mt-5 rounded-xl border border-slate-800 bg-navy-950/90 p-3.5 text-left">
            <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
              Your Firebase Auth UID
            </p>
            <div className="mt-1.5 flex items-center justify-between gap-2">
              <code className="truncate font-mono text-xs text-electric-300">
                {user.uid}
              </code>
              <button
                type="button"
                onClick={handleCopyUid}
                className="inline-flex shrink-0 items-center gap-1 rounded-md border border-slate-700 bg-navy-800 px-2 py-1 text-xs text-slate-200 transition-colors hover:border-electric-400/50 hover:text-white"
              >
                <Copy className="h-3 w-3" />
                Copy
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => signOut()}
            className="btn-secondary mt-6 w-full"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </div>
    )
  }

  return children
}
