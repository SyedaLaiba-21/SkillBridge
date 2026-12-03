import mongoose from 'mongoose'
import { badRequest } from './httpError.js'

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Reject objects/arrays so query operators can never reach MongoDB ({ "$ne": "" } attacks).
export const isString = (v) => typeof v === 'string'

export function requireString(value, label, { min = 1, max = 200 } = {}) {
  if (!isString(value) || !value.trim()) throw badRequest(`${label} is required.`)
  const text = value.trim()
  if (text.length < min) throw badRequest(`${label} must be at least ${min} characters.`)
  if (text.length > max) throw badRequest(`${label} must be at most ${max} characters.`)
  return text
}

export function optionalString(value, label, { max = 200 } = {}) {
  if (value === undefined || value === null) return undefined
  if (!isString(value)) throw badRequest(`${label} must be text.`)
  const text = value.trim()
  if (text.length > max) throw badRequest(`${label} must be at most ${max} characters.`)
  return text
}

export function requireOneOf(value, list, label) {
  if (!isString(value) || !list.includes(value)) {
    throw badRequest(`${label} must be one of: ${list.join(', ')}.`)
  }
  return value
}

export function requireEmail(value) {
  const email = requireString(value, 'Email', { max: 254 }).toLowerCase()
  if (!EMAIL_RE.test(email)) throw badRequest('Please enter a valid email.')
  return email
}

export function requireObjectId(id, label = 'id') {
  if (!isString(id) || !/^[a-f\d]{24}$/i.test(id) || !mongoose.isValidObjectId(id)) {
    throw badRequest(`Invalid ${label}.`)
  }
  return id
}

export function stringList(value, label, { maxItems = 15, maxLength = 40 } = {}) {
  if (value === undefined) return undefined
  const list = Array.isArray(value)
    ? value
    : isString(value)
      ? value.split(',')
      : null
  if (!list) throw badRequest(`${label} must be a list.`)
  const cleaned = [...new Set(list.map((v) => (isString(v) ? v.trim() : '')).filter(Boolean))]
  if (cleaned.length > maxItems) throw badRequest(`${label} can have at most ${maxItems} items.`)
  if (cleaned.some((v) => v.length > maxLength)) throw badRequest(`Each item in ${label} must be at most ${maxLength} characters.`)
  return cleaned
}

export function parsePagination(query, { defaultLimit = 24, maxLimit = 100 } = {}) {
  const page = Math.max(1, parseInt(query.page, 10) || 1)
  const limit = Math.min(maxLimit, Math.max(1, parseInt(query.limit, 10) || defaultLimit))
  return { page, limit, skip: (page - 1) * limit }
}

export const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// Safe optional search term from query string.
export function searchTerm(query) {
  return isString(query.search) ? query.search.trim().slice(0, 80) : ''
}
