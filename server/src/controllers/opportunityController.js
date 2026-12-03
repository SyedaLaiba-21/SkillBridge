import Opportunity from '../models/Opportunity.js'
import Application from '../models/Application.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { notify } from '../utils/notify.js'
import { badRequest, conflict, forbidden, notFound } from '../utils/httpError.js'
import {
  escapeRegex, optionalString, parsePagination, requireObjectId, requireOneOf,
  requireString, searchTerm, stringList
} from '../utils/validate.js'
import { OPPORTUNITY_TYPES } from '../config/constants.js'

const startOfToday = () => {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d
}

function parseDeadline(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) throw badRequest('Deadline must be a valid date.')
  // Keep the whole deadline day open.
  date.setHours(23, 59, 59, 999)
  return date
}

function parseOpportunity(body, partial = false, existing = null) {
  const out = {}
  const has = (k) => body[k] !== undefined
  if (!partial || has('title')) out.title = requireString(body.title, 'Title', { max: 120 })
  if (!partial || has('organization')) out.organization = requireString(body.organization, 'Organization', { max: 120 })
  if (!partial || has('type')) out.type = requireOneOf(body.type, OPPORTUNITY_TYPES, 'Type')
  if (!partial || has('location')) out.location = requireString(body.location, 'Location', { max: 100 })
  if (!partial || has('description')) out.description = requireString(body.description, 'Description', { min: 20, max: 1500 })
  if (has('duration')) out.duration = optionalString(body.duration, 'Duration', { max: 50 }) || 'Flexible'
  if (!partial || has('deadline')) {
    out.deadline = parseDeadline(body.deadline)
    const unchanged = existing && existing.deadline.toDateString() === out.deadline.toDateString()
    if (!unchanged && out.deadline < startOfToday()) throw badRequest('Deadline cannot be in the past.')
  }
  if (has('tags')) out.tags = stringList(body.tags, 'Tags', { maxItems: 8, maxLength: 24 })
  if (has('isActive')) {
    if (typeof body.isActive !== 'boolean') throw badRequest('isActive must be true or false.')
    out.isActive = body.isActive
  }
  return out
}

const isOwnerOrAdmin = (opportunity, user) =>
  user.role === 'admin' || (opportunity.postedBy && String(opportunity.postedBy) === String(user._id))

// ---------- Public ----------
export const listOpportunities = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, { defaultLimit: 48 })
  const filter = { isActive: true, deadline: { $gte: startOfToday() } }

  if (req.query.type !== undefined && req.query.type !== 'All') {
    filter.type = requireOneOf(req.query.type, OPPORTUNITY_TYPES, 'Type')
  }

  const search = searchTerm(req.query)
  if (search) {
    const rx = new RegExp(escapeRegex(search), 'i')
    filter.$or = [{ title: rx }, { organization: rx }, { description: rx }, { tags: rx }]
  }

  const [found, total] = await Promise.all([
    Opportunity.find(filter).sort({ deadline: 1 }).skip(skip).limit(limit),
    Opportunity.countDocuments(filter)
  ])

  let applied = new Set()
  if (req.user && found.length) {
    const mine = await Application.find({ applicant: req.user._id, opportunity: { $in: found.map((o) => o._id) } }).select('opportunity')
    applied = new Set(mine.map((a) => String(a.opportunity)))
  }

  const opportunities = found.map((o) => ({ ...o.toJSON(), hasApplied: applied.has(String(o._id)) }))
  res.status(200).json({ success: true, total, page, limit, opportunities })
})

export const getOpportunity = asyncHandler(async (req, res) => {
  const opportunity = await Opportunity.findById(requireObjectId(req.params.id, 'opportunity id'))
  if (!opportunity || (!opportunity.isActive && !(req.user && isOwnerOrAdmin(opportunity, req.user)))) {
    throw notFound('Opportunity not found.')
  }

  const hasApplied = req.user
    ? Boolean(await Application.exists({ opportunity: opportunity._id, applicant: req.user._id }))
    : false

  res.status(200).json({ success: true, opportunity: { ...opportunity.toJSON(), hasApplied } })
})

