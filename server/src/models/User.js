import mongoose from 'mongoose'
import applyJSON from '../utils/toJSON.js'
import { ROLES } from '../config/constants.js'

const educationSchema = new mongoose.Schema({
  institution: { type: String, trim: true, maxlength: 120, default: '' },
  degree: { type: String, trim: true, maxlength: 120, default: '' },
  year: { type: String, trim: true, maxlength: 20, default: '' }
}, { _id: false })

const experienceSchema = new mongoose.Schema({
  company: { type: String, trim: true, maxlength: 120, default: '' },
  title: { type: String, trim: true, maxlength: 120, default: '' },
  description: { type: String, trim: true, maxlength: 500, default: '' }
}, { _id: false })

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ROLES, default: 'student' },

  title: { type: String, trim: true, maxlength: 100, default: '' },
  bio: { type: String, trim: true, maxlength: 500, default: '' },
  university: { type: String, trim: true, maxlength: 120, default: '' },
  location: { type: String, trim: true, maxlength: 100, default: '' },
  avatar: { type: String, default: '' },

  education: { type: [educationSchema], default: [] },
  experience: { type: [experienceSchema], default: [] },
  links: {
    github: { type: String, trim: true, maxlength: 200, default: '' },
    linkedin: { type: String, trim: true, maxlength: 200, default: '' },
    portfolio: { type: String, trim: true, maxlength: 200, default: '' }
  },

  settings: {
    emailNotifications: { type: Boolean, default: true },
    profileVisibility: { type: Boolean, default: true }
  },

  passwordChangedAt: { type: Date, select: false },
  isVerified: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true }
}, { timestamps: true })

applyJSON(userSchema)

export default mongoose.model('User', userSchema)
