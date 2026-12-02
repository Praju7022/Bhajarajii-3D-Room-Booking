import express from 'express';
import { applyHost, getMyApplication } from '../controllers/hostController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/apply', applyHost);
router.get('/my-application', protect, getMyApplication);

export default router;
