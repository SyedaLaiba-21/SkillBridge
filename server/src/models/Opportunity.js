import mongoose from 'mongoose'
import applyJSON from '../utils/toJSON.js'
import { OPPORTUNITY_TYPES } from '../config/constants.js'

const opportunitySchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 120 },
  organization: { type: String, required: true, trim: true, maxlength: 120 },
  type: { type: String, enum: OPPORTUNITY_TYPES, required: true, index: true },
  location: { type: String, required: true, trim: true, maxlength: 100 },
  duration: { type: String, trim: true, maxlength: 50, default: 'Flexible' },
  description: { type: String, required: true, trim: true, maxlength: 1500 },
  deadline: { type: Date, required: true, index: true },
  tags: { type: [String], default: [] },
  postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
  isActive: { type: Boolean, default: true }
}, { timestamps: true })

applyJSON(opportunitySchema)

export default mongoose.model('Opportunity', opportunitySchema)
