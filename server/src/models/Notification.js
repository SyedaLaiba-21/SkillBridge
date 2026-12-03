import mongoose from 'mongoose'
import applyJSON from '../utils/toJSON.js'
import { NOTIFICATION_TYPES } from '../config/constants.js'

const notificationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, required: true, trim: true, maxlength: 300 },
  type: { type: String, enum: NOTIFICATION_TYPES, default: 'profile' },
  link: { type: String, default: '' },
  read: { type: Boolean, default: false }
}, { timestamps: true })

notificationSchema.index({ user: 1, createdAt: -1 })

applyJSON(notificationSchema)

export default mongoose.model('Notification', notificationSchema)
