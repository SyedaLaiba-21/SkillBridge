import { Link } from 'react-router-dom'
import { Users, BriefcaseBusiness, CalendarDays } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import QueryState from '../components/QueryState'
import StatusPill from '../components/StatusPill'
import { useToast } from '../context/ToastContext'
import api from '../services/api'
import { getErrorMessage } from '../utils/errors'
import { formatDate, timeAgo } from '../utils/format'
import useApi from '../utils/useApi'
import useDocumentTitle from '../utils/useDocumentTitle'

export default function Activity() {
  useDocumentTitle('My activity')
  const { notify } = useToast()
  const requests = useApi(() => api.get('/mentors/requests/mine'))
  const applications = useApi(() => api.get('/opportunities/applications/mine'))

  async function cancel(request) {
    if (!window.confirm('Cancel this mentorship request?')) return
    try {
      await api.delete(`/mentors/requests/${request.id}`)
      requests.setData((d) => ({ ...d, requests: d.requests.filter((r) => r.id !== request.id) }))
      notify('Request cancelled.', 'info')
    } catch (err) {
      notify(getErrorMessage(err), 'info')
    }
  }

  async function withdraw(application) {
    if (!window.confirm('Withdraw this application?')) return
    try {
      await api.delete(`/opportunities/applications/${application.id}`)
      applications.setData((d) => ({ ...d, applications: d.applications.filter((a) => a.id !== application.id) }))
      notify('Application withdrawn.', 'info')
    } catch (err) {
      notify(getErrorMessage(err), 'info')
    }
  }

  return (
    <>
      <PageHeader title="My Activity" description="Track your mentorship requests and opportunity applications." />

      <section className="card">
        <h2><Users size={21} /> Mentorship requests</h2>
        <QueryState loading={requests.loading} error={requests.error} onRetry={requests.reload}>
          {requests.data?.requests.length ? (
            <div className="row-list">
              {requests.data.requests.map((r) => (
                <article className="row-item" key={r.id}>
                  <div className="row-main">
                    <h3>{r.mentor?.name || 'Mentor'}</h3>
                    <p>{r.mentor?.title}</p>
                    <small>“{r.message}”</small>
                    <small>Sent {timeAgo(r.createdAt)}</small>
                  </div>
                  <StatusPill status={r.status} />
                  {r.status === 'pending' && (
                    <button type="button" className="btn btn-ghost danger" onClick={() => cancel(r)}>Cancel</button>
                  )}
                </article>
              ))}
            </div>
          ) : (
            <p className="empty-message">No requests yet. <Link to="/mentors">Find a mentor</Link></p>
          )}
        </QueryState>
      </section>

      <section className="card">
        <h2><BriefcaseBusiness size={21} /> Applications</h2>
        <QueryState loading={applications.loading} error={applications.error} onRetry={applications.reload}>
          {applications.data?.applications.length ? (
            <div className="row-list">
              {applications.data.applications.map((a) => (
                <article className="row-item" key={a.id}>
                  <div className="row-main">
                    <h3>{a.opportunity.title}</h3>
                    <p>{a.opportunity.organization} · {a.opportunity.type}</p>
                    <small><CalendarDays size={13} /> Deadline {formatDate(a.opportunity.deadline)} · Applied {timeAgo(a.createdAt)}</small>
                  </div>
                  <StatusPill status={a.status} />
                  {a.status === 'submitted' && (
                    <button type="button" className="btn btn-ghost danger" onClick={() => withdraw(a)}>Withdraw</button>
                  )}
                </article>
              ))}
            </div>
          ) : (
            <p className="empty-message">No applications yet. <Link to="/opportunities">Browse opportunities</Link></p>
          )}
        </QueryState>
      </section>
    </>
  )
}
