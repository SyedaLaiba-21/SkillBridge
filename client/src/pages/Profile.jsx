import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { MapPin, Mail, GraduationCap, BriefcaseBusiness, Pencil, Github, Linkedin, Globe, Eye } from 'lucide-react'
import QueryState from '../components/QueryState'
import api from '../services/api'
import useApi from '../utils/useApi'
import { profileFromApi, safeUrl } from '../utils/profile'
import useDocumentTitle from '../utils/useDocumentTitle'

export default function Profile() {
  useDocumentTitle('My profile')
  const user = useSelector((state) => state.auth.user)
  const me = useApi(() => api.get('/profile/me'))
  const skillsQuery = useApi(() => api.get('/skills'))

  const profile = profileFromApi(me.data?.profile)
  const skills = skillsQuery.data?.skills || []
  const offered = skills.filter((s) => s.type === 'offered')
  const wanted = skills.filter((s) => s.type === 'wanted')

  const socials = [
    { key: 'github', label: 'GitHub', icon: Github },
    { key: 'linkedin', label: 'LinkedIn', icon: Linkedin },
    { key: 'portfolio', label: 'Portfolio', icon: Globe }
  ].filter((s) => profile.links[s.key])

  return (
    <QueryState loading={me.loading || skillsQuery.loading} error={me.error || skillsQuery.error}
      onRetry={() => { me.reload(); skillsQuery.reload() }}>
      <div className="profile-top card">
        <div className="profile-avatar">{(profile.name || '?').charAt(0).toUpperCase()}</div>

        <div className="profile-heading">
          <h1>{profile.name || 'Your name'}</h1>
          {profile.title && <p>{profile.title}</p>}
          {profile.location && <span><MapPin size={15} /> {profile.location}</span>}
        </div>

        <div className="profile-actions">
          <Link to={`/members/${user?.id}`} className="btn btn-secondary"><Eye size={16} /> Public Profile</Link>
          <Link to="/profile/edit" className="btn btn-primary"><Pencil size={16} /> Edit Profile</Link>
        </div>
      </div>

      <section className="card">
        <h2>About Me</h2>
        <p>{profile.bio || 'Tell others about yourself by editing your profile.'}</p>
        {profile.email && <div className="profile-contact"><span><Mail size={17} /> {profile.email}</span></div>}
      </section>

      <section className="card">
        <h2><GraduationCap size={21} /> Education</h2>
        {profile.education.length ? profile.education.map((item, i) => (
          <div className="profile-entry" key={i}>
            <h3>{item.degree}</h3>
            <p>{item.institution}</p>
            <small>{item.year}</small>
          </div>
        )) : <p className="empty-message">No education added yet.</p>}
      </section>

      <section className="card">
        <h2><BriefcaseBusiness size={21} /> Experience</h2>
        {profile.experience.length ? profile.experience.map((item, i) => (
          <div className="profile-entry" key={i}>
            <h3>{item.title}</h3>
            <p>{item.company}</p>
            <small>{item.description}</small>
          </div>
        )) : <p className="empty-message">No experience added yet.</p>}
      </section>

      <section className="card">
        <h2>Skills I Offer</h2>
        <div className="tags">
          {offered.length ? offered.map((s) => <span key={s.id}>{s.name}</span>) : <p className="empty-message">No offered skills added yet.</p>}
        </div>

        <h2 className="section-gap">Skills I Want to Learn</h2>
        <div className="tags">
          {wanted.length ? wanted.map((s) => <span key={s.id}>{s.name}</span>) : <p className="empty-message">No wanted skills added yet.</p>}
        </div>
      </section>

      {socials.length > 0 && (
        <section className="card">
          <h2>Connect With Me</h2>
          <div className="social-links">
            {socials.map(({ key, label, icon: Icon }) => (
              <a key={key} href={safeUrl(profile.links[key])} target="_blank" rel="noreferrer">
                <Icon size={18} /> {label}
              </a>
            ))}
          </div>
        </section>
      )}
    </QueryState>
  )
}
