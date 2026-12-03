import { Link } from 'react-router-dom'
import { Plus, Pencil, Trash2, BookOpen } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import QueryState from '../components/QueryState'
import { useToast } from '../context/ToastContext'
import api from '../services/api'
import { getErrorMessage } from '../utils/errors'
import useApi from '../utils/useApi'
import useDocumentTitle from '../utils/useDocumentTitle'

function SkillList({ items, onDelete }) {
  if (!items.length) return <p className="empty-message">No skills added yet.</p>

  return (
    <div className="skill-list">
      {items.map((skill) => (
        <article className="skill-item" key={skill.id}>
          <div className="skill-item-icon"><BookOpen size={20} /></div>
          <div className="skill-item-info">
            <h3>{skill.name}</h3>
            <p>{skill.category} · {skill.proficiency}</p>
          </div>
          <div className="skill-item-actions">
            <Link to={`/skills/edit/${skill.id}`} aria-label={`Edit ${skill.name}`}><Pencil size={17} /></Link>
            <button type="button" onClick={() => onDelete(skill)} aria-label={`Delete ${skill.name}`}><Trash2 size={17} /></button>
          </div>
        </article>
      ))}
    </div>
  )
}

export default function Skills() {
  useDocumentTitle('My skills')
  const { notify } = useToast()
  const { data, loading, error, reload, setData } = useApi(() => api.get('/skills'))

  const skills = data?.skills || []

  async function deleteSkill(skill) {
    if (!window.confirm(`Delete “${skill.name}”?`)) return
    try {
      await api.delete(`/skills/${skill.id}`)
      setData((d) => ({ ...d, skills: d.skills.filter((s) => s.id !== skill.id) }))
      notify('Skill deleted.', 'info')
    } catch (err) {
      notify(getErrorMessage(err), 'info')
    }
  }

  return (
    <>
      <PageHeader
        title="My Skills"
        description="Manage the skills you can teach and want to learn."
        action={<Link to="/skills/add" className="btn btn-primary"><Plus size={18} /> Add Skill</Link>}
      />

      <QueryState loading={loading} error={error} onRetry={reload}>
        <section className="card">
          <h2>Skills I Offer</h2>
          <p className="card-sub">Skills you can share with other learners.</p>
          <SkillList items={skills.filter((s) => s.type === 'offered')} onDelete={deleteSkill} />
        </section>

        <section className="card">
          <h2>Skills I Want to Learn</h2>
          <p className="card-sub">Skills you want to develop.</p>
          <SkillList items={skills.filter((s) => s.type === 'wanted')} onDelete={deleteSkill} />
        </section>
      </QueryState>
    </>
  )
}
