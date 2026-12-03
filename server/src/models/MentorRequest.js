import mongoose from 'mongoose'
import applyJSON from '../utils/toJSON.js'
import { REQUEST_STATUSES } from '../config/constants.js'

const mentorRequestSchema = new mongoose.Schema({
  mentor: { type: mongoose.Schema.Types.ObjectId, ref: 'Mentor', required: true, index: true },
  requester: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  message: { type: String, required: true, trim: true, minlength: 10, maxlength: 500 },
  status: { type: String, enum: REQUEST_STATUSES, default: 'pending' }
}, { timestamps: true })

applyJSON(mentorRequestSchema)

export default mongoose.model('MentorRequest', mentorRequestSchema)
