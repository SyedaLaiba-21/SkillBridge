import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { LogIn, Network } from 'lucide-react'
import api from '../services/api'
import { getErrorMessage } from '../utils/errors'
import { loginSuccess } from '../store/authSlice'
import Field from '../components/Field'
import useDocumentTitle from '../utils/useDocumentTitle'

export default function Login() {
  useDocumentTitle('Login')
  const navigate = useNavigate()
  const location = useLocation()
  const dispatch = useDispatch()

  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const redirectTo = location.state?.from?.pathname || '/dashboard'

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const { data } = await api.post('/auth/login', form)
      dispatch(loginSuccess({ token: data.token, user: data.user }))
      navigate(redirectTo, { replace: true })
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit} noValidate={false}>
        <Link to="/" className="brand"><Network size={25} /> SkillBridge</Link>
        <LogIn size={35} className="auth-icon" aria-hidden="true" />

        <h1>Welcome back</h1>
        <p className="auth-sub">Login to continue your SkillBridge journey.</p>

        {error && <div className="form-error" role="alert">{error}</div>}

        <Field label="Email address">
          {(id) => (
            <input id={id} type="email" name="email" value={form.email} onChange={handleChange}
              placeholder="you@example.com" autoComplete="email" required />
          )}
        </Field>

        <Field label="Password">
          {(id) => (
            <input id={id} type="password" name="password" value={form.password} onChange={handleChange}
              placeholder="Enter your password" autoComplete="current-password" required />
          )}
        </Field>

        <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
          {loading ? 'Logging in...' : 'Login'}
        </button>

        <p className="auth-switch">
          Don&rsquo;t have an account? <Link to="/register">Register</Link>
        </p>
      </form>
    </main>
  )
}
