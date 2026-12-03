import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Field from './Field'
import { SKILL_CATEGORIES, PROFICIENCY_LEVELS } from '../utils/profile'

// Shared by AddSkill and EditSkill.
export default function SkillForm({ initial, submitLabel, onSubmit, saving }) {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    name: initial.name,
    category: initial.category,
    proficiency: initial.proficiency,
    type: initial.type
  })

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  function handleSubmit(e) {
    e.preventDefault()
    onSubmit({ ...form, name: form.name.trim() })
  }

  return (
    <form className="card form-card" onSubmit={handleSubmit}>
      <Field label="Skill name">
        {(id) => (
          <input id={id} name="name" value={form.name} onChange={handleChange}
            placeholder="e.g. React, UI Design, Python" maxLength={60} required />
        )}
      </Field>

      <Field label="Category">
        {(id) => (
          <select id={id} name="category" value={form.category} onChange={handleChange}>
            {SKILL_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        )}
      </Field>

      <Field label="Proficiency level">
        {(id) => (
          <select id={id} name="proficiency" value={form.proficiency} onChange={handleChange}>
            {PROFICIENCY_LEVELS.map((p) => <option key={p}>{p}</option>)}
          </select>
        )}
      </Field>

      <Field label="Skill type">
        {(id) => (
          <select id={id} name="type" value={form.type} onChange={handleChange}>
            <option value="offered">I can teach this skill</option>
            <option value="wanted">I want to learn this skill</option>
          </select>
        )}
      </Field>

      <div className="form-actions">
        <button type="button" className="btn btn-secondary" onClick={() => navigate('/skills')}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : submitLabel}</button>
      </div>
    </form>
  )
}
