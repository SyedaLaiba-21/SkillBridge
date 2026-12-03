import CatalogSkill from '../models/CatalogSkill.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { CATALOG_CATEGORIES } from '../config/constants.js'
import { escapeRegex, parsePagination, requireOneOf, searchTerm } from '../utils/validate.js'

export const listCatalogSkills = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, { defaultLimit: 48 })
  const filter = { isActive: true }

  if (req.query.category !== undefined && req.query.category !== 'All') {
    filter.category = requireOneOf(req.query.category, CATALOG_CATEGORIES, 'Category')
  }

  const search = searchTerm(req.query)
  if (search) {
    const rx = new RegExp(escapeRegex(search), 'i')
    filter.$or = [{ name: rx }, { description: rx }, { mentorName: rx }]
  }

  const [skills, total] = await Promise.all([
    CatalogSkill.find(filter).sort({ name: 1 }).skip(skip).limit(limit),
    CatalogSkill.countDocuments(filter)
  ])

  res.status(200).json({ success: true, total, page, limit, skills })
})

export const listCategories = asyncHandler(async (_req, res) => {
  const counts = await CatalogSkill.aggregate([
    { $match: { isActive: true } },
    { $group: { _id: '$category', count: { $sum: 1 } } }
  ])
  const byName = Object.fromEntries(counts.map((c) => [c._id, c.count]))
  res.status(200).json({
    success: true,
    categories: CATALOG_CATEGORIES.map((name) => ({ name, count: byName[name] || 0 }))
  })
})
