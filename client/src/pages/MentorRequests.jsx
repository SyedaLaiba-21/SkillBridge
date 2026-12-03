import { Link } from 'react-router-dom'
import { Inbox } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import QueryState from '../components/QueryState'
import StatusPill from '../components/StatusPill'
import { useToast } from '../context/ToastContext'
import api from '../services/api'
import { getErrorMessage } from '../utils/errors'
import { timeAgo } from '../utils/format'
import useApi from '../utils/useApi'
import useDocumentTitle from '../utils/useDocumentTitle'

export default function MentorRequests() {
  useDocumentTitle('Mentor requests')
  const { notify } = useToast()
  const { data, loading, error, reload, setData } = useApi(() => api.get('/mentors/requests/incoming'))
  const requests = data?.requests || []

  async function respond(request, status) {
    try {
      const { data: res } = await api.patch(`/mentors/requests/${request.id}`, { status })
      setData((d) => ({ ...d, requests: d.requests.map((r) => (r.id === request.id ? { ...r, status: res.request.status } : r)) }))
      notify(res.message)
    } catch (err) {
      notify(getErrorMessage(err), 'info')
    }
  }

  return (
    <>
      <PageHeader
        title="Mentor Requests"
        description="People who asked you to be their mentor."
        action={<Link to="/mentor/profile" className="btn btn-secondary">Edit mentor profile</Link>}
      />

      <QueryState loading={loading} error={error} onRetry={reload}>
        {requests.length ? (
          <div className="row-list">
            {requests.map((r) => (
              <article className="row-item card" key={r.id}>
                <div className="row-main">
                  <h3>{r.requester ? <Link to={`/members/${r.requester.id}`}>{r.requester.name}</Link> : 'Former member'}</h3>
                  <p>{r.requester?.title}{r.requester?.location ? ` · ${r.requester.location}` : ''}</p>
                  <small>“{r.message}”</small>
                  <small>Received {timeAgo(r.createdAt)}</small>
                </div>
                {r.status === 'pending' ? (
                  <div className="inline-actions">
                    <button type="button" className="btn btn-primary" onClick={() => respond(r, 'accepted')}>Accept</button>
                    <button type="button" className="btn btn-secondary" onClick={() => respond(r, 'declined')}>Decline</button>
                  </div>
                ) : <StatusPill status={r.status} />}
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state card">
            <Inbox size={35} />
            <h3>No requests yet</h3>
            <p>Complete your mentor profile so learners can find you.</p>
            <Link to="/mentor/profile" className="btn btn-primary">Complete mentor profile</Link>
          </div>
        )}
      </QueryState>
    </>
  )
}
