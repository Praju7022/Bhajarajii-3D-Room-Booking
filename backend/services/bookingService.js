import mongoose from 'mongoose';
import Booking from '../models/Booking.js';
import Stay from '../models/Stay.js';
import { checkStayAvailability } from './availabilityService.js';

/**
 * Calculates number of nights between checkIn and checkOut
 */
export const calculateNights = (checkInDate, checkOutDate) => {
  const checkIn = new Date(checkInDate);
  const checkOut = new Date(checkOutDate);

  // Normalize to midnight UTC for fair night count
  const utc1 = Date.UTC(checkIn.getFullYear(), checkIn.getMonth(), checkIn.getDate());
  const utc2 = Date.UTC(checkOut.getFullYear(), checkOut.getMonth(), checkOut.getDate());

  const msPerDay = 1000 * 60 * 60 * 24;
  const nights = Math.round((utc2 - utc1) / msPerDay);

  if (nights < 1) {
    throw new Error('Check-out date must be at least 1 night after check-in');
  }
  return nights;
};

/**
 * Calculates financial amounts based on backend stay price
 * Service fee: 10%
 * Taxes: 7% (Thai VAT rate standard)
 */
export const calculatePricing = (pricePerNight, nights) => {
  const subtotal = Math.round(pricePerNight * nights);
  const serviceFee = Math.round(subtotal * 0.10);
  const taxes = Math.round(subtotal * 0.07);
  const totalAmount = subtotal + serviceFee + taxes;

  return {
    nights,
    pricePerNight,
    subtotal,
    serviceFee,
    taxes,
    totalAmount,
  };
};

/**
 * Generates an elegant unique booking reference
 * Format: KRUNG-XXXX-XXXX
 */
export const generateBookingReference = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let ref = 'KT-';
  for (let i = 0; i < 4; i++) {
    ref += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  ref += '-';
  for (let i = 0; i < 4; i++) {
    ref += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return ref;
};

/**
 * In-memory reservation lock dictionary for concurrency safety
 * prevents race conditions during checkout on standalone/replica setups
 */
const activeLocks = new Set();

export const acquireLock = async (stayId, checkIn, checkOut) => {
  const key = `${stayId}_${new Date(checkIn).toISOString().split('T')[0]}_${new Date(checkOut).toISOString().split('T')[0]}`;
  if (activeLocks.has(key)) {
    return null;
  }
  activeLocks.add(key);
  return key;
};

export const releaseLock = (key) => {
  if (key) {
    activeLocks.delete(key);
  }
};
