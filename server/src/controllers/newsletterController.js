import Subscriber from '../models/Subscriber.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { requireEmail } from '../utils/validate.js'

export const subscribe = asyncHandler(async (req, res) => {
  const email = requireEmail(req.body.email)
  // Idempotent: subscribing twice is not an error.
  await Subscriber.updateOne({ email }, { $setOnInsert: { email } }, { upsert: true })
  res.status(201).json({ success: true, message: 'Thank you for subscribing to SkillBridge!' })
})
