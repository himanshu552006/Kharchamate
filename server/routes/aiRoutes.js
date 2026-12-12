import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import * as ai from '../controllers/aiController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);
// Protects your Gemini quota.
router.use(rateLimit({ windowMs: 60 * 60 * 1000, limit: 30, keyGenerator: (req) => req.userId, message: { message: 'AI limit reached. Try again in an hour.' } }));
router.post('/insights', ai.insights);
router.post('/parse-receipt', ai.parseReceipt);
export default router;
