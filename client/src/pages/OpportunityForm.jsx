import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import Field from '../components/Field'
import QueryState from '../components/QueryState'
import { useToast } from '../context/ToastContext'
import api from '../services/api'
import { getErrorMessage } from '../utils/errors'
import { toDateInput } from '../utils/format'
import useApi from '../utils/useApi'
import useDocumentTitle from '../utils/useDocumentTitle'

const TYPES = ['Internship', 'Project', 'Collaboration']

function Form({ initial, id }) {
  const navigate = useNavigate()
  const { notify } = useToast()
  const [form, setForm] = useState(initial)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const change = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))
  const today = toDateInput(new Date())

  async function submit(e) {
    e.preventDefault()
    setSaving(true)
    setError('')
    const lines = (text) => text.split('\n').map((l) => l.trim()).filter(Boolean)
    const payload = {
      ...form,
      tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
      responsibilities: lines(form.responsibilities),
      requirements: lines(form.requirements),
      benefits: lines(form.benefits)
    }
    try {
      if (id) await api.put(`/opportunities/${id}`, payload)
      else await api.post('/opportunities', payload)
      notify(id ? 'Opportunity updated.' : 'Opportunity published.')
      navigate('/manage/opportunities')
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="card form-card" onSubmit={submit}>
      {error && <div className="form-error" role="alert">{error}</div>}
      <Field label="Title">{(i) => <input id={i} name="title" value={form.title} onChange={change} maxLength={120} required />}</Field>
      <Field label="Organization">{(i) => <input id={i} name="organization" value={form.organization} onChange={change} maxLength={120} required />}</Field>
      <Field label="Type">{(i) => (
        <select id={i} name="type" value={form.type} onChange={change}>{TYPES.map((t) => <option key={t}>{t}</option>)}</select>
      )}</Field>
      <Field label="Location">{(i) => <input id={i} name="location" value={form.location} onChange={change} maxLength={100} placeholder="Remote, Islamabad…" required />}</Field>
      <Field label="Duration">{(i) => <input id={i} name="duration" value={form.duration} onChange={change} maxLength={50} placeholder="3 months" />}</Field>
      <Field label="Application deadline">{(i) => <input id={i} type="date" name="deadline" value={form.deadline} onChange={change} min={id ? undefined : today} required />}</Field>
      <Field label="Description (at least 20 characters)">{(i) => <textarea id={i} name="description" rows={6} value={form.description} onChange={change} minLength={20} maxLength={1500} required />}</Field>
      <Field label="Compensation">{(i) => <input id={i} name="compensation" value={form.compensation} onChange={change} maxLength={100} placeholder="e.g. Monthly stipend, Unpaid (certificate)" />}</Field>
      <Field label="Responsibilities (one per line)">{(i) => <textarea id={i} name="responsibilities" rows={4} value={form.responsibilities} onChange={change} />}</Field>
      <Field label="Requirements (one per line)">{(i) => <textarea id={i} name="requirements" rows={4} value={form.requirements} onChange={change} />}</Field>
      <Field label="Benefits (one per line)">{(i) => <textarea id={i} name="benefits" rows={3} value={form.benefits} onChange={change} />}</Field>
      <Field label="Skills / tags (comma separated)">{(i) => <input id={i} name="tags" value={form.tags} onChange={change} placeholder="React, Figma, Teamwork" />}</Field>
      {id && (
        <label className="toggle-row">
          <span><strong>Visible to applicants</strong><small>Turn off to hide this opportunity without deleting it.</small></span>
          <input type="checkbox" name="isActive" checked={form.isActive} onChange={change} />
        </label>
      )}
      <div className="form-actions">
        <button type="button" className="btn btn-secondary" onClick={() => navigate('/manage/opportunities')}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : id ? 'Save changes' : 'Publish'}</button>
      </div>
    </form>
  )
}

const blank = {
  title: '', organization: '', type: 'Internship', location: '', duration: '', deadline: '', description: '',
  compensation: '', responsibilities: '', requirements: '', benefits: '', tags: '', isActive: true
}

export default function OpportunityForm() {
  const { id } = useParams()
  useDocumentTitle(id ? 'Edit opportunity' : 'New opportunity')
  const { data, loading, error, reload } = useApi(() => (id ? api.get(`/opportunities/${id}`) : Promise.resolve({ data: null })), [id])

  const initial = data?.opportunity
    ? {
        ...blank,
        ...data.opportunity,
        deadline: toDateInput(data.opportunity.deadline),
        tags: data.opportunity.tags.join(', '),
        responsibilities: (data.opportunity.responsibilities || []).join('\n'),
        requirements: (data.opportunity.requirements || []).join('\n'),
        benefits: (data.opportunity.benefits || []).join('\n')
      }
    : blank

  return (
    <>
      <PageHeader title={id ? 'Edit Opportunity' : 'New Opportunity'} description="Describe the role so the right people can apply." />
      <QueryState loading={loading} error={error} onRetry={reload}>
        <Form initial={initial} id={id} />
      </QueryState>
    </>
  )
}