// ---------- Applicants ----------
export const applyToOpportunity = asyncHandler(async (req, res) => {
  const opportunity = await Opportunity.findById(requireObjectId(req.params.id, 'opportunity id'))
  if (!opportunity || !opportunity.isActive) throw notFound('Opportunity not found.')
  if (opportunity.deadline < new Date()) throw badRequest('The deadline for this opportunity has passed.')
  if (opportunity.postedBy && String(opportunity.postedBy) === String(req.user._id)) {
    throw badRequest('You cannot apply to your own opportunity.')
  }

  const coverNote = optionalString(req.body.coverNote, 'Cover note', { max: 1000 }) ?? ''

  if (await Application.exists({ opportunity: opportunity._id, applicant: req.user._id })) {
    throw conflict('You have already applied to this opportunity.')
  }

  const application = await Application.create({ opportunity: opportunity._id, applicant: req.user._id, coverNote })

  await notify(opportunity.postedBy, {
    title: 'New application received',
    description: `${req.user.name} applied to “${opportunity.title}”.`,
    type: 'opportunity',
    link: '/manage/opportunities'
  })

  res.status(201).json({ success: true, message: `Application submitted for ${opportunity.title}.`, application })
})

export const myApplications = asyncHandler(async (req, res) => {
  const applications = await Application.find({ applicant: req.user._id })
    .sort({ createdAt: -1 })
    .populate('opportunity', 'title organization type location deadline')
  res.status(200).json({ success: true, applications: applications.filter((a) => a.opportunity) })
})

export const withdrawApplication = asyncHandler(async (req, res) => {
  const application = await Application.findOne({
    _id: requireObjectId(req.params.id, 'application id'),
    applicant: req.user._id
  })
  if (!application) throw notFound('Application not found.')
  if (application.status !== 'submitted') throw conflict('Only submitted applications can be withdrawn.')

  await application.deleteOne()
  res.status(200).json({ success: true, message: 'Application withdrawn.' })
})

// ---------- Recruiters ----------
export const createOpportunity = asyncHandler(async (req, res) => {
  const data = parseOpportunity(req.body)
  const opportunity = await Opportunity.create({ ...data, postedBy: req.user._id })
  res.status(201).json({ success: true, message: 'Opportunity published.', opportunity })
})

export const updateOpportunity = asyncHandler(async (req, res) => {
  const opportunity = await Opportunity.findById(requireObjectId(req.params.id, 'opportunity id'))
  if (!opportunity) throw notFound('Opportunity not found.')
  if (!isOwnerOrAdmin(opportunity, req.user)) throw forbidden()

  const updates = parseOpportunity(req.body, true, opportunity)
  if (Object.keys(updates).length === 0) throw badRequest('Please provide at least one field to update.')

  Object.assign(opportunity, updates)
  await opportunity.save()
  res.status(200).json({ success: true, message: 'Opportunity updated.', opportunity })
})

export const deleteOpportunity = asyncHandler(async (req, res) => {
  const opportunity = await Opportunity.findById(requireObjectId(req.params.id, 'opportunity id'))
  if (!opportunity) throw notFound('Opportunity not found.')
  if (!isOwnerOrAdmin(opportunity, req.user)) throw forbidden()

  await Promise.all([Application.deleteMany({ opportunity: opportunity._id }), opportunity.deleteOne()])
  res.status(200).json({ success: true, message: 'Opportunity deleted.' })
})

export const myPostedOpportunities = asyncHandler(async (req, res) => {
  const opportunities = await Opportunity.find({ postedBy: req.user._id }).sort({ createdAt: -1 })
  const counts = await Application.aggregate([
    { $match: { opportunity: { $in: opportunities.map((o) => o._id) } } },
    { $group: { _id: '$opportunity', count: { $sum: 1 } } }
  ])
  const byId = Object.fromEntries(counts.map((c) => [String(c._id), c.count]))

  res.status(200).json({
    success: true,
    opportunities: opportunities.map((o) => ({ ...o.toJSON(), applicationCount: byId[String(o._id)] || 0 }))
  })
})

export const listApplicants = asyncHandler(async (req, res) => {
  const opportunity = await Opportunity.findById(requireObjectId(req.params.id, 'opportunity id'))
  if (!opportunity) throw notFound('Opportunity not found.')
  if (!isOwnerOrAdmin(opportunity, req.user)) throw forbidden()

  const applications = await Application.find({ opportunity: opportunity._id })
    .sort({ createdAt: -1 })
    .populate('applicant', 'name email title location')
  res.status(200).json({ success: true, applications })
})

export const respondToApplication = asyncHandler(async (req, res) => {
  const status = requireOneOf(req.body.status, ['reviewing', 'accepted', 'rejected'], 'Status')

  const application = await Application.findById(requireObjectId(req.params.id, 'application id')).populate('opportunity')
  if (!application || !application.opportunity) throw notFound('Application not found.')
  if (!isOwnerOrAdmin(application.opportunity, req.user)) throw forbidden()

  application.status = status
  await application.save()

  await notify(application.applicant, {
    title: 'Application update',
    description: `Your application for “${application.opportunity.title}” is now ${status}.`,
    type: 'opportunity',
    link: '/activity'
  })

  res.status(200).json({ success: true, message: `Application marked as ${status}.`, application })
})
