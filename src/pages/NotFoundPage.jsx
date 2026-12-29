import { Link } from 'react-router-dom'
import { ArrowLeft, Compass } from 'lucide-react'
import EmptyState from '../components/ui/EmptyState'

export default function NotFoundPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-24 sm:px-6">
      <EmptyState
        icon={Compass}
        title="404 — Page not found"
        description="The page you're looking for doesn't exist or has been moved."
        action={
          <Link to="/" className="btn-primary">
            <ArrowLeft className="h-4 w-4" />
            Return Home
          </Link>
        }
      />
    </div>
  )
}
