import { useState, useEffect, useCallback } from 'react';
import { Booking, CreateBookingPayload } from '../types/booking';
import { bookingApi } from '../api/bookingApi';
import { useAuth } from './useAuth';

export const useBookings = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchBookings = useCallback(async () => {
    if (!user) {
      setBookings([]);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await bookingApi.getMyBookings();
      setBookings(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load bookings');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const bookStay = async (payload: CreateBookingPayload): Promise<Booking> => {
    if (!user) {
      throw new Error('Please sign in to complete your booking reservation');
    }
    const newBooking = await bookingApi.createBooking(payload);
    setBookings((prev) => [newBooking, ...prev]);
    return newBooking;
  };

  const cancelStay = async (bookingId: string, reason?: string): Promise<Booking> => {
    const updated = await bookingApi.cancelBooking(bookingId, reason);
    setBookings((prev) =>
      prev.map((b) => (b._id === bookingId ? { ...b, bookingStatus: 'cancelled' } : b))
    );
    return updated;
  };

  return {
    bookings,
    loading,
    error,
    bookStay,
    cancelStay,
    refetch: fetchBookings,
  };
};
