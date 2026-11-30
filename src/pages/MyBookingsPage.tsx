import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  CalendarPlus,
  CheckCheck,
  CheckCircle2,
  Clock,
  Eye,
  MessageSquare,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { useBookingStore } from '../hooks/useBookingStore';
import { usePageMeta } from '../hooks/usePageMeta';
import { useToast } from '../hooks/useToast';
import { downloadBookingIcs, formatDisplayDate, formatPkr } from '../lib/utils';
import { Booking, BookingStatus, Inquiry } from '../types';
import { PaymentMethodInline } from '../components/PaymentMethodBadge';

function StatusBadge({ status }: { status: BookingStatus }) {
  if (status === 'Done') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#5B1E3F]/10 text-[#5B1E3F] border border-[#5B1E3F]/25">
        <CheckCheck className="w-3.5 h-3.5" aria-hidden="true" />
        Done / Completed
      </span>
    );
  }
  if (status === 'Confirmed') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#2E6F40]/10 text-[#2E6F40] border border-[#2E6F40]/20">
        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
        Confirmed
      </span>
    );
  }
  if (status === 'Cancelled') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#B42318]/10 text-[#B42318] border border-[#B42318]/20">
        <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
        Cancelled
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#9A5B13]/10 text-[#8A4F0B] border border-[#9A5B13]/25">
      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
      Pending Confirmation
    </span>
  );
}

function InquiryStatusBadge({ status }: { status: Inquiry['status'] }) {
  if (status === 'Done') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-xs font-semibold bg-[#5B1E3F]/10 text-[#5B1E3F] border border-[#5B1E3F]/25">
        Done
      </span>
    );
  }
  if (status === 'Confirmed') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-xs font-semibold bg-[#2E6F40]/10 text-[#2E6F40] border border-[#2E6F40]/20">
        Confirmed
      </span>
    );
  }
  if (status === 'Reviewed') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-xs font-semibold bg-[#F4EDE4] text-[#1E191B] border border-[#E6DDD3]">
        Reviewed
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-xs font-semibold bg-[#9A5B13]/10 text-[#8A4F0B] border border-[#9A5B13]/25">
      Submitted
    </span>
  );
}

