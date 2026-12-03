import mongoose from 'mongoose'
import applyJSON from '../utils/toJSON.js'
import { PROFICIENCY_LEVELS, SKILL_TYPES, SKILL_CATEGORIES } from '../config/constants.js'

const skillSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 60 },
  // case-insensitive duplicate guard ("React" vs "react")
  nameKey: { type: String, select: false },
  category: { type: String, enum: SKILL_CATEGORIES, required: true },
  proficiency: { type: String, enum: PROFICIENCY_LEVELS, required: true },
  type: { type: String, enum: SKILL_TYPES, required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true }
}, { timestamps: true })

skillSchema.pre('validate', function setKey(next) {
  if (this.name) this.nameKey = this.name.trim().toLowerCase()
  next()
})

skillSchema.index({ user: 1, type: 1, nameKey: 1 }, { unique: true })

applyJSON(skillSchema)

export default mongoose.model('Skill', skillSchema)
