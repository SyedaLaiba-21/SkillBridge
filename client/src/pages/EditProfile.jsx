import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { Plus, Trash2 } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import Field from '../components/Field'
import QueryState from '../components/QueryState'
import { useToast } from '../context/ToastContext'
import { updateUser } from '../store/authSlice'
import api from '../services/api'
import { getErrorMessage } from '../utils/errors'
import useApi from '../utils/useApi'
import { profileFromApi } from '../utils/profile'
import useDocumentTitle from '../utils/useDocumentTitle'

const emptyEducation = { institution: '', degree: '', year: '' }
const emptyExperience = { company: '', title: '', description: '' }

function ProfileForm({ initial }) {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { notify } = useToast()
  const [form, setForm] = useState(initial)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const set = (name, value) => setForm((prev) => ({ ...prev, [name]: value }))
  const handleChange = (e) => set(e.target.name, e.target.value)
  const handleLink = (e) => setForm((prev) => ({ ...prev, links: { ...prev.links, [e.target.name]: e.target.value } }))

  const updateItem = (list, index, field, value) =>
    setForm((prev) => ({ ...prev, [list]: prev[list].map((item, i) => (i === index ? { ...item, [field]: value } : item)) }))
  const addItem = (list, empty) => setForm((prev) => ({ ...prev, [list]: [...prev[list], { ...empty }] }))
  const removeItem = (list, index) => setForm((prev) => ({ ...prev, [list]: prev[list].filter((_, i) => i !== index) }))

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      const { data } = await api.put('/profile/me', form)
      dispatch(updateUser({ name: data.profile.name, title: data.profile.title, email: data.profile.email }))
      notify('Profile updated successfully!')
      navigate('/profile')
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="card form-card" onSubmit={handleSubmit}>
      {error && <div className="form-error" role="alert">{error}</div>}
      <h2>Personal information</h2>

      <Field label="Full name">{(id) => <input id={id} name="name" value={form.name} onChange={handleChange} maxLength={80} required />}</Field>
      <Field label="Professional title">{(id) => <input id={id} name="title" value={form.title} onChange={handleChange} maxLength={100} placeholder="e.g. Frontend Developer" />}</Field>
      <Field label="Email">{(id) => <input id={id} type="email" name="email" value={form.email} onChange={handleChange} required />}</Field>
      <Field label="Location">{(id) => <input id={id} name="location" value={form.location} onChange={handleChange} maxLength={100} placeholder="City, Country" />}</Field>
      <Field label="About me">{(id) => <textarea id={id} name="bio" value={form.bio} onChange={handleChange} rows={5} maxLength={500} />}</Field>

      <div className="form-section-head">
        <h2>Education</h2>
        <button type="button" className="btn btn-ghost" onClick={() => addItem('education', emptyEducation)}><Plus size={16} /> Add</button>
      </div>
      {form.education.map((item, i) => (
        <div className="repeat-group" key={i}>
          <Field label="Institution">{(id) => <input id={id} value={item.institution} maxLength={120} onChange={(e) => updateItem('education', i, 'institution', e.target.value)} />}</Field>
          <Field label="Degree">{(id) => <input id={id} value={item.degree} maxLength={120} onChange={(e) => updateItem('education', i, 'degree', e.target.value)} />}</Field>
          <Field label="Year">{(id) => <input id={id} value={item.year} maxLength={20} onChange={(e) => updateItem('education', i, 'year', e.target.value)} />}</Field>
          <button type="button" className="btn btn-ghost danger" onClick={() => removeItem('education', i)}><Trash2 size={16} /> Remove</button>
        </div>
      ))}

      <div className="form-section-head">
        <h2>Experience</h2>
        <button type="button" className="btn btn-ghost" onClick={() => addItem('experience', emptyExperience)}><Plus size={16} /> Add</button>
      </div>
      {form.experience.map((item, i) => (
        <div className="repeat-group" key={i}>
          <Field label="Company">{(id) => <input id={id} value={item.company} maxLength={120} onChange={(e) => updateItem('experience', i, 'company', e.target.value)} />}</Field>
          <Field label="Role">{(id) => <input id={id} value={item.title} maxLength={120} onChange={(e) => updateItem('experience', i, 'title', e.target.value)} />}</Field>
          <Field label="Description">{(id) => <textarea id={id} rows={3} value={item.description} maxLength={500} onChange={(e) => updateItem('experience', i, 'description', e.target.value)} />}</Field>
          <button type="button" className="btn btn-ghost danger" onClick={() => removeItem('experience', i)}><Trash2 size={16} /> Remove</button>
        </div>
      ))}

      <h2>Social links</h2>
      <Field label="GitHub">{(id) => <input id={id} name="github" value={form.links.github} onChange={handleLink} maxLength={200} placeholder="https://github.com/username" />}</Field>
      <Field label="LinkedIn">{(id) => <input id={id} name="linkedin" value={form.links.linkedin} onChange={handleLink} maxLength={200} placeholder="https://linkedin.com/in/username" />}</Field>
      <Field label="Portfolio">{(id) => <input id={id} name="portfolio" value={form.links.portfolio} onChange={handleLink} maxLength={200} placeholder="https://your-site.com" />}</Field>

      <div className="form-actions">
        <button type="button" className="btn btn-secondary" onClick={() => navigate('/profile')}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save Changes'}</button>
      </div>
    </form>
  )
}

export default function EditProfile() {
  useDocumentTitle('Edit profile')
  const { data, loading, error, reload } = useApi(() => api.get('/profile/me'))

  return (
    <>
      <PageHeader title="Edit Profile" description="Update your personal and professional information." />
      <QueryState loading={loading} error={error} onRetry={reload}>
        {data && <ProfileForm initial={profileFromApi(data.profile)} />}
      </QueryState>
    </>
  )
}