export function MyBookingsPage() {
  usePageMeta({
    title: 'My Bookings & Inquiries',
    description:
      'Review and manage your Occazia.pk booking requests and inquiries saved on this device.',
  });

  const { bookings, inquiries, loading, changeBookingStatus } = useBookingStore();
  const { showToast } = useToast();
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [activeTab, setActiveTab] = useState<'bookings' | 'inquiries'>('bookings');

  const handleCancelBooking = async (booking: Booking) => {
    await changeBookingStatus(booking.id, 'Cancelled');
    if (selectedBooking?.id === booking.id) {
      setSelectedBooking({ ...booking, status: 'Cancelled' });
    }
    showToast('Booking Request Cancelled', `${booking.referenceNumber} has been marked Cancelled.`);
  };

  return (
    <div className="bg-[#FBF7F2] min-h-screen py-10 lg:py-14">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs font-medium text-[#5B1E3F]">Saved on This Device</p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1E191B]">
              My Bookings & Inquiries
            </h1>
            <p className="text-sm text-[#5D5358] max-w-2xl">
              Track your request-based bookings, inquiries, and manager confirmations.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              to="/plan-occasion"
              className="inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold text-[#FBF7F2] bg-[#5B1E3F] hover:bg-[#43142E] rounded-xl transition-colors whitespace-nowrap"
            >
              Plan Another Occasion
            </Link>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-2 p-1 bg-white border border-[#E6DDD3] rounded-xl w-fit">
          <button
            type="button"
            onClick={() => setActiveTab('bookings')}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors tabular-nums ${
              activeTab === 'bookings'
                ? 'bg-[#5B1E3F] text-[#FBF7F2]'
                : 'text-[#5D5358] hover:text-[#1E191B]'
            }`}
          >
            Booking Requests ({bookings.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('inquiries')}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors tabular-nums ${
              activeTab === 'inquiries'
                ? 'bg-[#5B1E3F] text-[#FBF7F2]'
                : 'text-[#5D5358] hover:text-[#1E191B]'
            }`}
          >
            Inquiries & Plans ({inquiries.length})
          </button>
        </div>

        {loading ? (
          <div className="space-y-4 animate-pulse">
            {[1, 2].map((i) => (
              <div key={i} className="h-36 bg-white rounded-2xl border border-[#E6DDD3]" />
            ))}
          </div>
        ) : activeTab === 'bookings' ? (
          bookings.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#E6DDD3] p-12 text-center space-y-4">
              <h2 className="font-display text-2xl font-semibold text-[#1E191B]">
                No booking requests yet
              </h2>
              <p className="text-sm text-[#5D5358] max-w-md mx-auto">
                Explore event venues and supporting services and submit a booking request—your requests will appear right here.
              </p>
              <div className="pt-2 flex flex-wrap justify-center gap-3">
                <Link
                  to="/explore-services"
                  className="px-5 py-2.5 text-sm font-semibold text-[#FBF7F2] bg-[#5B1E3F] hover:bg-[#43142E] rounded-xl transition-colors"
                >
                  Explore Services
                </Link>
                <Link
                  to="/plan-occasion"
                  className="px-5 py-2.5 text-sm font-medium text-[#1E191B] bg-[#FBF7F2] hover:bg-[#F4EDE4] border border-[#E6DDD3] rounded-xl transition-colors"
                >
                  Plan Your Occasion
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {bookings.map((bk) => (
                <article
                  key={bk.id}
                  className="bg-white rounded-2xl border border-[#E6DDD3] p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5"
                >
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-xs font-semibold text-[#5B1E3F] tabular-nums">
                        {bk.referenceNumber}
                      </span>
                      <StatusBadge status={bk.status} />
                      <span className="text-xs text-[#5D5358]">{bk.targetCategory}</span>
                    </div>

                    <Link
                      to={bk.targetType === 'venue' ? `/venues/${bk.targetSlug}` : `/providers/${bk.targetSlug}`}
                      className="block group"
                    >
                      <h2 className="font-display text-xl font-semibold text-[#1E191B] group-hover:text-[#5B1E3F] transition-colors">
                        {bk.targetName}
                      </h2>
                    </Link>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs sm:text-sm text-[#5D5358]">
                      <span className="inline-flex items-center gap-1.5 tabular-nums">
                        <Calendar className="w-3.5 h-3.5 text-[#5B1E3F]" aria-hidden="true" />
                        {formatDisplayDate(bk.eventDate)} · {bk.timeSlot}
                      </span>
                      <span className="inline-flex items-center gap-1.5 tabular-nums">
                        <Users className="w-3.5 h-3.5 text-[#5B1E3F]" aria-hidden="true" />
                        {bk.guestCount} guests
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        {bk.eventType}
                      </span>
                      <PaymentMethodInline method={bk.paymentMethod} />
                      {bk.foodArrangement === 'own-food' && (
                        <span className="text-[#2E6F40] font-medium">· Own Food Arranged</span>
                      )}
                    </div>

                    {bk.managerNote && (
                      <div className="mt-2 p-3 rounded-xl bg-[#F4EDE4]/70 border border-[#E6DDD3] text-xs text-[#1E191B]">
                        <span className="font-semibold text-[#5B1E3F]">Manager Update: </span>
                        {bk.managerNote}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row md:flex-col items-start sm:items-center md:items-end justify-between gap-3 pt-4 md:pt-0 border-t md:border-t-0 border-[#E6DDD3] shrink-0">
                    <div className="md:text-right">
                      <span className="text-xs text-[#5D5358] block">Estimated Total</span>
                      <span className="text-lg font-semibold text-[#1E191B] tabular-nums">
                        {formatPkr(bk.estimatedPricePkr)}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedBooking(bk)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#1E191B] bg-[#FBF7F2] hover:bg-[#F4EDE4] border border-[#E6DDD3] rounded-xl transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                        View Details
                      </button>

                      {bk.status !== 'Cancelled' && bk.status !== 'Done' && (
                        <button
                          type="button"
                          onClick={() => handleCancelBooking(bk)}
                          className="px-3 py-2 text-xs font-medium text-[#B42318] bg-[#FFF5F4] hover:bg-[#FDE8E6] border border-[#E8B4AE] rounded-xl transition-colors"
                        >
                          Cancel Request
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )
        ) : inquiries.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#E6DDD3] p-12 text-center space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#1E191B]">
              No inquiries submitted yet
            </h2>
            <p className="text-sm text-[#5D5358] max-w-md mx-auto">
              Use the "Send Inquiry" button on any venue or provider, or submit a multi-service request through our Occasion Planner.
            </p>
            <Link
              to="/plan-occasion"
              className="inline-flex px-5 py-2.5 text-sm font-semibold text-[#FBF7F2] bg-[#5B1E3F] hover:bg-[#43142E] rounded-xl transition-colors"
            >
              Open Occasion Planner
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {inquiries.map((inq) => (
              <article
                key={inq.id}
                className="bg-white rounded-2xl border border-[#E6DDD3] p-5 sm:p-6 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="text-xs font-semibold text-[#5B1E3F] tabular-nums">
                      {inq.referenceNumber}
                    </span>
                    <InquiryStatusBadge status={inq.status || 'Submitted'} />
                    <span className="text-xs px-2.5 py-0.5 rounded-lg bg-[#F4EDE4] text-[#1E191B] font-medium">
                      {inq.targetType === 'planner' ? 'Occasion Plan Request' : 'Direct Inquiry'}
                    </span>
                  </div>
                  <span className="text-xs text-[#5D5358] tabular-nums">
                    {new Date(inq.createdAt).toLocaleDateString('en-PK')}
                  </span>
                </div>

                <div>
                  <h2 className="font-display text-xl font-semibold text-[#1E191B]">{inq.targetName}</h2>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#5D5358] mt-1">
                    <span>
                      {inq.eventType}
                      {inq.eventDate ? ` · ${formatDisplayDate(inq.eventDate)}` : ''}
                      {inq.guestCount ? ` · ${inq.guestCount} guests` : ''}
                      {inq.ownFood ? ' · Own Food Arranged' : ''}
                    </span>
                    {inq.paymentMethod && <PaymentMethodInline method={inq.paymentMethod} />}
                  </div>
                </div>

                <p className="text-sm text-[#5D5358] bg-[#FBF7F2] p-3.5 rounded-xl border border-[#E6DDD3] flex items-start gap-2">
                  <MessageSquare className="w-4 h-4 text-[#5B1E3F] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{inq.message}</span>
                </p>

                {inq.managerNote && (
                  <div className="p-3 rounded-xl bg-[#F4EDE4]/70 border border-[#E6DDD3] text-xs text-[#1E191B]">
                    <span className="font-semibold text-[#5B1E3F]">Manager Update: </span>
                    {inq.managerNote}
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Booking Details Modal */}
      {selectedBooking && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="bk-detail-title"
          onClick={() => setSelectedBooking(null)}
        >
          <div
            className="w-full max-w-lg bg-[#FBF7F2] rounded-2xl border border-[#E6DDD3] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 bg-white border-b border-[#E6DDD3] flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-[#5B1E3F] tabular-nums">
                  {selectedBooking.referenceNumber}
                </p>
                <h2 id="bk-detail-title" className="font-display text-xl font-semibold text-[#1E191B]">
                  {selectedBooking.targetName}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                aria-label="Close details modal"
                className="p-2 rounded-xl text-[#5D5358] hover:text-[#1E191B] hover:bg-[#F4EDE4]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-[#5D5358]">Current Status</span>
                <StatusBadge status={selectedBooking.status} />
              </div>

              <dl className="grid grid-cols-2 gap-3 bg-white p-4 rounded-xl border border-[#E6DDD3]">
                <div>
                  <dt className="text-xs text-[#5D5358]">Occasion</dt>
                  <dd className="font-medium text-[#1E191B]">{selectedBooking.eventType}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#5D5358]">Date & Slot</dt>
                  <dd className="font-medium text-[#1E191B] tabular-nums">
                    {formatDisplayDate(selectedBooking.eventDate)} · {selectedBooking.timeSlot}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#5D5358]">Guests</dt>
                  <dd className="font-medium text-[#1E191B] tabular-nums">{selectedBooking.guestCount}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#5D5358]">Option</dt>
                  <dd className="font-medium text-[#1E191B]">{selectedBooking.packageName || 'Standard'}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#5D5358]">Customer</dt>
                  <dd className="font-medium text-[#1E191B]">{selectedBooking.customerName}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#5D5358]">Mobile</dt>
                  <dd className="font-medium text-[#1E191B] tabular-nums">{selectedBooking.customerPhone}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#5D5358]">Payment Preference</dt>
                  <dd className="font-medium text-[#1E191B]">
                    {selectedBooking.paymentMethod || 'Cash'}
                    {selectedBooking.paymentAccountNote
                      ? ` (${selectedBooking.paymentAccountNote})`
                      : ''}
                  </dd>
                </div>
                {selectedBooking.foodArrangement === 'own-food' && (
                  <div>
                    <dt className="text-xs text-[#5D5358]">Food Arrangement</dt>
                    <dd className="font-medium text-[#2E6F40]">Customer arranging own food</dd>
                  </div>
                )}
              </dl>

              {selectedBooking.notes && (
                <div className="bg-white p-4 rounded-xl border border-[#E6DDD3]">
                  <span className="text-xs text-[#5D5358] block mb-1">Customer Notes</span>
                  <p className="text-[#1E191B]">{selectedBooking.notes}</p>
                </div>
              )}

              {selectedBooking.managerNote && (
                <div className="bg-[#F4EDE4] p-4 rounded-xl border border-[#E6DDD3]">
                  <span className="text-xs font-semibold text-[#5B1E3F] block mb-1">
                    Manager Confirmation & Payment Note
                  </span>
                  <p className="text-[#1E191B]">{selectedBooking.managerNote}</p>
                </div>
              )}

              <div className="flex items-baseline justify-between pt-2">
                <div>
                  <span className="text-xs text-[#5D5358] block">Estimated Total</span>
                  <span className="text-[11px] text-[#5D5358]">Final price confirmed by manager</span>
                </div>
                <span className="font-display text-2xl font-semibold text-[#5B1E3F] tabular-nums">
                  {formatPkr(selectedBooking.estimatedPricePkr)}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => downloadBookingIcs(selectedBooking)}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-[#1E191B] bg-white hover:bg-[#F4EDE4] border border-[#E6DDD3] rounded-xl transition-colors"
                >
                  <CalendarPlus className="w-4 h-4" aria-hidden="true" />
                  Add to Calendar (.ics)
                </button>
                {selectedBooking.status !== 'Cancelled' && selectedBooking.status !== 'Done' && (
                  <button
                    type="button"
                    onClick={() => handleCancelBooking(selectedBooking)}
                    className="px-4 py-2.5 text-sm font-medium text-[#B42318] bg-[#FFF5F4] hover:bg-[#FDE8E6] border border-[#E8B4AE] rounded-xl transition-colors"
                  >
                    Cancel Request
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
