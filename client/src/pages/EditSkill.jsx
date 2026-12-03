import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import SkillForm from '../components/SkillForm'
import QueryState from '../components/QueryState'
import { useToast } from '../context/ToastContext'
import api from '../services/api'
import { getErrorMessage } from '../utils/errors'
import useApi from '../utils/useApi'
import useDocumentTitle from '../utils/useDocumentTitle'

export default function EditSkill() {
  useDocumentTitle('Edit skill')
  const { id } = useParams()
  const navigate = useNavigate()
  const { notify } = useToast()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const { data, loading, error: loadError, reload } = useApi(() => api.get(`/skills/${id}`), [id])

  async function handleSubmit(skill) {
    setSaving(true)
    setError('')
    try {
      await api.put(`/skills/${id}`, skill)
      notify('Skill updated successfully!')
      navigate('/skills')
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <PageHeader title="Edit Skill" description="Update your skill information." />
      <QueryState loading={loading} error={loadError && 'This skill could not be found.'} onRetry={reload}>
        {data?.skill ? (
          <>
            {error && <div className="form-error" role="alert">{error}</div>}
            <SkillForm initial={data.skill} submitLabel="Save Changes" onSubmit={handleSubmit} saving={saving} />
          </>
        ) : (
          <div className="empty-state card">
            <h3>Skill not found</h3>
            <Link to="/skills" className="btn btn-primary">Back to My Skills</Link>
          </div>
        )}
      </QueryState>
    </>
  )
}
