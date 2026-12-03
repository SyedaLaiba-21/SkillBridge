import User from '../models/User.js'
import { verifyToken } from '../utils/token.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { unauthorized, forbidden } from '../utils/httpError.js'

async function userFromHeader(header = '') {
  if (!header.startsWith('Bearer ')) return { error: 'Not authorized. Token missing.' }

  let decoded
  try {
    decoded = verifyToken(header.split(' ')[1])
  } catch {
    return { error: 'Not authorized. Invalid or expired token.' }
  }

  const user = await User.findById(decoded.id).select('+passwordChangedAt')
  if (!user || !user.isActive) return { error: 'Not authorized. User not found.' }

  // Tokens issued before a password change are no longer valid.
  if (user.passwordChangedAt && Math.floor(user.passwordChangedAt.getTime() / 1000) > decoded.iat) {
    return { error: 'Password was changed. Please log in again.' }
  }

  return { user }
}

export const protect = asyncHandler(async (req, _res, next) => {
  const { user, error } = await userFromHeader(req.headers.authorization)
  if (error) throw unauthorized(error)
  req.user = user
  next()
})

// Attaches req.user when a valid token is sent, but never blocks the request.
export const optionalAuth = asyncHandler(async (req, _res, next) => {
  if (req.headers.authorization) {
    const { user } = await userFromHeader(req.headers.authorization)
    if (user) req.user = user
  }
  next()
})

export const restrictTo = (...roles) => (req, _res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return next(forbidden(`Only ${roles.join(' / ')} accounts can do this.`))
  }
  next()
}
