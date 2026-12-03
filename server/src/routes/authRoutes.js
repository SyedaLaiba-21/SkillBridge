import { Router } from 'express'
import { register, login, me, changePassword } from '../controllers/authController.js'
import { protect } from '../middleware/authMiddleware.js'
import { authLimiter } from '../middleware/rateLimiters.js'

const router = Router()

router.post('/register', authLimiter, register)
router.post('/login', authLimiter, login)
router.get('/me', protect, me)
router.put('/change-password', protect, authLimiter, changePassword)

export default router
