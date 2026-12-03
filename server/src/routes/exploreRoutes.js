import { Router } from 'express'
import { listCatalogSkills, listCategories } from '../controllers/exploreController.js'

const router = Router()

router.get('/skills', listCatalogSkills)
router.get('/categories', listCategories)

export default router
