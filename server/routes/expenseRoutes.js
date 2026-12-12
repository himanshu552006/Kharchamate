import { Router } from 'express';
import * as expenses from '../controllers/expenseController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);
router.get('/summary', expenses.summary); // must come before "/:id"
router.route('/').get(expenses.list).post(expenses.create);
router.route('/:id').put(expenses.update).delete(expenses.remove);
export default router;
