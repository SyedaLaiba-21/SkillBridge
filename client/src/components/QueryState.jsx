import { Loader2, AlertCircle } from 'lucide-react'

// Wraps data-driven UI: shows a spinner, an error with retry, or the children.
export default function QueryState({ loading, error, onRetry, children }) {
  if (loading) {
    return <div className="loading" role="status"><Loader2 className="spin" size={22} /> Loading…</div>
  }
  if (error) {
    return (
      <div className="error-state card" role="alert">
        <AlertCircle size={28} />
        <p>{error}</p>
        {onRetry && <button type="button" className="btn btn-secondary" onClick={onRetry}>Try again</button>}
      </div>
    )
  }
  return children
}
