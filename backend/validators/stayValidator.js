import { body } from 'express-validator';
import { validate } from './authValidator.js';

export const createStayValidator = validate([
  body('name').trim().notEmpty().withMessage('Property name is required'),
  body('area').trim().notEmpty().withMessage('Area is required'),
  body('district').trim().notEmpty().withMessage('District is required'),
  body('pricePerNight')
    .isFloat({ min: 0 })
    .withMessage('Valid price per night is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('photo700').notEmpty().withMessage('Primary photo URL is required'),
]);
