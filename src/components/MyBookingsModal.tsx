import React, { useState } from 'react';
import { X, Calendar, MapPin, Users, Ban, AlertCircle } from 'lucide-react';
import { Booking } from '../types/booking';

interface MyBookingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  bookings: Booking[];
  currency: 'USD' | 'THB';
  onCancelBooking: (id: string) => Promise<void>;
}

export const MyBookingsModal: React.FC<MyBookingsModalProps> = ({
  isOpen,
  onClose,
  bookings,
  currency,
  onCancelBooking,
}) => {
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  if (!isOpen) return null;

  const formatPrice = (price: number) => {
    if (currency === 'THB') {
      return `฿${(price * 34).toLocaleString('en-US')}`;
    }
    return `$${price.toLocaleString('en-US')}`;
  };

  const handleCancel = async (id: string) => {
    if (!window.confirm('Are you sure you want to cancel this reservation?')) return;
    setCancellingId(id);
    try {
      await onCancelBooking(id);
    } catch (err: any) {
      alert(err.message || 'Failed to cancel booking');
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div className="fixed inset-0 z-[70] bg-[#1d1a1c]/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="popover-drop bg-white rounded-[24px] max-w-[620px] w-full max-h-[85vh] flex flex-col p-6 shadow-2xl border border-[#1d1a1c]/10">
        <div className="flex items-center justify-between pb-4 border-b border-[#1d1a1c]/10 shrink-0">
          <div>
            <h3 className="font-serif-display text-[24px] text-[#1d1a1c]">
              My Bookings & Reservations
            </h3>
            <p className="text-[13px] text-[#5c5156]">
              Real-time bookings verified in MongoDB Atlas
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#f5f3f2] flex items-center justify-center hover:bg-[#fbe7da] transition-colors"
          >
            <X className="w-4 h-4 text-[#1d1a1c]" />
          </button>
        </div>

        <div className="overflow-y-auto py-4 space-y-4 pr-1">
          {bookings.length === 0 ? (
            <div className="py-12 text-center">
              <Calendar className="w-12 h-12 mx-auto text-[#8a7f83]/40 mb-3" />
              <p className="text-[16px] font-semibold text-[#1d1a1c]">No bookings yet</p>
              <p className="text-[13.5px] text-[#5c5156] mt-1">
                Explore our riverside villas and book your first Bangkok stay!
              </p>
            </div>
          ) : (
            bookings.map((booking) => {
              const stay = booking.stay || {};
              const isCancelled = booking.bookingStatus === 'cancelled';

              return (
                <div
                  key={booking._id}
                  className={`p-4 rounded-[16px] border transition-all ${
                    isCancelled
                      ? 'bg-gray-50 border-gray-200 opacity-60'
                      : 'bg-[#fdfbf9] border-[#1d1a1c]/10 hover:border-[#f39419]/40'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div>
                      <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded bg-[#1d1a1c]/5 text-[#5c5156]">
                        {booking.bookingReference}
                      </span>
                      <h4 className="font-semibold text-[16px] text-[#1d1a1c] mt-1">
                        {stay.name || 'Bangkok Stay'}
                      </h4>
                      <p className="text-[12.5px] text-[#8a7f83] flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3.5 h-3.5" />
                        {stay.area || stay.district || 'Bangkok, Thailand'}
                      </p>
                    </div>

                    <div className="text-right">
                      <span
                        className={`text-[12px] font-semibold px-2.5 py-0.5 rounded-full capitalize ${
                          isCancelled
                            ? 'bg-red-100 text-red-700'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {booking.bookingStatus}
                      </span>
                      <p className="font-bold text-[16px] text-[#1d1a1c] mt-1">
                        {formatPrice(booking.totalAmount)}
                      </p>
                      <p className="text-[11px] text-[#8a7f83]">
                        {booking.nights} night{booking.nights > 1 ? 's' : ''}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 pt-3 border-t border-[#1d1a1c]/5 flex flex-wrap items-center justify-between text-[12.5px] text-[#5c5156] gap-2">
                    <div className="flex items-center gap-4">
                      <span>
                        <strong>Dates:</strong>{' '}
                        {new Date(booking.checkIn).toLocaleDateString()} -{' '}
                        {new Date(booking.checkOut).toLocaleDateString()}
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="w-3.5 h-3.5" />
                        {booking.totalGuests} guests
                      </span>
                    </div>

                    {!isCancelled && (
                      <button
                        type="button"
                        disabled={cancellingId === booking._id}
                        onClick={() => handleCancel(booking._id)}
                        className="px-3 py-1 rounded-full text-red-600 hover:bg-red-50 font-medium text-[12px] transition-colors flex items-center gap-1 border border-red-200"
                      >
                        <Ban className="w-3 h-3" />
                        {cancellingId === booking._id ? 'Cancelling...' : 'Cancel Stay'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
