import { NavLink, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import {
  LayoutDashboard, User, BookOpen, Compass, Users, BriefcaseBusiness, Bell, Settings,
  LogOut, Network, X, ClipboardList, Inbox, UserCog, Briefcase
} from 'lucide-react'
import { logout } from '../store/authSlice'
import { capitalize } from '../utils/format'

const base = [
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { name: 'My Profile', path: '/profile', icon: User },
  { name: 'My Skills', path: '/skills', icon: BookOpen },
  { name: 'Explore Skills', path: '/explore', icon: Compass },
  { name: 'Mentors', path: '/mentors', icon: Users },
  { name: 'Opportunities', path: '/opportunities', icon: BriefcaseBusiness },
  { name: 'My Activity', path: '/activity', icon: ClipboardList }
]
const mentorLinks = [
  { name: 'Mentor Requests', path: '/mentor/requests', icon: Inbox },
  { name: 'Mentor Profile', path: '/mentor/profile', icon: UserCog }
]
const recruiterLinks = [{ name: 'Manage Opportunities', path: '/manage/opportunities', icon: Briefcase }]
const tail = [
  { name: 'Notifications', path: '/notifications', icon: Bell, badge: true },
  { name: 'Settings', path: '/settings', icon: Settings }
]

export default function Sidebar({ open, onClose }) {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const user = useSelector((state) => state.auth.user)
  const unread = useSelector((state) => state.ui.unreadNotifications)

  const links = [
    ...base,
    ...(user?.role === 'mentor' ? mentorLinks : []),
    ...(user?.role === 'recruiter' || user?.role === 'admin' ? recruiterLinks : []),
    ...tail
  ]

  function handleLogout() {
    dispatch(logout())
    navigate('/login', { replace: true })
  }

  return (
    <aside className={`app-sidebar ${open ? 'open' : ''}`}>
      <div className="sidebar-logo">
        <Network size={25} />
        <span>SkillBridge</span>
        <button type="button" className="sidebar-close" onClick={onClose} aria-label="Close menu">
          <X size={20} />
        </button>
      </div>

      <p className="sidebar-heading">Main menu</p>

      <nav className="sidebar-navigation" aria-label="Dashboard navigation">
        {links.map(({ name, path, icon: Icon, badge }) => (
          <NavLink
            key={path}
            to={path}
            onClick={onClose}
            className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}
          >
            <Icon size={19} />
            <span>{name}</span>
            {badge && unread > 0 && <em className="sidebar-badge">{unread > 99 ? '99+' : unread}</em>}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <div className="sidebar-user">
          <div className="sidebar-user-avatar">
            {user?.name ? user.name.charAt(0).toUpperCase() : <User size={20} />}
          </div>
          <div>
            <strong>{user?.name || 'My Account'}</strong>
            <small>{user?.title || (user?.role ? capitalize(user.role) : 'SkillBridge Member')}</small>
          </div>
        </div>

        <button type="button" className="sidebar-logout" onClick={handleLogout}>
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </aside>
  )
}
