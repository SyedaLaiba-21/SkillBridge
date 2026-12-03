import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { Search, BriefcaseBusiness, MapPin, Clock, ArrowRight, CalendarDays, CheckCircle2, Wallet } from 'lucide-react'
import Modal from '../components/Modal'
import QueryState from '../components/QueryState'
import Field from '../components/Field'
import { useToast } from '../context/ToastContext'
import api from '../services/api'
import { getErrorMessage } from '../utils/errors'
import { formatDate } from '../utils/format'
import useApi from '../utils/useApi'
import useDebounce from '../utils/useDebounce'
import useDocumentTitle from '../utils/useDocumentTitle'

const types = ['All', 'Internship', 'Project', 'Collaboration']

function DetailList({ title, items }) {
  if (!items?.length) return null
  return (
    <>
      <h3 className="modal-heading">{title}</h3>
      <ul className="detail-list">{items.map((x) => <li key={x}>{x}</li>)}</ul>
    </>
  )
}

function OpportunityModal({ item, onClose, onApplied }) {
  const { notify } = useToast()
  const location = useLocation()
  const user = useSelector((state) => state.auth.user)
  const token = useSelector((state) => state.auth.token)
  const [coverNote, setCoverNote] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  const isOwner = item.postedBy && user && item.postedBy === user.id

  async function apply(e) {
    e.preventDefault()
    setSending(true)
    setError('')
    try {
      const { data } = await api.post(`/opportunities/${item.id}/apply`, { coverNote })
      notify(data.message)
      onApplied(item.id)
      onClose()
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setSending(false)
    }
  }

  return (
    <Modal title={item.title} onClose={onClose}>
      <p className="modal-sub">{item.organization} · <span className="badge">{item.type}</span></p>
      <p className="modal-text">{item.description}</p>

      <div className="opportunity-details stacked">
        <span><MapPin size={16} /> {item.location}</span>
        <span><Clock size={16} /> {item.duration}</span>
        {item.compensation && <span><Wallet size={16} /> {item.compensation}</span>}
        <span><CalendarDays size={16} /> Deadline: {formatDate(item.deadline)}</span>
      </div>

      <DetailList title="Responsibilities" items={item.responsibilities} />
      <DetailList title="Requirements" items={item.requirements} />
      <DetailList title="Benefits" items={item.benefits} />

      {item.tags.length > 0 && (
        <>
          <h3 className="modal-heading">Skills</h3>
          <div className="tags">{item.tags.map((t) => <span key={t}>{t}</span>)}</div>
        </>
      )}

      <hr className="modal-divider" />

      {item.hasApplied ? (
        <p className="applied-note"><CheckCircle2 size={18} /> You have already applied to this opportunity.</p>
      ) : isOwner ? (
        <p className="empty-message">You posted this opportunity.</p>
      ) : token ? (
        <form onSubmit={apply} className="form-stack full">
          {error && <div className="form-error" role="alert">{error}</div>}
          <Field label="Cover note (optional)">
            {(id) => (
              <textarea id={id} rows={4} value={coverNote} onChange={(e) => setCoverNote(e.target.value)}
                placeholder="Tell them why you are a great fit." maxLength={1000} />
            )}
          </Field>
          <button type="submit" className="btn btn-primary" disabled={sending}>{sending ? 'Submitting…' : 'Apply now'}</button>
        </form>
      ) : (
        <Link to="/login" state={{ from: location }} className="btn btn-primary">Log in to apply</Link>
      )}
    </Modal>
  )
}

export default function Opportunities() {
  useDocumentTitle('Opportunities')
  const [search, setSearch] = useState('')
  const [type, setType] = useState('All')
  const [selected, setSelected] = useState(null)
  const token = useSelector((state) => state.auth.token)
  const debounced = useDebounce(search)

  // Re-fetch on login/logout so the "Applied" flags stay correct.
  const { data, loading, error, reload, setData } = useApi(
    () => api.get('/opportunities', { params: { search: debounced || undefined, type } }),
    [debounced, type, token]
  )
  const items = data?.opportunities || []

  function markApplied(id) {
    setData((d) => ({ ...d, opportunities: d.opportunities.map((o) => (o.id === id ? { ...o, hasApplied: true } : o)) }))
    setSelected((s) => (s ? { ...s, hasApplied: true } : s))
  }

  return (
    <main className="listing-page">
      <section className="listing-heading">
        <span className="eyebrow">Take the next step</span>
        <h1>Explore Opportunities</h1>
        <p>Find projects, internships and collaborations to apply your skills.</p>
      </section>

      <div className="listing-search">
        <Search size={20} aria-hidden="true" />
        <input type="search" placeholder="Search opportunities, organizations or skills..." aria-label="Search opportunities"
          value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      <div className="category-filters" role="group" aria-label="Filter by type">
        {types.map((item) => (
          <button key={item} type="button" aria-pressed={type === item}
            className={`chip ${type === item ? 'active' : ''}`} onClick={() => setType(item)}>
            {item}
          </button>
        ))}
      </div>

      <section className="listing-results">
        <div className="results-heading">
          <h2>Latest Opportunities</h2>
          <span>{data ? `${data.total} ${data.total === 1 ? 'opportunity' : 'opportunities'} found` : ''}</span>
        </div>

        <QueryState loading={loading} error={error} onRetry={reload}>
          <div className="opportunity-list">
            {items.map((item) => (
              <article className="opportunity-card" key={item.id}>
                <div className="listing-card-icon"><BriefcaseBusiness size={25} /></div>

                <div className="opportunity-main">
                  <span className="badge">{item.type}</span>
                  <h3>{item.title}</h3>
                  <p className="opportunity-organization">{item.organization}</p>
                  <p className="opportunity-description">{item.description}</p>

                  <div className="opportunity-details">
                    <span><MapPin size={16} /> {item.location}</span>
                    <span><Clock size={16} /> {item.duration}</span>
                    {item.compensation && <span><Wallet size={16} /> {item.compensation}</span>}
                    <span><CalendarDays size={16} /> Deadline: {formatDate(item.deadline)}</span>
                  </div>

                  <div className="tags">{item.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
                </div>

                <button type="button" className={`btn ${item.hasApplied ? 'btn-ghost' : 'btn-secondary'}`} onClick={() => setSelected(item)}>
                  {item.hasApplied ? 'Applied ✓' : <>View Details <ArrowRight size={17} /></>}
                </button>
              </article>
            ))}
          </div>

          {items.length === 0 && (
            <div className="empty-state">
              <BriefcaseBusiness size={35} />
              <h3>No opportunities found</h3>
              <p>Try another search or opportunity type.</p>
            </div>
          )}
        </QueryState>
      </section>

      {selected && <OpportunityModal item={selected} onClose={() => setSelected(null)} onApplied={markApplied} />}
    </main>
  )
}
