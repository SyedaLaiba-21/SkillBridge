import { useState } from 'react'
import { Network, Mail, MapPin, Github, Linkedin, Instagram, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useToast } from '../context/ToastContext'
import api from '../services/api'
import { getErrorMessage } from '../utils/errors'

export default function Footer() {
  const { notify } = useToast()
  const [sending, setSending] = useState(false)

  async function handleSubscribe(e) {
    e.preventDefault()
    const form = e.target
    const email = new FormData(form).get('email')
    setSending(true)
    try {
      const { data } = await api.post('/newsletter', { email })
      notify(data.message)
      form.reset()
    } catch (err) {
      notify(getErrorMessage(err), 'info')
    } finally {
      setSending(false)
    }
  }

  return (
    <footer className="site-footer">
      <div className="footer-container">
        <div className="footer-main">
          <div className="footer-about">
            <Link to="/" className="footer-brand">
              <Network size={27} />
              <strong>SkillBridge</strong>
            </Link>
            <p>
              Connecting skills with opportunities. Learn, share your knowledge,
              connect with mentors and build your future with SkillBridge.
            </p>
            <div className="footer-socials">
              <a href="https://www.linkedin.com/" target="_blank" rel="noreferrer" aria-label="LinkedIn"><Linkedin size={19} /></a>
              <a href="https://www.instagram.com/" target="_blank" rel="noreferrer" aria-label="Instagram"><Instagram size={19} /></a>
              <a href="https://github.com/" target="_blank" rel="noreferrer" aria-label="GitHub"><Github size={19} /></a>
            </div>
          </div>

          <div className="footer-column">
            <h3>Quick Links</h3>
            <Link to="/">Home</Link>
            <Link to="/explore">Explore Skills</Link>
            <Link to="/mentors">Find Mentors</Link>
            <Link to="/opportunities">Opportunities</Link>
          </div>

          <div className="footer-column">
            <h3>Platform</h3>
            <Link to="/register">Create Account</Link>
            <Link to="/login">Login</Link>
            <Link to="/dashboard">Dashboard</Link>
            <Link to="/profile">My Profile</Link>
          </div>

          <div className="footer-column footer-contact">
            <h3>Contact Us</h3>
            <p><Mail size={17} /> hello@skillbridge.com</p>
            <p><MapPin size={17} /> Peshawar, Pakistan</p>
          </div>

          <div className="footer-newsletter">
            <h3>Stay Connected</h3>
            <p>Get updates about new skills, mentors and opportunities.</p>
            <form onSubmit={handleSubscribe}>
              <input type="email" name="email" placeholder="Enter your email" aria-label="Email address" required />
              <button type="submit" aria-label="Subscribe" disabled={sending}><ArrowRight size={19} /></button>
            </form>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} SkillBridge. All rights reserved.</p>
          <div>
            <Link to="/privacy">Privacy Policy</Link>
            <Link to="/terms">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
