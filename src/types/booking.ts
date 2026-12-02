import { Stay } from './stay';
import { User } from './auth';

export type BookingStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed';
export type PaymentStatus = 'unpaid' | 'pending' | 'paid' | 'failed' | 'refunded';

export interface Booking {
  _id: string;
  bookingReference: string;
  user: string | User;
  stay: Stay;
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  totalGuests: number;
  nights: number;
  pricePerNight: number;
  subtotal: number;
  taxes: number;
  serviceFee: number;
  totalAmount: number;
  currency: string;
  bookingStatus: BookingStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: string;
  cancellationReason?: string;
  createdAt: string;
}

export interface CreateBookingPayload {
  stayId: string;
  checkIn: string;
  checkOut: string;
  adults: number;
  children?: number;
  paymentMethod?: string;
}
