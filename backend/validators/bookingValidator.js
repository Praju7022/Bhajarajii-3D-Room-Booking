import { body } from 'express-validator';
import { validate } from './authValidator.js';

export const createBookingValidator = validate([
  body('stayId').notEmpty().withMessage('Stay ID is required'),
  body('checkIn').notEmpty().isISO8601().withMessage('Valid check-in date is required'),
  body('checkOut').notEmpty().isISO8601().withMessage('Valid check-out date is required'),
  body('adults')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Adults count must be at least 1'),
  body('children')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Children count cannot be negative'),
]);
