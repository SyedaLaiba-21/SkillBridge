import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { UserPlus, Network } from 'lucide-react'
import api from '../services/api'
import { getErrorMessage } from '../utils/errors'
import { loginSuccess } from '../store/authSlice'
import Field from '../components/Field'
import useDocumentTitle from '../utils/useDocumentTitle'

export default function Register() {
  useDocumentTitle('Create account')
  const navigate = useNavigate()
  const dispatch = useDispatch()

  const [form, setForm] = useState({ name: '', title: '', email: '', password: '', role: 'student' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const { data } = await api.post('/auth/register', form)
      dispatch(loginSuccess({ token: data.token, user: data.user }))
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <Link to="/" className="brand"><Network size={25} /> SkillBridge</Link>
        <UserPlus size={35} className="auth-icon" aria-hidden="true" />

        <h1>Create your account</h1>
        <p className="auth-sub">Join SkillBridge and start building connections.</p>

        {error && <div className="form-error" role="alert">{error}</div>}

        <Field label="Full name">
          {(id) => (
            <input id={id} name="name" value={form.name} onChange={handleChange}
              placeholder="Enter your name" autoComplete="name" required />
          )}
        </Field>

        <Field label="Professional title (optional)">
          {(id) => (
            <input id={id} name="title" value={form.title} onChange={handleChange}
              placeholder="e.g. Frontend Developer, Design Student" maxLength={100} autoComplete="organization-title" />
          )}
        </Field>

        <Field label="Email address">
          {(id) => (
            <input id={id} type="email" name="email" value={form.email} onChange={handleChange}
              placeholder="you@example.com" autoComplete="email" required />
          )}
        </Field>

        <Field label="Password">
          {(id) => (
            <input id={id} type="password" name="password" value={form.password} onChange={handleChange}
              placeholder="At least 8 characters" minLength={8} maxLength={72} autoComplete="new-password" required />
          )}
        </Field>

        <Field label="Select your role">
          {(id) => (
            <select id={id} name="role" value={form.role} onChange={handleChange}>
              <option value="student">Student</option>
              <option value="mentor">Mentor</option>
              <option value="recruiter">Recruiter</option>
            </select>
          )}
        </Field>

        <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
          {loading ? 'Creating account...' : 'Create Account'}
        </button>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </form>
    </main>
  )
}
