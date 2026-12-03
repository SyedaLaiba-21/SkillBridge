import { Router } from 'express'
import { createSkill, getMySkills, getSkill, updateSkill, deleteSkill } from '../controllers/skillController.js'
import { protect } from '../middleware/authMiddleware.js'

const router = Router()

router.use(protect)

router.post('/', createSkill)
router.get('/', getMySkills)
router.get('/:id', getSkill)
router.put('/:id', updateSkill)
router.delete('/:id', deleteSkill)

export default router
