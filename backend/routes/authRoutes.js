import express from 'express';
import rateLimit from 'express-rate-limit';
import { register, login, logout, getMe } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import { registerValidator, loginValidator } from '../validators/authValidator.js';

const router = express.Router();

// Stricter rate limiter for auth endpoints to prevent brute-force attacks
const authLimiter =
  process.env.NODE_ENV === 'test'
    ? (req, res, next) => next()
    : rateLimit({
        windowMs: 15 * 60 * 1000, // 15 minutes
        max: 30, // 30 attempts per 15 minutes
        message: {
          success: false,
          message: 'Too many authentication attempts, please try again in 15 minutes',
        },
        standardHeaders: true,
        legacyHeaders: false,
      });

router.post('/register', authLimiter, registerValidator, register);
router.post('/login', authLimiter, loginValidator, login);
router.post('/logout', logout);
router.get('/me', protect, getMe);

export default router;
