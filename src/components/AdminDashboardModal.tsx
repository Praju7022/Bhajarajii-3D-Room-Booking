import React, { useState, useEffect } from 'react';
import {
  X,
  Users,
  Home,
  Calendar,
  DollarSign,
  Star,
  Mail,
  ShieldCheck,
  CheckCircle,
  XCircle,
  RefreshCw,
} from 'lucide-react';
import { adminApi } from '../api/adminApi';

interface AdminDashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  currency: 'USD' | 'THB';
}

export const AdminDashboardModal: React.FC<AdminDashboardModalProps> = ({
  isOpen,
  onClose,
  currency,
}) => {
  const [activeTab, setActiveTab] = useState<
    'stats' | 'users' | 'stays' | 'bookings' | 'hosts' | 'inquiries' | 'reviews'
  >('stats');
  const [stats, setStats] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [stays, setStays] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [hosts, setHosts] = useState<any[]>([]);
  const [inquiries, setInquiries] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (!isOpen) return;
    const fetchAdminData = async () => {
      setLoading(true);
      try {
        const [
          dashStats,
          usersList,
          staysList,
          bookingsList,
          hostsList,
          inquiriesList,
          reviewsList,
        ] = await Promise.all([
          adminApi.getDashboardStats(),
          adminApi.getUsers(),
          adminApi.getStays(),
          adminApi.getBookings(),
          adminApi.getHostApplications(),
          adminApi.getInquiries(),
          adminApi.getReviews(),
        ]);
        setStats(dashStats);
        setUsers(usersList);
        setStays(staysList);
        setBookings(bookingsList);
        setHosts(hostsList);
        setInquiries(inquiriesList);
        setReviews(reviewsList);
      } catch (err: any) {
        console.error('Failed to load admin data:', err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchAdminData();
  }, [isOpen, refreshKey]);

  if (!isOpen) return null;

  const handleUpdateBookingStatus = async (id: string, bookingStatus: string) => {
    try {
      await adminApi.updateBookingStatus(id, { bookingStatus });
      setRefreshKey((k) => k + 1);
    } catch (err: any) {
      alert(err.message || 'Update failed');
    }
  };

  const handleHostStatus = async (id: string, status: 'approved' | 'rejected') => {
    try {
      await adminApi.updateHostApplicationStatus(id, status);
      setRefreshKey((k) => k + 1);
    } catch (err: any) {
      alert(err.message || 'Update failed');
    }
  };

  const handleInquiryStatus = async (id: string, status: 'resolved' | 'in_progress') => {
    try {
      await adminApi.updateInquiryStatus(id, status);
      setRefreshKey((k) => k + 1);
    } catch (err: any) {
      alert(err.message || 'Update failed');
    }
  };

  const formatPrice = (price: number) => {
    if (currency === 'THB') {
      return `฿${(price * 34).toLocaleString('en-US')}`;
    }
    return `$${price.toLocaleString('en-US')}`;
  };

  return (
    <div className="fixed inset-0 z-[70] bg-[#1d1a1c]/65 backdrop-blur-sm flex items-center justify-center p-3 md:p-6">
      <div className="popover-drop bg-white rounded-[24px] max-w-[1000px] w-full max-h-[90vh] flex flex-col shadow-2xl border border-[#1d1a1c]/10 overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#1d1a1c]/10 flex items-center justify-between shrink-0 bg-[#fbf9f8]">
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 rounded-full bg-[#1d1a1c] text-white flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-[#f39419]" />
            </span>
            <div>
              <h2 className="font-serif-display text-[22px] text-[#1d1a1c]">
                Bhajarangi Travel — Mission Control Admin
              </h2>
              <p className="text-[12px] text-[#8a7f83]">
                Secured backend endpoints • MongoDB Atlas database
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setRefreshKey((k) => k + 1)}
              className="p-2 rounded-full hover:bg-gray-200 text-[#5c5156] transition-colors"
              title="Refresh Data"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-[#f5f3f2] flex items-center justify-center hover:bg-[#fbe7da] transition-colors"
            >
              <X className="w-4 h-4 text-[#1d1a1c]" />
            </button>
          </div>
        </div>

        {/* Tabs Bar */}
        <div className="px-6 border-b border-[#1d1a1c]/8 bg-white flex gap-1 overflow-x-auto shrink-0">
          {[
            { id: 'stats', label: 'Overview' },
            { id: 'bookings', label: `Bookings (${bookings.length})` },
            { id: 'users', label: `Users (${users.length})` },
            { id: 'stays', label: `Stays (${stays.length})` },
            { id: 'hosts', label: `Host Apps (${hosts.length})` },
            { id: 'inquiries', label: `Inquiries (${inquiries.length})` },
            { id: 'reviews', label: `Reviews (${reviews.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`py-3 px-3.5 text-[13px] font-semibold border-b-2 whitespace-nowrap transition-colors ${
                activeTab === tab.id
                  ? 'border-[#f39419] text-[#1d1a1c]'
                  : 'border-transparent text-[#8a7f83] hover:text-[#1d1a1c]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="p-6 overflow-y-auto flex-1">
          {activeTab === 'stats' && stats && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-4 rounded-[16px] bg-[#fdfbf9] border border-[#1d1a1c]/10">
                  <div className="flex items-center justify-between text-[#8a7f83] mb-1">
                    <span className="text-[12px] font-medium">Total Users</span>
                    <Users className="w-4 h-4" />
                  </div>
                  <p className="text-[26px] font-bold text-[#1d1a1c] tabular-nums">
                    {stats.totalUsers}
                  </p>
                </div>
                <div className="p-4 rounded-[16px] bg-[#fdfbf9] border border-[#1d1a1c]/10">
                  <div className="flex items-center justify-between text-[#8a7f83] mb-1">
                    <span className="text-[12px] font-medium">Active Stays</span>
                    <Home className="w-4 h-4" />
                  </div>
                  <p className="text-[26px] font-bold text-[#1d1a1c] tabular-nums">
                    {stats.totalStays}
                  </p>
                </div>
                <div className="p-4 rounded-[16px] bg-[#fdfbf9] border border-[#1d1a1c]/10">
                  <div className="flex items-center justify-between text-[#8a7f83] mb-1">
                    <span className="text-[12px] font-medium">Total Bookings</span>
                    <Calendar className="w-4 h-4" />
                  </div>
                  <p className="text-[26px] font-bold text-[#1d1a1c] tabular-nums">
                    {stats.totalBookings}
                  </p>
                </div>
                <div className="p-4 rounded-[16px] bg-[#fdfbf9] border border-[#1d1a1c]/10">
                  <div className="flex items-center justify-between text-[#8a7f83] mb-1">
                    <span className="text-[12px] font-medium">Verified Revenue</span>
                    <DollarSign className="w-4 h-4" />
                  </div>
                  <p className="text-[26px] font-bold text-[#22a06b] tabular-nums">
                    {formatPrice(stats.verifiedRevenue)}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 rounded-[16px] border border-blue-100 bg-blue-50/50">
                  <h4 className="text-[13px] font-medium text-blue-900">
                    Confirmed Bookings
                  </h4>
                  <p className="text-[24px] font-bold text-blue-950 mt-1">
                    {stats.confirmedBookings}
                  </p>
                </div>
                <div className="p-4 rounded-[16px] border border-amber-100 bg-amber-50/50">
                  <h4 className="text-[13px] font-medium text-amber-900">
                    Pending Applications
                  </h4>
                  <p className="text-[24px] font-bold text-amber-950 mt-1">
                    {stats.pendingApplications}
                  </p>
                </div>
                <div className="p-4 rounded-[16px] border border-purple-100 bg-purple-50/50">
                  <h4 className="text-[13px] font-medium text-purple-900">
                    New Inquiries
                  </h4>
                  <p className="text-[24px] font-bold text-purple-950 mt-1">
                    {stats.newInquiries}
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'bookings' && (
            <div className="space-y-3">
              {bookings.length === 0 ? (
                <p className="text-[#8a7f83] text-center py-8">No bookings yet.</p>
              ) : (
                bookings.map((b) => (
                  <div
                    key={b._id}
                    className="p-4 rounded-[14px] border border-[#1d1a1c]/10 flex flex-wrap items-center justify-between gap-3 text-[13px]"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-[12px] bg-gray-100 px-2 py-0.5 rounded">
                          {b.bookingReference}
                        </span>
                        <span className="font-semibold text-[#1d1a1c]">
                          {b.stay?.name}
                        </span>
                      </div>
                      <p className="text-[#8a7f83] mt-1">
                        Guest: {b.user?.name} ({b.user?.email}) • {b.totalGuests} guests •{' '}
                        {new Date(b.checkIn).toLocaleDateString()} to{' '}
                        {new Date(b.checkOut).toLocaleDateString()}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <span className="font-bold text-[#1d1a1c] block">
                          {formatPrice(b.totalAmount)}
                        </span>
                        <span
                          className={`text-[11px] font-semibold px-2 py-0.5 rounded-full capitalize ${
                            b.bookingStatus === 'confirmed'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {b.bookingStatus}
                        </span>
                      </div>

                      <select
                        value={b.bookingStatus}
                        onChange={(e) => handleUpdateBookingStatus(b._id, e.target.value)}
                        className="px-2.5 py-1.5 rounded-[8px] border border-[#1d1a1c]/15 text-[12px] bg-white"
                      >
                        <option value="confirmed">Confirmed</option>
                        <option value="pending">Pending</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'users' && (
            <div className="space-y-2">
              {users.map((u) => (
                <div
                  key={u._id}
                  className="p-3.5 rounded-[12px] border border-[#1d1a1c]/10 flex items-center justify-between text-[13px]"
                >
                  <div>
                    <span className="font-semibold text-[#1d1a1c]">{u.name}</span>
                    <p className="text-[12px] text-[#8a7f83]">{u.email}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full capitalize ${
                        u.role === 'admin'
                          ? 'bg-purple-100 text-purple-800'
                          : u.role === 'host'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-blue-100 text-blue-800'
                      }`}
                    >
                      {u.role}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'stays' && (
            <div className="space-y-3">
              {stays.map((s) => (
                <div
                  key={s._id}
                  className="p-3.5 rounded-[12px] border border-[#1d1a1c]/10 flex items-center justify-between text-[13px]"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={s.photo700}
                      alt={s.name}
                      className="w-12 h-12 rounded-[8px] object-cover"
                    />
                    <div>
                      <span className="font-semibold text-[#1d1a1c]">{s.name}</span>
                      <p className="text-[12px] text-[#8a7f83]">
                        {s.district} • {formatPrice(s.pricePerNight)} / night
                      </p>
                    </div>
                  </div>
                  <span className="text-[12px] font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
                    Active
                  </span>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'hosts' && (
            <div className="space-y-3">
              {hosts.length === 0 ? (
                <p className="text-[#8a7f83] text-center py-8">No applications yet.</p>
              ) : (
                hosts.map((h) => (
                  <div
                    key={h._id}
                    className="p-4 rounded-[14px] border border-[#1d1a1c]/10 text-[13px] flex items-center justify-between"
                  >
                    <div>
                      <h4 className="font-semibold text-[#1d1a1c]">{h.propertyName}</h4>
                      <p className="text-[#5c5156] mt-0.5">
                        District: {h.district} • Email: {h.email} {h.phone && `• Phone: ${h.phone}`}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-full capitalize ${
                          h.status === 'approved'
                            ? 'bg-emerald-100 text-emerald-800'
                            : h.status === 'rejected'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {h.status}
                      </span>
                      {h.status === 'pending' && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleHostStatus(h._id, 'approved')}
                            className="p-1 text-emerald-600 hover:bg-emerald-50 rounded"
                            title="Approve"
                          >
                            <CheckCircle className="w-5 h-5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleHostStatus(h._id, 'rejected')}
                            className="p-1 text-red-600 hover:bg-red-50 rounded"
                            title="Reject"
                          >
                            <XCircle className="w-5 h-5" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'inquiries' && (
            <div className="space-y-3">
              {inquiries.length === 0 ? (
                <p className="text-[#8a7f83] text-center py-8">No concierge inquiries.</p>
              ) : (
                inquiries.map((inq) => (
                  <div
                    key={inq._id}
                    className="p-4 rounded-[14px] border border-[#1d1a1c]/10 text-[13px] flex items-start justify-between"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-[#1d1a1c]">{inq.name}</span>
                        <span className="text-[#8a7f83]">({inq.email})</span>
                      </div>
                      <p className="text-[#5c5156] mt-1 italic">"{inq.message}"</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-full capitalize ${
                          inq.status === 'resolved'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-purple-100 text-purple-800'
                        }`}
                      >
                        {inq.status}
                      </span>
                      {inq.status !== 'resolved' && (
                        <button
                          type="button"
                          onClick={() => handleInquiryStatus(inq._id, 'resolved')}
                          className="px-2.5 py-1 text-[11px] font-semibold rounded bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                        >
                          Mark Resolved
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="space-y-3">
              {reviews.length === 0 ? (
                <p className="text-[#8a7f83] text-center py-8">No guest reviews yet.</p>
              ) : (
                reviews.map((r) => (
                  <div
                    key={r._id}
                    className="p-3.5 rounded-[12px] border border-[#1d1a1c]/10 text-[13px]"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-[#1d1a1c]">
                        {r.user?.name || 'Guest'} on {r.stay?.name}
                      </span>
                      <div className="flex items-center gap-1 text-[#f7c325]">
                        <Star className="w-3.5 h-3.5 fill-current" />
                        <span className="font-bold text-[#1d1a1c]">{r.rating}</span>
                      </div>
                    </div>
                    {r.comment && <p className="text-[#5c5156] mt-1">"{r.comment}"</p>}
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
