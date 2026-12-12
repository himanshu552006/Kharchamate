import { Router } from 'express';
import * as budgets from '../controllers/budgetController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);
router.route('/').get(budgets.get).put(budgets.upsert);
export default router;
