import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Pencil, Trash2, Users, CalendarDays, Briefcase } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import QueryState from '../components/QueryState'
import StatusPill from '../components/StatusPill'
import { useToast } from '../context/ToastContext'
import api from '../services/api'
import { getErrorMessage } from '../utils/errors'
import { formatDate } from '../utils/format'
import useApi from '../utils/useApi'
import useDocumentTitle from '../utils/useDocumentTitle'

function Applicants({ opportunityId }) {
  const { notify } = useToast()
  const { data, loading, error, reload, setData } = useApi(() => api.get(`/opportunities/${opportunityId}/applications`), [opportunityId])

  async function respond(application, status) {
    try {
      await api.patch(`/opportunities/applications/${application.id}`, { status })
      setData((d) => ({ ...d, applications: d.applications.map((a) => (a.id === application.id ? { ...a, status } : a)) }))
      notify(`Application marked as ${status}.`)
    } catch (err) {
      notify(getErrorMessage(err), 'info')
    }
  }

  return (
    <div className="applicants">
      <QueryState loading={loading} error={error} onRetry={reload}>
        {data?.applications.length ? data.applications.map((a) => (
          <div className="applicant" key={a.id}>
            <div className="row-main">
              <h4>{a.applicant ? <Link to={`/members/${a.applicant.id}`}>{a.applicant.name}</Link> : 'Former member'}</h4>
              <p>{a.applicant?.title}{a.applicant?.email ? ` · ${a.applicant.email}` : ''}</p>
              {a.coverNote && <small>“{a.coverNote}”</small>}
            </div>
            <StatusPill status={a.status} />
            <div className="inline-actions">
              {a.status !== 'reviewing' && a.status === 'submitted' && <button type="button" className="btn btn-ghost" onClick={() => respond(a, 'reviewing')}>Review</button>}
              {a.status !== 'accepted' && <button type="button" className="btn btn-ghost" onClick={() => respond(a, 'accepted')}>Accept</button>}
              {a.status !== 'rejected' && <button type="button" className="btn btn-ghost danger" onClick={() => respond(a, 'rejected')}>Reject</button>}
            </div>
          </div>
        )) : <p className="empty-message">No applications yet.</p>}
      </QueryState>
    </div>
  )
}

export default function ManageOpportunities() {
  useDocumentTitle('Manage opportunities')
  const { notify } = useToast()
  const [openId, setOpenId] = useState(null)
  const { data, loading, error, reload, setData } = useApi(() => api.get('/opportunities/mine/posted'))
  const items = data?.opportunities || []

  async function remove(item) {
    if (!window.confirm(`Delete “${item.title}” and all its applications?`)) return
    try {
      await api.delete(`/opportunities/${item.id}`)
      setData((d) => ({ ...d, opportunities: d.opportunities.filter((o) => o.id !== item.id) }))
      notify('Opportunity deleted.', 'info')
    } catch (err) {
      notify(getErrorMessage(err), 'info')
    }
  }

  return (
    <>
      <PageHeader
        title="Manage Opportunities"
        description="Post internships, projects and collaborations, and review applicants."
        action={<Link to="/manage/opportunities/new" className="btn btn-primary"><Plus size={18} /> New opportunity</Link>}
      />

      <QueryState loading={loading} error={error} onRetry={reload}>
        {items.length ? items.map((item) => {
          const expired = new Date(item.deadline) < new Date()
          return (
            <article className="card" key={item.id}>
              <div className="manage-head">
                <div>
                  <span className="badge">{item.type}</span>
                  {!item.isActive && <span className="badge badge-muted">Hidden</span>}
                  {expired && <span className="badge badge-muted">Expired</span>}
                  <h3>{item.title}</h3>
                  <p className="card-sub"><CalendarDays size={14} /> Deadline {formatDate(item.deadline)} · {item.organization}</p>
                </div>
                <div className="inline-actions">
                  <button type="button" className="btn btn-secondary" onClick={() => setOpenId(openId === item.id ? null : item.id)}>
                    <Users size={16} /> Applicants ({item.applicationCount})
                  </button>
                  <Link to={`/manage/opportunities/${item.id}/edit`} className="icon-btn" aria-label={`Edit ${item.title}`}><Pencil size={17} /></Link>
                  <button type="button" className="icon-btn danger" onClick={() => remove(item)} aria-label={`Delete ${item.title}`}><Trash2 size={17} /></button>
                </div>
              </div>
              {openId === item.id && <Applicants opportunityId={item.id} />}
            </article>
          )
        }) : (
          <div className="empty-state card">
            <Briefcase size={35} />
            <h3>You haven’t posted anything yet</h3>
            <p>Create your first opportunity to start receiving applications.</p>
            <Link to="/manage/opportunities/new" className="btn btn-primary">Post an opportunity</Link>
          </div>
        )}
      </QueryState>
    </>
  )
}
