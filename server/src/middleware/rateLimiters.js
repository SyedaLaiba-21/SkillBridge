import rateLimit from 'express-rate-limit'

const make = (windowMinutes, limit, message) =>
  rateLimit({
    windowMs: windowMinutes * 60 * 1000,
    limit,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { message }
  })

export const apiLimiter = make(15, 600, 'Too many requests. Please slow down.')
export const authLimiter = make(15, 30, 'Too many login attempts. Please try again in 15 minutes.')
export const newsletterLimiter = make(60, 10, 'Too many subscription attempts. Please try later.')
