import Skill from '../models/Skill.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { conflict, notFound } from '../utils/httpError.js'
import { requireObjectId, requireOneOf, requireString } from '../utils/validate.js'
import { PROFICIENCY_LEVELS, SKILL_CATEGORIES, SKILL_TYPES } from '../config/constants.js'

function parseSkill(body, partial = false) {
  const out = {}
  const has = (k) => body[k] !== undefined
  if (!partial || has('name')) out.name = requireString(body.name, 'Name', { max: 60 })
  if (!partial || has('category')) out.category = requireOneOf(body.category, SKILL_CATEGORIES, 'Category')
  if (!partial || has('proficiency')) out.proficiency = requireOneOf(body.proficiency, PROFICIENCY_LEVELS, 'Proficiency')
  if (!partial || has('type')) out.type = requireOneOf(body.type, SKILL_TYPES, 'Type')
  return out
}

const DUPLICATE = 'You have already added this skill with this type.'

export const createSkill = asyncHandler(async (req, res) => {
  const data = parseSkill(req.body)
  const nameKey = data.name.toLowerCase()

  if (await Skill.exists({ user: req.user._id, type: data.type, nameKey })) throw conflict(DUPLICATE)

  const skill = await Skill.create({ ...data, user: req.user._id })
  res.status(201).json({ success: true, message: 'Skill added successfully.', skill })
})

export const getMySkills = asyncHandler(async (req, res) => {
  const filter = { user: req.user._id }
  if (req.query.type !== undefined) filter.type = requireOneOf(req.query.type, SKILL_TYPES, 'Type')

  const skills = await Skill.find(filter).sort({ createdAt: -1 })
  res.status(200).json({ success: true, count: skills.length, skills })
})

export const getSkill = asyncHandler(async (req, res) => {
  const skill = await Skill.findOne({ _id: requireObjectId(req.params.id), user: req.user._id })
  if (!skill) throw notFound('Skill not found.')
  res.status(200).json({ success: true, skill })
})

export const updateSkill = asyncHandler(async (req, res) => {
  const updates = parseSkill(req.body, true)
  if (Object.keys(updates).length === 0) {
    return res.status(400).json({ message: 'Please provide at least one field to update.' })
  }

  const skill = await Skill.findOne({ _id: requireObjectId(req.params.id), user: req.user._id }).select('+nameKey')
  if (!skill) throw notFound('Skill not found.')

  const nameKey = (updates.name ?? skill.name).toLowerCase()
  const type = updates.type ?? skill.type

  if (await Skill.exists({ _id: { $ne: skill._id }, user: req.user._id, type, nameKey })) {
    throw conflict('Another skill with this name and type already exists.')
  }

  Object.assign(skill, updates)
  await skill.save()
  res.status(200).json({ success: true, message: 'Skill updated successfully.', skill })
})

export const deleteSkill = asyncHandler(async (req, res) => {
  const skill = await Skill.findOneAndDelete({ _id: requireObjectId(req.params.id), user: req.user._id })
  if (!skill) throw notFound('Skill not found.')
  res.status(200).json({ success: true, message: 'Skill deleted successfully.' })
})
