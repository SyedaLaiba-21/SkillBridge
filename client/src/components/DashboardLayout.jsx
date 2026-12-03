import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { Menu, Network } from 'lucide-react'
import Sidebar from './Sidebar'
import api from '../services/api'
import { setUnread } from '../store/uiSlice'

export default function DashboardLayout() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const dispatch = useDispatch()

  useEffect(() => {
    setOpen(false)
    api.get('/notifications/unread-count')
      .then(({ data }) => dispatch(setUnread(data.unread)))
      .catch(() => { /* badge is non-critical */ })
  }, [pathname, dispatch])

  return (
    <div className="dashboard-layout">
      <Sidebar open={open} onClose={() => setOpen(false)} />
      {open && <div className="sidebar-backdrop" onClick={() => setOpen(false)} aria-hidden="true" />}

      <div className="dashboard-main">
        <div className="dashboard-topbar">
          <button type="button" onClick={() => setOpen(true)} aria-label="Open menu">
            <Menu size={22} />
          </button>
          <span className="brand"><Network size={20} /> SkillBridge</span>
        </div>

        <main className="dashboard-page">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
