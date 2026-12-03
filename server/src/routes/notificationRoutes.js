import { Router } from 'express'
import {
  listNotifications, unreadCount, markRead, markAllRead, deleteNotification
} from '../controllers/notificationController.js'
import { protect } from '../middleware/authMiddleware.js'

const router = Router()

router.use(protect)

router.get('/', listNotifications)
router.get('/unread-count', unreadCount)
router.patch('/read-all', markAllRead)
router.patch('/:id/read', markRead)
router.delete('/:id', deleteNotification)

export default router
