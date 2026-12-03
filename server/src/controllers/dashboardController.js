import Skill from '../models/Skill.js'
import Notification from '../models/Notification.js'
import MentorRequest from '../models/MentorRequest.js'
import Mentor from '../models/Mentor.js'
import Application from '../models/Application.js'
import Opportunity from '../models/Opportunity.js'
import { asyncHandler } from '../utils/asyncHandler.js'

function profileCompletion(user, offeredCount) {
  const checks = [
    user.name, user.title, user.bio, user.location,
    user.education?.length, user.experience?.length,
    user.links?.github || user.links?.linkedin || user.links?.portfolio,
    offeredCount
  ]
  return Math.round((checks.filter(Boolean).length / checks.length) * 100)
}

export const getSummary = asyncHandler(async (req, res) => {
  const user = req.user
  const id = user._id

  const [offered, wanted, unread, recent, requestsSent, applicationsSent] = await Promise.all([
    Skill.countDocuments({ user: id, type: 'offered' }),
    Skill.countDocuments({ user: id, type: 'wanted' }),
    Notification.countDocuments({ user: id, read: false }),
    Notification.find({ user: id }).sort({ createdAt: -1 }).limit(3),
    MentorRequest.countDocuments({ requester: id }),
    Application.countDocuments({ applicant: id })
  ])

  const summary = {
    skillsOffered: offered,
    skillsWanted: wanted,
    unreadNotifications: unread,
    mentorRequestsSent: requestsSent,
    applicationsSent,
    profileCompletion: profileCompletion(user, offered),
    recentNotifications: recent
  }

  if (user.role === 'mentor') {
    const mentor = await Mentor.findOne({ user: id }).select('_id')
    summary.pendingMentorRequests = mentor
      ? await MentorRequest.countDocuments({ mentor: mentor._id, status: 'pending' })
      : 0
  }

  if (user.role === 'recruiter' || user.role === 'admin') {
    const posted = await Opportunity.find({ postedBy: id }).select('_id')
    summary.postedOpportunities = posted.length
    summary.newApplicants = await Application.countDocuments({
      opportunity: { $in: posted.map((o) => o._id) },
      status: 'submitted'
    })
  }

  res.status(200).json({ success: true, summary })
})
