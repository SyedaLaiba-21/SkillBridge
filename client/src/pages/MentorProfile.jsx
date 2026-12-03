import { useState } from 'react'
import PageHeader from '../components/PageHeader'
import Field from '../components/Field'
import QueryState from '../components/QueryState'
import { useToast } from '../context/ToastContext'
import api from '../services/api'
import { getErrorMessage } from '../utils/errors'
import useApi from '../utils/useApi'
import useDocumentTitle from '../utils/useDocumentTitle'

function MentorForm({ initial }) {
  const { notify } = useToast()
  const [form, setForm] = useState({
    title: initial.title || '',
    bio: initial.bio || '',
    location: initial.location || '',
    expertise: (initial.expertise || []).join(', '),
    languages: (initial.languages || []).join(', '),
    availability: initial.availability || '',
    experienceYears: initial.experienceYears ?? 0,
    isActive: initial.isActive ?? true
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const change = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))

  async function submit(e) {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      await api.put('/mentors/me/profile', { ...form, experienceYears: Number(form.experienceYears) })
      notify('Mentor profile updated.')
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="card form-card" onSubmit={submit}>
      {error && <div className="form-error" role="alert">{error}</div>}
      <Field label="Headline">{(id) => <input id={id} name="title" value={form.title} onChange={change} maxLength={100} placeholder="e.g. Senior Frontend Developer" />}</Field>
      <Field label="Location">{(id) => <input id={id} name="location" value={form.location} onChange={change} maxLength={100} />}</Field>
      <Field label="Years of experience">{(id) => <input id={id} type="number" min={0} max={60} name="experienceYears" value={form.experienceYears} onChange={change} />}</Field>
      <Field label="Areas of expertise (comma separated)">{(id) => <input id={id} name="expertise" value={form.expertise} onChange={change} placeholder="React, JavaScript, CSS" />}</Field>
      <Field label="Languages (comma separated)">{(id) => <input id={id} name="languages" value={form.languages} onChange={change} placeholder="English, Urdu" />}</Field>
      <Field label="Availability">{(id) => <input id={id} name="availability" value={form.availability} onChange={change} maxLength={100} placeholder="Weekday evenings, 6–9 PM" />}</Field>
      <Field label="About you as a mentor">{(id) => <textarea id={id} name="bio" rows={5} value={form.bio} onChange={change} maxLength={600} />}</Field>
      <label className="toggle-row">
        <span><strong>Listed publicly</strong><small>Show your profile on the Mentors page.</small></span>
        <input type="checkbox" name="isActive" checked={form.isActive} onChange={change} />
      </label>
      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save mentor profile'}</button>
      </div>
    </form>
  )
}

export default function MentorProfile() {
  useDocumentTitle('Mentor profile')
  const { data, loading, error, reload } = useApi(() => api.get('/mentors/me/profile'))

  return (
    <>
      <PageHeader title="Mentor Profile" description="This is what learners see on the Mentors page." />
      <QueryState loading={loading} error={error} onRetry={reload}>
        {data && <MentorForm initial={data.mentor} />}
      </QueryState>
    </>
  )
}
