import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import {
  User, BookOpen, GraduationCap, Compass, Users, BriefcaseBusiness, ArrowRight,
  Bell, Inbox, Briefcase, ClipboardList
} from 'lucide-react'
import PageHeader from '../components/PageHeader'
import QueryState from '../components/QueryState'
import api from '../services/api'
import useApi from '../utils/useApi'
import { timeAgo } from '../utils/format'
import useDocumentTitle from '../utils/useDocumentTitle'

const shortcuts = [
  { to: '/profile', icon: User, title: 'My Profile', text: 'Manage your professional information.', cta: 'View Profile' },
  { to: '/skills', icon: BookOpen, title: 'My Skills', text: 'Manage the skills you offer and want to learn.', cta: 'Manage Skills' },
  { to: '/explore', icon: Compass, title: 'Explore Skills', text: 'Discover new skills to learn.', cta: 'Explore' },
  { to: '/mentors', icon: Users, title: 'Find Mentors', text: 'Get guidance from experienced people.', cta: 'Browse Mentors' },
  { to: '/opportunities', icon: BriefcaseBusiness, title: 'Opportunities', text: 'Internships, projects and collaborations.', cta: 'View Opportunities' },
  { to: '/activity', icon: ClipboardList, title: 'My Activity', text: 'Track your mentor requests and applications.', cta: 'View Activity' }
]

export default function Dashboard() {
  useDocumentTitle('Dashboard')
  const user = useSelector((state) => state.auth.user)
  const { data, loading, error, reload } = useApi(() => api.get('/dashboard/summary'))
  const s = data?.summary

  const firstName = (user?.name || 'Learner').split(' ')[0]

  const stats = s && [
    { icon: BookOpen, value: s.skillsOffered, label: 'Skills offered' },
    { icon: GraduationCap, value: s.skillsWanted, label: 'Skills to learn' },
    { icon: Bell, value: s.unreadNotifications, label: 'Unread notifications' },
    ...(user?.role === 'mentor' ? [{ icon: Inbox, value: s.pendingMentorRequests ?? 0, label: 'Pending mentor requests' }] : []),
    ...(user?.role === 'recruiter' || user?.role === 'admin'
      ? [{ icon: Briefcase, value: s.postedOpportunities ?? 0, label: 'Posted opportunities' },
         { icon: Inbox, value: s.newApplicants ?? 0, label: 'New applicants' }]
      : [{ icon: BriefcaseBusiness, value: s.applicationsSent, label: 'Applications sent' }])
  ]

  return (
    <>
      <PageHeader title={`Welcome, ${firstName}!`} description={user?.title ? `${user.title} · your SkillBridge journey starts here.` : 'Your SkillBridge journey starts here.'} eyebrow="Your workspace" />

      <QueryState loading={loading} error={error} onRetry={reload}>
        {s && (
          <>
            <section className="card completion">
              <div className="completion-head">
                <h2>Profile completion</h2>
                <strong>{s.profileCompletion}%</strong>
              </div>
              <div className="progress" role="progressbar" aria-valuenow={s.profileCompletion} aria-valuemin={0} aria-valuemax={100}>
                <span style={{ width: `${s.profileCompletion}%` }} />
              </div>
              {s.profileCompletion < 100 && (
                <p>Add your title, bio, education, links and at least one skill to reach 100%. <Link to="/profile/edit">Complete profile</Link></p>
              )}
            </section>

            <section className="stats-grid" aria-label="Summary">
              {stats.map(({ icon: Icon, value, label }) => (
                <div className="stat-card" key={label}>
                  <Icon size={22} />
                  <strong>{value}</strong>
                  <span>{label}</span>
                </div>
              ))}
            </section>

            {s.recentNotifications.length > 0 && (
              <section className="card">
                <div className="form-section-head">
                  <h2>Recent notifications</h2>
                  <Link to="/notifications" className="listing-link">View all <ArrowRight size={16} /></Link>
                </div>
                <ul className="recent-list">
                  {s.recentNotifications.map((n) => (
                    <li key={n.id} className={n.read ? '' : 'unread'}>
                      <strong>{n.title}</strong>
                      <span>{n.description}</span>
                      <small>{timeAgo(n.createdAt)}</small>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </>
        )}
      </QueryState>

      <section className="dashboard-cards">
        {shortcuts.map(({ to, icon: Icon, title, text, cta }) => (
          <Link key={to} to={to} className="dashboard-card">
            <Icon size={28} />
            <h2>{title}</h2>
            <p>{text}</p>
            <span>{cta} <ArrowRight size={17} /></span>
          </Link>
        ))}
      </section>
    </>
  )
}
