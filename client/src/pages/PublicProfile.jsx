import { Link, useParams } from 'react-router-dom'
import { MapPin, BookOpen, GraduationCap, UserRound, BriefcaseBusiness, Github, Linkedin, Globe } from 'lucide-react'
import QueryState from '../components/QueryState'
import api from '../services/api'
import useApi from '../utils/useApi'
import { capitalize, formatDate } from '../utils/format'
import { safeUrl } from '../utils/profile'
import useDocumentTitle from '../utils/useDocumentTitle'

export default function PublicProfile() {
  const { id } = useParams()
  const { data, loading, error, reload } = useApi(() => api.get(`/profile/public/${id}`), [id])
  const profile = data?.profile
  useDocumentTitle(profile?.name || 'Member profile')

  const skills = profile ? [...profile.skills.offered, ...profile.skills.wanted] : []
  const socials = profile
    ? [
        { key: 'github', label: 'GitHub', icon: Github },
        { key: 'linkedin', label: 'LinkedIn', icon: Linkedin },
        { key: 'portfolio', label: 'Portfolio', icon: Globe }
      ].filter((s) => profile.links?.[s.key])
    : []

  return (
    <main className="public-profile-page">
      <QueryState loading={loading} error={error && 'This profile is private or does not exist.'} onRetry={reload}>
        {profile && (
          <>
            <section className="public-profile-cover" aria-hidden="true" />

            <section className="public-profile-card">
              <div className="public-profile-avatar">{profile.name.charAt(0).toUpperCase()}</div>
              <div className="public-profile-info">
                <span className="eyebrow">SkillBridge {capitalize(profile.role)}</span>
                <h1>{profile.name}</h1>
                {profile.title && <p className="public-title">{profile.title}</p>}
                <div className="public-profile-meta">
                  {profile.location && <span><MapPin size={16} /> {profile.location}</span>}
                  <span>Member since {formatDate(profile.memberSince)}</span>
                </div>
              </div>
            </section>

            <div className="public-profile-grid">
              <section className="card">
                <div className="card-heading"><UserRound size={20} /><h2>About</h2></div>
                <p>{profile.bio || 'This member is part of the SkillBridge learning community.'}</p>
                {socials.length > 0 && (
                  <div className="social-links section-gap">
                    {socials.map(({ key, label, icon: Icon }) => (
                      <a key={key} href={safeUrl(profile.links[key])} target="_blank" rel="noreferrer"><Icon size={18} /> {label}</a>
                    ))}
                  </div>
                )}
              </section>

              <section className="card">
                <div className="card-heading"><GraduationCap size={20} /><h2>Education</h2></div>
                {profile.education.length ? profile.education.map((e, i) => (
                  <div className="profile-entry" key={i}>
                    <h3>{e.degree}</h3>
                    <p>{e.institution}{e.year ? ` · ${e.year}` : ''}</p>
                  </div>
                )) : <p className="empty-message">Education not added yet.</p>}
              </section>

              {profile.experience.length > 0 && (
                <section className="card public-skills-section">
                  <div className="card-heading"><BriefcaseBusiness size={20} /><h2>Experience</h2></div>
                  {profile.experience.map((x, i) => (
                    <div className="profile-entry" key={i}>
                      <h3>{x.title}</h3>
                      <p>{x.company}</p>
                      <small>{x.description}</small>
                    </div>
                  ))}
                </section>
              )}

              <section className="card public-skills-section">
                <div className="card-heading"><BookOpen size={20} /><h2>Skills</h2></div>
                {skills.length ? (
                  <div className="tags">{skills.map((s) => <span key={s.id}>{s.name}</span>)}</div>
                ) : <p className="empty-message">No skills have been added to this profile yet.</p>}
              </section>
            </div>

            <p className="back-link"><Link to="/mentors">← Back to mentors</Link></p>
          </>
        )}
      </QueryState>
    </main>
  )
}
