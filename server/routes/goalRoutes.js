import { Router } from 'express';
import * as goals from '../controllers/goalController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);
router.route('/').get(goals.list).post(goals.create);
router.route('/:id').put(goals.update).delete(goals.remove);
router.post('/:id/contributions', goals.contribute);
export default router;
