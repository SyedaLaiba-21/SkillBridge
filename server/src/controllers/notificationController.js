import Notification from '../models/Notification.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { notFound } from '../utils/httpError.js'
import { parsePagination, requireObjectId } from '../utils/validate.js'

export const listNotifications = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, { defaultLimit: 30 })
  const filter = { user: req.user._id }
  if (req.query.unread === 'true') filter.read = false

  const [notifications, total, unread] = await Promise.all([
    Notification.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Notification.countDocuments(filter),
    Notification.countDocuments({ user: req.user._id, read: false })
  ])

  res.status(200).json({ success: true, total, unread, page, limit, notifications })
})

export const unreadCount = asyncHandler(async (req, res) => {
  const unread = await Notification.countDocuments({ user: req.user._id, read: false })
  res.status(200).json({ success: true, unread })
})

export const markRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: requireObjectId(req.params.id, 'notification id'), user: req.user._id },
    { read: true },
    { new: true }
  )
  if (!notification) throw notFound('Notification not found.')
  res.status(200).json({ success: true, notification })
})

export const markAllRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ user: req.user._id, read: false }, { read: true })
  res.status(200).json({ success: true, message: 'All notifications marked as read.' })
})

export const deleteNotification = asyncHandler(async (req, res) => {
  const result = await Notification.deleteOne({
    _id: requireObjectId(req.params.id, 'notification id'),
    user: req.user._id
  })
  if (!result.deletedCount) throw notFound('Notification not found.')
  res.status(200).json({ success: true, message: 'Notification deleted.' })
})
