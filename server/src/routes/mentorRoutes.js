import { Router } from 'express'
import {
  listMentors, getMentor, requestMentor, myRequests, cancelRequest,
  getMyMentorProfile, updateMyMentorProfile, incomingRequests, respondToRequest
} from '../controllers/mentorController.js'
import { protect, restrictTo } from '../middleware/authMiddleware.js'

const router = Router()

// Public
router.get('/', listMentors)

// Logged-in mentees (static paths must come before "/:id")
router.get('/requests/mine', protect, myRequests)
router.delete('/requests/:id', protect, cancelRequest)

// Mentor accounts
router.get('/requests/incoming', protect, restrictTo('mentor'), incomingRequests)
router.patch('/requests/:id', protect, restrictTo('mentor'), respondToRequest)
router.get('/me/profile', protect, restrictTo('mentor'), getMyMentorProfile)
router.put('/me/profile', protect, restrictTo('mentor'), updateMyMentorProfile)

router.get('/:id', getMentor)
router.post('/:id/request', protect, requestMentor)

export default router
