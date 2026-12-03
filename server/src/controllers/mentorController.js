import Mentor from '../models/Mentor.js'
import MentorRequest from '../models/MentorRequest.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { notify } from '../utils/notify.js'
import { badRequest, conflict, forbidden, notFound } from '../utils/httpError.js'
import {
  escapeRegex, optionalString, parsePagination, requireObjectId, requireOneOf,
  requireString, searchTerm, stringList
} from '../utils/validate.js'

// ---------- Public ----------
export const listMentors = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, { defaultLimit: 48 })
  const filter = { isActive: true }

  const search = searchTerm(req.query)
  if (search) {
    const rx = new RegExp(escapeRegex(search), 'i')
    filter.$or = [{ name: rx }, { title: rx }, { location: rx }, { expertise: rx }]
  }

  const [mentors, total] = await Promise.all([
    Mentor.find(filter).sort({ rating: -1, name: 1 }).skip(skip).limit(limit),
    Mentor.countDocuments(filter)
  ])

  res.status(200).json({ success: true, total, page, limit, mentors })
})

export const getMentor = asyncHandler(async (req, res) => {
  const mentor = await Mentor.findOne({ _id: requireObjectId(req.params.id, 'mentor id'), isActive: true })
  if (!mentor) throw notFound('Mentor not found.')
  res.status(200).json({ success: true, mentor })
})

// ---------- Mentee actions ----------
export const requestMentor = asyncHandler(async (req, res) => {
  const mentorId = requireObjectId(req.params.id, 'mentor id')
  const message = requireString(req.body.message, 'Message', { min: 10, max: 500 })

  const mentor = await Mentor.findOne({ _id: mentorId, isActive: true })
  if (!mentor) throw notFound('Mentor not found.')

  if (mentor.user && String(mentor.user) === String(req.user._id)) {
    throw badRequest('You cannot send a request to yourself.')
  }

  if (await MentorRequest.exists({ mentor: mentor._id, requester: req.user._id, status: 'pending' })) {
    throw conflict('You already have a pending request with this mentor.')
  }

  const request = await MentorRequest.create({ mentor: mentor._id, requester: req.user._id, message })

  await notify(mentor.user, {
    title: 'New mentorship request',
    description: `${req.user.name} has asked you to be their mentor.`,
    type: 'mentor',
    link: '/mentor/requests'
  })

  res.status(201).json({ success: true, message: `Request sent to ${mentor.name}.`, request })
})

export const myRequests = asyncHandler(async (req, res) => {
  const requests = await MentorRequest.find({ requester: req.user._id })
    .sort({ createdAt: -1 })
    .populate('mentor', 'name title location rating')
  res.status(200).json({ success: true, requests })
})

export const cancelRequest = asyncHandler(async (req, res) => {
  const request = await MentorRequest.findOne({
    _id: requireObjectId(req.params.id, 'request id'),
    requester: req.user._id
  })
  if (!request) throw notFound('Request not found.')
  if (request.status !== 'pending') throw conflict('Only pending requests can be cancelled.')

  await request.deleteOne()
  res.status(200).json({ success: true, message: 'Request cancelled.' })
})

// ---------- Mentor-account actions ----------
async function ensureMentorProfile(user) {
  let mentor = await Mentor.findOne({ user: user._id })
  if (!mentor) {
    mentor = await Mentor.create({ user: user._id, name: user.name, location: user.location, title: user.title })
  }
  return mentor
}

export const getMyMentorProfile = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, mentor: await ensureMentorProfile(req.user) })
})

export const updateMyMentorProfile = asyncHandler(async (req, res) => {
  const mentor = await ensureMentorProfile(req.user)
  const body = req.body

  const title = optionalString(body.title, 'Title', { max: 100 })
  const bio = optionalString(body.bio, 'Bio', { max: 600 })
  const location = optionalString(body.location, 'Location', { max: 100 })
  const expertise = stringList(body.expertise, 'Expertise', { maxItems: 12, maxLength: 40 })

  if (title !== undefined) mentor.title = title
  if (bio !== undefined) mentor.bio = bio
  if (location !== undefined) mentor.location = location
  if (expertise !== undefined) mentor.expertise = expertise

  if (body.experienceYears !== undefined) {
    const years = Number(body.experienceYears)
    if (!Number.isFinite(years) || years < 0 || years > 60) throw badRequest('Experience must be between 0 and 60 years.')
    mentor.experienceYears = Math.round(years)
  }
  if (body.isActive !== undefined) {
    if (typeof body.isActive !== 'boolean') throw badRequest('isActive must be true or false.')
    mentor.isActive = body.isActive
  }

  await mentor.save()
  res.status(200).json({ success: true, message: 'Mentor profile updated.', mentor })
})

export const incomingRequests = asyncHandler(async (req, res) => {
  const mentor = await Mentor.findOne({ user: req.user._id })
  if (!mentor) return res.status(200).json({ success: true, requests: [] })

  const requests = await MentorRequest.find({ mentor: mentor._id })
    .sort({ createdAt: -1 })
    .populate('requester', 'name title location')
  res.status(200).json({ success: true, requests })
})

export const respondToRequest = asyncHandler(async (req, res) => {
  const status = requireOneOf(req.body.status, ['accepted', 'declined'], 'Status')

  const request = await MentorRequest.findById(requireObjectId(req.params.id, 'request id')).populate('mentor')
  if (!request) throw notFound('Request not found.')
  if (!request.mentor?.user || String(request.mentor.user) !== String(req.user._id)) throw forbidden()
  if (request.status !== 'pending') throw conflict('This request has already been answered.')

  request.status = status
  await request.save()

  await notify(request.requester, {
    title: status === 'accepted' ? 'Mentor request accepted' : 'Mentor request declined',
    description: `${request.mentor.name} has ${status} your mentorship request.`,
    type: 'mentor',
    link: '/activity'
  })

  res.status(200).json({ success: true, message: `Request ${status}.`, request })
})
