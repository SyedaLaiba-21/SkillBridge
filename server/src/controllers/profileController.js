import bcrypt from 'bcryptjs'
import User from '../models/User.js'
import Skill from '../models/Skill.js'
import Mentor from '../models/Mentor.js'
import MentorRequest from '../models/MentorRequest.js'
import Application from '../models/Application.js'
import Opportunity from '../models/Opportunity.js'
import Notification from '../models/Notification.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { badRequest, conflict, notFound } from '../utils/httpError.js'
import { isString, optionalString, requireEmail, requireObjectId, requireString } from '../utils/validate.js'

function cleanEducation(list) {
  if (!Array.isArray(list)) throw badRequest('Education must be a list.')
  if (list.length > 10) throw badRequest('You can add up to 10 education entries.')
  return list.map((item) => ({
    institution: optionalString(item?.institution, 'Institution', { max: 120 }) ?? '',
    degree: optionalString(item?.degree, 'Degree', { max: 120 }) ?? '',
    year: optionalString(item?.year, 'Year', { max: 20 }) ?? ''
  }))
}

function cleanExperience(list) {
  if (!Array.isArray(list)) throw badRequest('Experience must be a list.')
  if (list.length > 10) throw badRequest('You can add up to 10 experience entries.')
  return list.map((item) => ({
    company: optionalString(item?.company, 'Company', { max: 120 }) ?? '',
    title: optionalString(item?.title, 'Role', { max: 120 }) ?? '',
    description: optionalString(item?.description, 'Description', { max: 500 }) ?? ''
  }))
}

function cleanLinks(links) {
  if (links === null || typeof links !== 'object' || Array.isArray(links)) throw badRequest('Links must be an object.')
  const out = {}
  for (const key of ['github', 'linkedin', 'portfolio']) {
    if (links[key] !== undefined) out[`links.${key}`] = optionalString(links[key], key, { max: 200 }) ?? ''
  }
  return out
}

export const getMyProfile = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, profile: req.user })
})

export const updateMyProfile = asyncHandler(async (req, res) => {
  const body = req.body
  const updates = {}

  if (body.name !== undefined) updates.name = requireString(body.name, 'Name', { max: 80 })
  if (body.email !== undefined) {
    const email = requireEmail(body.email)
    if (email !== req.user.email && (await User.exists({ email, _id: { $ne: req.user._id } }))) {
      throw conflict('An account with this email already exists.')
    }
    updates.email = email
  }
  for (const [field, max] of [['title', 100], ['bio', 500], ['university', 120], ['location', 100]]) {
    if (body[field] !== undefined) updates[field] = optionalString(body[field], field, { max }) ?? ''
  }
  if (body.education !== undefined) updates.education = cleanEducation(body.education)
  if (body.experience !== undefined) updates.experience = cleanExperience(body.experience)
  if (body.links !== undefined) Object.assign(updates, cleanLinks(body.links))

  if (Object.keys(updates).length === 0) throw badRequest('Please provide at least one profile field to update.')

  const user = await User.findByIdAndUpdate(req.user._id, { $set: updates }, { new: true, runValidators: true })

  // Keep the public mentor card in sync for mentor accounts.
  if (user.role === 'mentor') {
    await Mentor.updateOne(
      { user: user._id },
      { $set: { name: user.name, ...(updates.location !== undefined && { location: user.location }) } }
    )
  }

  res.status(200).json({ success: true, message: 'Profile updated successfully.', profile: user })
})

export const updateSettings = asyncHandler(async (req, res) => {
  const updates = {}
  for (const key of ['emailNotifications', 'profileVisibility']) {
    if (req.body[key] !== undefined) {
      if (typeof req.body[key] !== 'boolean') throw badRequest(`${key} must be true or false.`)
      updates[`settings.${key}`] = req.body[key]
    }
  }
  if (Object.keys(updates).length === 0) throw badRequest('No settings provided.')

  const user = await User.findByIdAndUpdate(req.user._id, { $set: updates }, { new: true })
  res.status(200).json({ success: true, message: 'Preferences saved.', profile: user })
})

// Public, read-only view of a member. Respects the "public profile" setting. Email is never exposed.
export const getPublicProfile = asyncHandler(async (req, res) => {
  const id = requireObjectId(req.params.id, 'member id')
  const user = await User.findOne({ _id: id, isActive: true })

  const isOwner = req.user && String(req.user._id) === id
  if (!user || (!user.settings.profileVisibility && !isOwner)) {
    throw notFound('This profile is private or does not exist.')
  }

  const skills = await Skill.find({ user: id }).sort({ createdAt: -1 })

  res.status(200).json({
    success: true,
    profile: {
      id: user.id,
      name: user.name,
      role: user.role,
      title: user.title,
      bio: user.bio,
      location: user.location,
      university: user.university,
      education: user.education,
      experience: user.experience,
      links: user.links,
      memberSince: user.createdAt,
      skills: { offered: skills.filter((s) => s.type === 'offered'), wanted: skills.filter((s) => s.type === 'wanted') }
    }
  })
})

export const deleteMyAccount = asyncHandler(async (req, res) => {
  if (!isString(req.body.password)) throw badRequest('Password is required to delete your account.')

  const user = await User.findById(req.user._id).select('+password')
  if (!(await bcrypt.compare(req.body.password, user.password))) throw badRequest('Password is incorrect.')

  const id = user._id
  const posted = await Opportunity.find({ postedBy: id }).select('_id')
  const mentorProfile = await Mentor.findOne({ user: id }).select('_id')

  await Promise.all([
    Skill.deleteMany({ user: id }),
    Notification.deleteMany({ user: id }),
    MentorRequest.deleteMany({ $or: [{ requester: id }, ...(mentorProfile ? [{ mentor: mentorProfile._id }] : [])] }),
    Application.deleteMany({ $or: [{ applicant: id }, { opportunity: { $in: posted.map((o) => o._id) } }] }),
    Opportunity.deleteMany({ postedBy: id }),
    Mentor.deleteOne({ user: id })
  ])
  await user.deleteOne()

  res.status(200).json({ success: true, message: 'Your account has been deleted.' })
})
