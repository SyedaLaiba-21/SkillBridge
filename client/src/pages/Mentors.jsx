import { useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { Search, Users, MapPin, Star, ArrowRight, GraduationCap, Clock, Languages } from 'lucide-react'
import Modal from '../components/Modal'
import QueryState from '../components/QueryState'
import Field from '../components/Field'
import { useToast } from '../context/ToastContext'
import api from '../services/api'
import { getErrorMessage } from '../utils/errors'
import useApi from '../utils/useApi'
import useDebounce from '../utils/useDebounce'
import useDocumentTitle from '../utils/useDocumentTitle'

const experienceLabel = (years) => `${years} ${years === 1 ? 'year' : 'years'} experience`

function MentorModal({ mentor, onClose }) {
  const { notify } = useToast()
  const location = useLocation()
  const user = useSelector((state) => state.auth.user)
  const token = useSelector((state) => state.auth.token)
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  const isSelf = mentor.user && user && mentor.user === user.id

  async function send(e) {
    e.preventDefault()
    setSending(true)
    setError('')
    try {
      const { data } = await api.post(`/mentors/${mentor.id}/request`, { message })
      notify(data.message)
      onClose()
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setSending(false)
    }
  }

  return (
    <Modal title={mentor.name} onClose={onClose}>
      <p className="modal-sub">{mentor.title}</p>
      <div className="mentor-detail"><GraduationCap size={17} /><span>{experienceLabel(mentor.experienceYears)}</span></div>
      {mentor.location && <div className="mentor-detail"><MapPin size={17} /><span>{mentor.location}</span></div>}
      <div className="mentor-detail"><Star size={17} /><span>{mentor.rating.toFixed(1)} rating · {mentor.reviewCount} reviews</span></div>

      {mentor.availability && <div className="mentor-detail"><Clock size={17} /><span>Available: {mentor.availability}</span></div>}
      {mentor.languages?.length > 0 && <div className="mentor-detail"><Languages size={17} /><span>Speaks {mentor.languages.join(', ')}</span></div>}

      {mentor.bio && <p className="modal-text">{mentor.bio}</p>}
      <h3 className="modal-heading">Expertise</h3>
      <div className="tags">{mentor.expertise.map((x) => <span key={x}>{x}</span>)}</div>

      <hr className="modal-divider" />

      {isSelf ? (
        <p className="empty-message">This is your own mentor profile.</p>
      ) : token ? (
        <form onSubmit={send} className="form-stack full">
          {error && <div className="form-error" role="alert">{error}</div>}
          <Field label={`Introduce yourself to ${mentor.name.split(' ')[0]}`}>
            {(id) => (
              <textarea id={id} rows={4} value={message} onChange={(e) => setMessage(e.target.value)}
                placeholder="What would you like to learn and why?" minLength={10} maxLength={500} required />
            )}
          </Field>
          <button type="submit" className="btn btn-primary" disabled={sending}>{sending ? 'Sending…' : 'Send mentorship request'}</button>
        </form>
      ) : (
        <Link to="/login" state={{ from: location }} className="btn btn-primary">Log in to request mentorship</Link>
      )}
    </Modal>
  )
}

export default function Mentors() {
  useDocumentTitle('Find mentors')
  const [params] = useSearchParams()
  const [search, setSearch] = useState(params.get('search') || '')
  const [selected, setSelected] = useState(null)
  const debounced = useDebounce(search)

  const { data, loading, error, reload } = useApi(
    () => api.get('/mentors', { params: { search: debounced || undefined } }),
    [debounced]
  )
  const mentors = data?.mentors || []

  return (
    <main className="listing-page">
      <section className="listing-heading">
        <span className="eyebrow">Learn from others</span>
        <h1>Find Your Mentor</h1>
        <p>Connect with experienced people who can guide your learning journey.</p>
      </section>

      <div className="listing-search">
        <Search size={20} aria-hidden="true" />
        <input type="search" placeholder="Search mentors by name, skill or location..." aria-label="Search mentors"
          value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      <section className="listing-results">
        <div className="results-heading">
          <h2>Available Mentors</h2>
          <span>{data ? `${data.total} ${data.total === 1 ? 'mentor' : 'mentors'} found` : ''}</span>
        </div>

        <QueryState loading={loading} error={error} onRetry={reload}>
          <div className="listing-grid">
            {mentors.map((mentor) => (
              <article className="mentor-card" key={mentor.id}>
                <div className="mentor-card-top">
                  <div className="mentor-avatar">{mentor.initials}</div>
                  {mentor.reviewCount > 0 && (
                    <span className="mentor-rating"><Star size={15} fill="currentColor" /> {mentor.rating.toFixed(1)}</span>
                  )}
                </div>

                <h3>{mentor.name}</h3>
                <h4>{mentor.title || 'Mentor'}</h4>

                <div className="mentor-detail"><GraduationCap size={17} /><span>{experienceLabel(mentor.experienceYears)}</span></div>
                {mentor.location && <div className="mentor-detail"><MapPin size={17} /><span>{mentor.location}</span></div>}
                {mentor.availability && <div className="mentor-detail"><Clock size={17} /><span>{mentor.availability}</span></div>}

                <div className="mentor-expertise">
                  <strong>Expertise</strong>
                  <p>{mentor.expertise.length ? mentor.expertise.join(', ') : 'Not added yet'}</p>
                </div>

                <button type="button" className="btn btn-secondary btn-block" onClick={() => setSelected(mentor)}>
                  View Mentor <ArrowRight size={17} />
                </button>
              </article>
            ))}
          </div>

          {mentors.length === 0 && (
            <div className="empty-state">
              <Users size={35} />
              <h3>No mentors found</h3>
              <p>Try searching for another name or skill.</p>
            </div>
          )}
        </QueryState>
      </section>

      {selected && <MentorModal mentor={selected} onClose={() => setSelected(null)} />}
    </main>
  )
}
