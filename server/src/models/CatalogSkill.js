import mongoose from 'mongoose'
import applyJSON from '../utils/toJSON.js'
import { CATALOG_CATEGORIES, CATALOG_LEVELS } from '../config/constants.js'

// Skills shown on the public "Explore Skills" page.
const catalogSkillSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, trim: true, maxlength: 80 },
  category: { type: String, enum: CATALOG_CATEGORIES, required: true, index: true },
  level: { type: String, enum: CATALOG_LEVELS, required: true },
  description: { type: String, required: true, trim: true, maxlength: 300 },
  mentor: { type: mongoose.Schema.Types.ObjectId, ref: 'Mentor' },
  mentorName: { type: String, trim: true, default: '' },
  isActive: { type: Boolean, default: true }
}, { timestamps: true })

applyJSON(catalogSkillSchema)

export default mongoose.model('CatalogSkill', catalogSkillSchema)
