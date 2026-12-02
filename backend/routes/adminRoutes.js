import express from 'express';
import {
  getDashboardStats,
  getUsers,
  updateUser,
  getStays,
  getBookings,
  updateBookingStatus,
  getReviews,
  getHostApplications,
  updateHostApplicationStatus,
  getInquiries,
  updateInquiryStatus,
} from '../controllers/adminController.js';
import { protect } from '../middleware/authMiddleware.js';
import { adminOnly } from '../middleware/adminMiddleware.js';

const router = express.Router();

// Protect all admin routes
router.use(protect, adminOnly);

router.get('/dashboard', getDashboardStats);
router.route('/users').get(getUsers);
router.put('/users/:id', updateUser);
router.get('/stays', getStays);
router.get('/bookings', getBookings);
router.put('/bookings/:id/status', updateBookingStatus);
router.get('/reviews', getReviews);
router.get('/host-applications', getHostApplications);
router.put('/host-applications/:id/status', updateHostApplicationStatus);
router.get('/inquiries', getInquiries);
router.put('/inquiries/:id/status', updateInquiryStatus);

export default router;
