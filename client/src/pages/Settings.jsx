import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { User, Lock, Bell, Save, Trash2 } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import Field from '../components/Field'
import { useToast } from '../context/ToastContext'
import { loginSuccess, logout, updateUser } from '../store/authSlice'
import api from '../services/api'
import { getErrorMessage } from '../utils/errors'
import useDocumentTitle from '../utils/useDocumentTitle'

export default function Settings() {
  useDocumentTitle('Settings')
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { notify } = useToast()
  const user = useSelector((state) => state.auth.user)

  const [name, setName] = useState(user?.name || '')
  const [title, setTitle] = useState(user?.title || '')
  const [email, setEmail] = useState(user?.email || '')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [deletePassword, setDeletePassword] = useState('')
  const [emailNotifications, setEmailNotifications] = useState(user?.settings?.emailNotifications ?? true)
  const [profileVisibility, setProfileVisibility] = useState(user?.settings?.profileVisibility ?? true)
  const [busy, setBusy] = useState('')

  async function run(key, action, successMessage) {
    setBusy(key)
    try {
      await action()
      if (successMessage) notify(successMessage)
    } catch (err) {
      notify(getErrorMessage(err), 'info')
    } finally {
      setBusy('')
    }
  }

  const saveProfile = (e) => {
    e.preventDefault()
    return run('profile', async () => {
      const { data } = await api.put('/profile/me', { name, title, email })
      dispatch(updateUser({ name: data.profile.name, title: data.profile.title, email: data.profile.email }))
    }, 'Profile settings saved successfully!')
  }

  const changePassword = (e) => {
    e.preventDefault()
    return run('password', async () => {
      const { data } = await api.put('/auth/change-password', { currentPassword, newPassword })
      // The server invalidates old tokens, so keep this session alive with the new one.
      dispatch(loginSuccess({ token: data.token, user: data.user }))
      setCurrentPassword('')
      setNewPassword('')
    }, 'Password updated successfully.')
  }

  const savePreferences = () =>
    run('prefs', async () => {
      const { data } = await api.put('/profile/me/settings', { emailNotifications, profileVisibility })
      dispatch(updateUser({ settings: data.profile.settings }))
    }, 'Your preferences have been saved!')

  const deleteAccount = (e) => {
    e.preventDefault()
    if (!window.confirm('This permanently deletes your account and all your data. Continue?')) return
    return run('delete', async () => {
      await api.delete('/profile/me', { data: { password: deletePassword } })
      dispatch(logout())
      navigate('/', { replace: true })
    })
  }

  return (
    <>
      <PageHeader title="Settings" eyebrow="Account" description="Manage your account and preferences." />

      <section className="card">
        <div className="card-heading"><User size={21} /><div><h2>Personal information</h2><p>Update your account information.</p></div></div>
        <form onSubmit={saveProfile} className="form-stack">
          <Field label="Full name">{(id) => <input id={id} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={80} required />}</Field>
          <Field label="Professional title">{(id) => <input id={id} value={title} onChange={(e) => setTitle(e.target.value)} maxLength={100} placeholder="e.g. Frontend Developer" />}</Field>
          <Field label="Email address">{(id) => <input id={id} type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />}</Field>
          <div><button type="submit" className="btn btn-primary" disabled={busy === 'profile'}><Save size={17} /> Save changes</button></div>
        </form>
      </section>

      <section className="card">
        <div className="card-heading"><Lock size={21} /><div><h2>Change password</h2><p>Use at least 8 characters.</p></div></div>
        <form onSubmit={changePassword} className="form-stack">
          <Field label="Current password">{(id) => <input id={id} type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} autoComplete="current-password" required />}</Field>
          <Field label="New password">{(id) => <input id={id} type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} minLength={8} maxLength={72} autoComplete="new-password" required />}</Field>
          <div><button type="submit" className="btn btn-primary" disabled={busy === 'password'}>Update password</button></div>
        </form>
      </section>

      <section className="card">
        <div className="card-heading"><Bell size={21} /><div><h2>Preferences</h2><p>Control your SkillBridge experience.</p></div></div>

        <label className="toggle-row">
          <span><strong>Email notifications</strong><small>Receive updates about your account.</small></span>
          <input type="checkbox" checked={emailNotifications} onChange={(e) => setEmailNotifications(e.target.checked)} />
        </label>

        <label className="toggle-row">
          <span><strong>Public profile</strong><small>Allow other users to view your profile.</small></span>
          <input type="checkbox" checked={profileVisibility} onChange={(e) => setProfileVisibility(e.target.checked)} />
        </label>

        <button type="button" className="btn btn-primary" onClick={savePreferences} disabled={busy === 'prefs'}><Save size={17} /> Save preferences</button>
      </section>

      <section className="card danger-zone">
        <div className="card-heading"><Trash2 size={21} /><div><h2>Delete account</h2><p>This permanently removes your profile, skills and activity.</p></div></div>
        <form onSubmit={deleteAccount} className="form-stack">
          <Field label="Confirm with your password">{(id) => <input id={id} type="password" value={deletePassword} onChange={(e) => setDeletePassword(e.target.value)} autoComplete="current-password" required />}</Field>
          <div><button type="submit" className="btn btn-danger" disabled={busy === 'delete'}>Delete my account</button></div>
        </form>
      </section>
    </>
  )
}
