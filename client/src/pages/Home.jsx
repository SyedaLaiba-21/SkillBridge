import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, BookOpen, Users, BriefcaseBusiness, Network } from 'lucide-react'
import { useSelector } from 'react-redux'
import api from '../services/api'
import useDocumentTitle from '../utils/useDocumentTitle'

export default function Home() {
  useDocumentTitle('')
  const token = useSelector((state) => state.auth.token)
  const [status, setStatus] = useState('')

  // Developer-only helper, stripped from production builds.
  async function checkBackend() {
    setStatus('Checking connection...')
    try {
      const { data } = await api.get('/health')
      setStatus(data.message || 'Backend is running.')
    } catch {
      setStatus('Could not connect. Make sure the backend server is running.')
    }
  }

  return (
    <main className="home-main">
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">Learn · Connect · Grow</span>
          <h1>
            Build skills.
            <br />
            <span>Build connections.</span>
          </h1>
          <p>
            SkillBridge brings learners, mentors and opportunity providers together
            to make skill development more connected and accessible.
          </p>

          <div className="hero-actions">
            <Link to={token ? '/dashboard' : '/register'} className="btn btn-primary btn-lg">
              {token ? 'Go to Dashboard' : 'Get Started'} <ArrowRight size={18} />
            </Link>
            <Link to="/explore" className="btn btn-secondary btn-lg">Explore Skills</Link>
          </div>

          {import.meta.env.DEV && (
            <div className="dev-tools">
              <button type="button" className="btn btn-ghost" onClick={checkBackend}>
                Check backend connection
              </button>
              {status && <p className="status" role="status">{status}</p>}
            </div>
          )}
        </div>

        <div className="hero-card" aria-hidden="true">
          <div className="card-top">
            <span>Your next step</span>
            <span className="live-dot">● Foundation</span>
          </div>
          <div className="orbit">
            <div className="orbit-center"><Network size={42} /></div>
            <span className="orbit-icon one"><BookOpen /></span>
            <span className="orbit-icon two"><Users /></span>
            <span className="orbit-icon three"><BriefcaseBusiness /></span>
          </div>
          <h2>One bridge. More possibilities.</h2>
          <p>Learning, mentorship and opportunities in one place.</p>
        </div>
      </section>

      <section className="features" id="features">
        <span className="eyebrow">The foundation</span>
        <h2>What SkillBridge brings together</h2>
        <div className="feature-grid">
          <article>
            <BookOpen />
            <h3>Skill Development</h3>
            <p>Discover learning paths and build practical skills.</p>
          </article>
          <article>
            <Users />
            <h3>Mentorship</h3>
            <p>Connect with people who can guide your progress.</p>
          </article>
          <article>
            <BriefcaseBusiness />
            <h3>Opportunities</h3>
            <p>Explore projects, micro-internships and collaboration.</p>
          </article>
        </div>
      </section>

      <section className="about" id="about">
        <h2>About SkillBridge</h2>
        <p>
          Our goal is to reduce the gap between learning a skill and finding a
          meaningful way to apply it.
        </p>
      </section>
    </main>
  )
}
