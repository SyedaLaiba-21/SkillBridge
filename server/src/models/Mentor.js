import mongoose from 'mongoose'
import applyJSON from '../utils/toJSON.js'

const mentorSchema = new mongoose.Schema({
  // Set when a registered user with the "mentor" role owns this profile.
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', unique: true, sparse: true },
  name: { type: String, required: true, trim: true, maxlength: 80 },
  title: { type: String, trim: true, maxlength: 100, default: '' },
  bio: { type: String, trim: true, maxlength: 600, default: '' },
  expertise: { type: [String], default: [] },
  experienceYears: { type: Number, min: 0, max: 60, default: 0 },
  location: { type: String, trim: true, maxlength: 100, default: '' },
  rating: { type: Number, min: 0, max: 5, default: 0 },
  reviewCount: { type: Number, min: 0, default: 0 },
  isActive: { type: Boolean, default: true }
}, { timestamps: true })

mentorSchema.virtual('initials').get(function initials() {
  return (this.name || '')
    .split(/\s+/)
    .filter(Boolean)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
})

mentorSchema.index({ name: 1 })
applyJSON(mentorSchema)

export default mongoose.model('Mentor', mentorSchema)
