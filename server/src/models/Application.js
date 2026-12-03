import mongoose from 'mongoose'
import applyJSON from '../utils/toJSON.js'
import { APPLICATION_STATUSES } from '../config/constants.js'

const applicationSchema = new mongoose.Schema({
  opportunity: { type: mongoose.Schema.Types.ObjectId, ref: 'Opportunity', required: true },
  applicant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  coverNote: { type: String, trim: true, maxlength: 1000, default: '' },
  status: { type: String, enum: APPLICATION_STATUSES, default: 'submitted' }
}, { timestamps: true })

// One application per person per opportunity.
applicationSchema.index({ opportunity: 1, applicant: 1 }, { unique: true })

applyJSON(applicationSchema)

export default mongoose.model('Application', applicationSchema)
