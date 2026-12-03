import { Router } from 'express'
import {
  listOpportunities, getOpportunity, applyToOpportunity, myApplications, withdrawApplication,
  createOpportunity, updateOpportunity, deleteOpportunity, myPostedOpportunities,
  listApplicants, respondToApplication
} from '../controllers/opportunityController.js'
import { protect, optionalAuth, restrictTo } from '../middleware/authMiddleware.js'

const router = Router()
const recruiter = restrictTo('recruiter', 'admin')

// Public (optionalAuth adds "hasApplied" when logged in)
router.get('/', optionalAuth, listOpportunities)

// Static paths first
router.get('/mine/posted', protect, recruiter, myPostedOpportunities)
router.get('/applications/mine', protect, myApplications)
router.delete('/applications/:id', protect, withdrawApplication)
router.patch('/applications/:id', protect, recruiter, respondToApplication)

router.post('/', protect, recruiter, createOpportunity)
router.get('/:id', optionalAuth, getOpportunity)
router.put('/:id', protect, recruiter, updateOpportunity)
router.delete('/:id', protect, recruiter, deleteOpportunity)
router.post('/:id/apply', protect, applyToOpportunity)
router.get('/:id/applications', protect, recruiter, listApplicants)

export default router
