import Notification from '../models/Notification.js'

// Create an in-app notification. Never lets a notification failure break the main request.
export async function notify(userId, { title, description, type = 'profile', link = '' }) {
  if (!userId) return null
  try {
    return await Notification.create({ user: userId, title, description, type, link })
  } catch (error) {
    console.error('Notification failed:', error.message)
    return null
  }
}
