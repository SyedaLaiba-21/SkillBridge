import bcrypt from 'bcryptjs'
import User from '../models/User.js'
import Mentor from '../models/Mentor.js'
import { createToken } from '../utils/token.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { notify } from '../utils/notify.js'
import { SELF_REGISTER_ROLES } from '../config/constants.js'
import { badRequest, unauthorized } from '../utils/httpError.js'
import { requireString, requireEmail, requireOneOf, isString } from '../utils/validate.js'

const MIN_PASSWORD = 8
const MAX_PASSWORD = 72 // bcrypt only uses the first 72 bytes

function requirePassword(value, label = 'Password') {
  if (!isString(value)) throw badRequest(`${label} is required.`)
  if (value.length < MIN_PASSWORD) throw badRequest(`${label} must contain at least ${MIN_PASSWORD} characters.`)
  if (value.length > MAX_PASSWORD) throw badRequest(`${label} must be at most ${MAX_PASSWORD} characters.`)
  return value
}

const authPayload = (user) => ({ token: createToken(user._id), user })

export const register = asyncHandler(async (req, res) => {
  const name = requireString(req.body.name, 'Name', { max: 80 })
  const email = requireEmail(req.body.email)
  const password = requirePassword(req.body.password)
  const role = req.body.role === undefined ? 'student' : requireOneOf(req.body.role, SELF_REGISTER_ROLES, 'Role')

  if (await User.exists({ email })) {
    return res.status(409).json({ message: 'An account with this email already exists.' })
  }

  const user = await User.create({ name, email, password: await bcrypt.hash(password, 12), role })

  // Mentors get a public mentor profile they can complete later.
  if (role === 'mentor') {
    await Mentor.create({ user: user._id, name: user.name })
  }

  await notify(user._id, {
    title: 'Welcome to SkillBridge',
    description: 'Complete your profile and add your skills to get started.',
    type: 'profile',
    link: '/profile/edit'
  })

  res.status(201).json({ message: 'Registration successful.', ...authPayload(user) })
})

export const login = asyncHandler(async (req, res) => {
  if (!isString(req.body.email) || !isString(req.body.password)) {
    throw badRequest('Email and password are required.')
  }

  const user = await User.findOne({ email: req.body.email.toLowerCase().trim() }).select('+password')

  if (!user || !user.isActive || !(await bcrypt.compare(req.body.password, user.password))) {
    throw unauthorized('Invalid email or password.')
  }

  res.status(200).json({ message: 'Login successful.', ...authPayload(user) })
})

export const me = asyncHandler(async (req, res) => {
  res.status(200).json({ user: req.user })
})

export const changePassword = asyncHandler(async (req, res) => {
  if (!isString(req.body.currentPassword)) throw badRequest('Current password is required.')
  const newPassword = requirePassword(req.body.newPassword, 'New password')

  const user = await User.findById(req.user._id).select('+password')

  if (!(await bcrypt.compare(req.body.currentPassword, user.password))) {
    throw badRequest('Current password is incorrect.')
  }
  if (req.body.currentPassword === newPassword) {
    throw badRequest('New password must be different from the current password.')
  }

  user.password = await bcrypt.hash(newPassword, 12)
  user.passwordChangedAt = new Date()
  await user.save()

  // Old tokens stop working; hand back a fresh one so this session continues.
  res.status(200).json({ message: 'Password updated successfully.', ...authPayload(user) })
})
