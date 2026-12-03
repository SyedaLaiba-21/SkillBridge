import { Router } from 'express'
import {
  getMyProfile, updateMyProfile, updateSettings, getPublicProfile, deleteMyAccount
} from '../controllers/profileController.js'
import { protect, optionalAuth } from '../middleware/authMiddleware.js'

const router = Router()

router.get('/me', protect, getMyProfile)
router.put('/me', protect, updateMyProfile)
router.put('/me/settings', protect, updateSettings)
router.delete('/me', protect, deleteMyAccount)
router.get('/public/:id', optionalAuth, getPublicProfile)

export default router
