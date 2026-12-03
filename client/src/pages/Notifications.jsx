import { useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { Bell, CheckCheck, UserRound, BookOpen, BriefcaseBusiness, Trash2 } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import QueryState from '../components/QueryState'
import { useToast } from '../context/ToastContext'
import { setUnread } from '../store/uiSlice'
import api from '../services/api'
import { getErrorMessage } from '../utils/errors'
import { timeAgo } from '../utils/format'
import useApi from '../utils/useApi'
import useDocumentTitle from '../utils/useDocumentTitle'

const icons = { mentor: UserRound, skill: BookOpen, opportunity: BriefcaseBusiness }

export default function Notifications() {
  useDocumentTitle('Notifications')
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { notify } = useToast()
  const { data, loading, error, reload, setData } = useApi(() => api.get('/notifications'))

  const items = data?.notifications || []
  const unread = items.filter((n) => !n.read).length

  function apply(nextItems) {
    setData((d) => ({ ...d, notifications: nextItems }))
    dispatch(setUnread(nextItems.filter((n) => !n.read).length))
  }

  async function run(action, onDone) {
    try {
      await action()
      onDone()
    } catch (err) {
      notify(getErrorMessage(err), 'info')
    }
  }

  const markAsRead = (n) =>
    run(() => api.patch(`/notifications/${n.id}/read`), () => apply(items.map((x) => (x.id === n.id ? { ...x, read: true } : x))))
  const markAll = () =>
    run(() => api.patch('/notifications/read-all'), () => apply(items.map((x) => ({ ...x, read: true }))))
  const remove = (n) =>
    run(() => api.delete(`/notifications/${n.id}`), () => apply(items.filter((x) => x.id !== n.id)))

  function open(n) {
    if (!n.read) markAsRead(n)
    if (n.link) navigate(n.link)
  }

  return (
    <>
      <PageHeader
        title="Notifications"
        eyebrow="Stay updated"
        description={unread ? `You have ${unread} unread ${unread === 1 ? 'notification' : 'notifications'}.` : 'You are all caught up.'}
        action={unread > 0 && <button type="button" onClick={markAll} className="btn btn-secondary"><CheckCheck size={17} /> Mark all as read</button>}
      />

      <QueryState loading={loading} error={error} onRetry={reload}>
        <section className="notifications-list">
          {items.map((n) => {
            const Icon = icons[n.type] || Bell
            return (
              <article key={n.id} className={`notification-card ${n.read ? 'read' : 'unread'}`}>
                <div className="notification-icon"><Icon size={21} /></div>
                <div className="notification-details">
                  <h3>{n.title}</h3>
                  <p>{n.description}</p>
                  <span>{timeAgo(n.createdAt)}</span>
                </div>
                {n.link && <button type="button" className="btn btn-ghost" onClick={() => open(n)}>View</button>}
                {!n.read && <button type="button" className="btn btn-ghost" onClick={() => markAsRead(n)}>Mark as read</button>}
                <button type="button" className="icon-btn" onClick={() => remove(n)} aria-label="Delete notification"><Trash2 size={17} /></button>
              </article>
            )
          })}

          {items.length === 0 && (
            <div className="empty-state card">
              <Bell size={35} />
              <h3>No notifications yet</h3>
              <p>New updates will appear here.</p>
            </div>
          )}
        </section>
      </QueryState>
    </>
  )
}
