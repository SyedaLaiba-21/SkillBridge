// import express from 'express'
// import cors from 'cors'
// import helmet from 'helmet'
// import morgan from 'morgan'

// import { allowedOrigins } from './config/env.js'
// import { apiLimiter } from './middleware/rateLimiters.js'
// import { notFoundHandler, errorHandler } from './middleware/errorMiddleware.js'

// import healthRoutes from './routes/healthRoutes.js'
// import authRoutes from './routes/authRoutes.js'
// import profileRoutes from './routes/profileRoutes.js'
// import skillRoutes from './routes/skillRoutes.js'
// import exploreRoutes from './routes/exploreRoutes.js'
// import mentorRoutes from './routes/mentorRoutes.js'
// import opportunityRoutes from './routes/opportunityRoutes.js'
// import notificationRoutes from './routes/notificationRoutes.js'
// import dashboardRoutes from './routes/dashboardRoutes.js'
// import newsletterRoutes from './routes/newsletterRoutes.js'

// const app = express()

// // Needed so rate limiting sees the real client IP behind a proxy (Render, Railway, Nginx…).
// if (process.env.TRUST_PROXY) app.set('trust proxy', Number(process.env.TRUST_PROXY) || 1)

// app.use(helmet())
// app.use(cors({
//   origin(origin, callback) {
//     // Allow tools without an Origin header (curl, health checks) and configured frontends.
//     if (!origin || allowedOrigins().includes(origin)) return callback(null, true)
//     return callback(null, false)
//   }
// }))
// if (process.env.NODE_ENV !== 'test') app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'))
// app.use(express.json({ limit: '100kb' }))

// app.use('/api', apiLimiter)

// app.use('/api/health', healthRoutes)
// app.use('/api/auth', authRoutes)
// app.use('/api/profile', profileRoutes)
// app.use('/api/skills', skillRoutes)
// app.use('/api/explore', exploreRoutes)
// app.use('/api/mentors', mentorRoutes)
// app.use('/api/opportunities', opportunityRoutes)
// app.use('/api/notifications', notificationRoutes)
// app.use('/api/dashboard', dashboardRoutes)
// app.use('/api/newsletter', newsletterRoutes)

// app.use(notFoundHandler)
// app.use(errorHandler)

// export default app


import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'

import { allowedOrigins } from './config/env.js'
import { apiLimiter } from './middleware/rateLimiters.js'
import { notFoundHandler, errorHandler } from './middleware/errorMiddleware.js'

import healthRoutes from './routes/healthRoutes.js'
import authRoutes from './routes/authRoutes.js'
import profileRoutes from './routes/profileRoutes.js'
import skillRoutes from './routes/skillRoutes.js'
import exploreRoutes from './routes/exploreRoutes.js'
import mentorRoutes from './routes/mentorRoutes.js'
import opportunityRoutes from './routes/opportunityRoutes.js'
import notificationRoutes from './routes/notificationRoutes.js'
import dashboardRoutes from './routes/dashboardRoutes.js'
import newsletterRoutes from './routes/newsletterRoutes.js'

const app = express()

// Needed so rate limiting sees the real client IP behind a proxy (Render, Railway, Nginx…).
if (process.env.TRUST_PROXY) app.set('trust proxy', Number(process.env.TRUST_PROXY) || 1)

app.use(helmet())
app.use(cors({
  origin(origin, callback) {
    // Allow tools without an Origin header (curl, health checks) and configured frontends.
    if (!origin || allowedOrigins().includes(origin)) return callback(null, true)
    return callback(null, false)
  }
}))
if (process.env.NODE_ENV !== 'test') app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'))
app.use(express.json({ limit: '100kb' }))

app.use('/api', apiLimiter)

app.use('/api/health', healthRoutes)
app.use('/api/auth', authRoutes)
app.use('/api/profile', profileRoutes)
app.use('/api/skills', skillRoutes)
app.use('/api/explore', exploreRoutes)
app.use('/api/mentors', mentorRoutes)
app.use('/api/opportunities', opportunityRoutes)
app.use('/api/notifications', notificationRoutes)
app.use('/api/dashboard', dashboardRoutes)
app.use('/api/newsletter', newsletterRoutes)

app.use(notFoundHandler)
app.use(errorHandler)

export default app
