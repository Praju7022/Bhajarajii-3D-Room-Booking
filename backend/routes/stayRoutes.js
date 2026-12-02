import express from 'express';
import {
  getStays,
  getStayById,
  getStayBySlug,
  createStay,
  updateStay,
  deleteStay,
} from '../controllers/stayController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { createStayValidator } from '../validators/stayValidator.js';

const router = express.Router();

router.route('/')
  .get(getStays)
  .post(protect, authorize('admin', 'host'), createStayValidator, createStay);

router.get('/slug/:slug', getStayBySlug);

router.route('/:id')
  .get(getStayById)
  .put(protect, authorize('admin', 'host'), updateStay)
  .delete(protect, authorize('admin'), deleteStay);

export default router;
