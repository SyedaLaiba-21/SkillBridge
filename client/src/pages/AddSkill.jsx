import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import SkillForm from '../components/SkillForm'
import { useToast } from '../context/ToastContext'
import api from '../services/api'
import { getErrorMessage } from '../utils/errors'
import useDocumentTitle from '../utils/useDocumentTitle'

export default function AddSkill() {
  useDocumentTitle('Add skill')
  const navigate = useNavigate()
  const { notify } = useToast()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(skill) {
    setSaving(true)
    setError('')
    try {
      await api.post('/skills', skill)
      notify('Skill added successfully!')
      navigate('/skills')
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <PageHeader title="Add a Skill" description="Share your knowledge or choose something new to learn." />
      {error && <div className="form-error" role="alert">{error}</div>}
      <SkillForm
        submitLabel="Add Skill"
        onSubmit={handleSubmit}
        saving={saving}
        initial={{ name: '', category: 'Web Development', proficiency: 'Beginner', type: 'offered' }}
      />
    </>
  )
}
