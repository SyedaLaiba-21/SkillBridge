import { Link } from 'react-router-dom'
import useDocumentTitle from '../utils/useDocumentTitle'

export default function NotFound() {
  useDocumentTitle('Page not found')
  return (
    <main className="status-page">
      <span className="status-code">404</span>
      <h1>Page not found</h1>
      <p>The page you are looking for doesn&rsquo;t exist or has been moved.</p>
      <Link to="/" className="btn btn-primary">Back to home</Link>
    </main>
  )
}
