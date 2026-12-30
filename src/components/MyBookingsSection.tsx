import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Edit3,
  FileText,
  LogIn,
  XCircle,
} from 'lucide-react';
import { formatDisplayDate, formatInr } from '../lib/constants';
import type { BookingRecord, BookingStatus } from '../types/booking';

interface MyBookingsSectionProps {
  bookings: BookingRecord[];
  loading: boolean;
  isSignedIn: boolean;
  authReady: boolean;
  signingIn: boolean;
  onSignIn: () => void;
  onEdit: (booking: BookingRecord) => void;
  onCancel: (bookingId: string) => Promise<void>;
  onViewTicket: (booking: BookingRecord) => void;
}

const FILTERS: ('All' | BookingStatus)[] = ['All', 'Pending', 'Confirmed', 'Cancelled'];

function renderStatus(status: BookingStatus) {
  if (status === 'Confirmed') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 whitespace-nowrap">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
        Confirmed
      </span>
    );
  }
  if (status === 'Cancelled') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 whitespace-nowrap">
        <XCircle className="w-3.5 h-3.5 shrink-0" />
        Cancelled
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 whitespace-nowrap">
      <Clock className="w-3.5 h-3.5 shrink-0" />
      Pending review
    </span>
  );
}

export const MyBookingsSection: React.FC<MyBookingsSectionProps> = ({
  bookings,
  loading,
  isSignedIn,
  authReady,
  signingIn,
  onSignIn,
  onEdit,
  onCancel,
  onViewTicket,
}) => {
  const [filter, setFilter] = useState<'All' | BookingStatus>('All');
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const visibleBookings = useMemo(() => {
    if (filter === 'All') return bookings;
    return bookings.filter((b) => b.status === filter);
  }, [bookings, filter]);

  const handleConfirmCancel = async (id: string) => {
    setBusyId(id);
    try {
      await onCancel(id);
      setConfirmCancelId(null);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section id="my-bookings" className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-20">
      <div className="bg-white border border-border-hairline rounded-xl p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-border-hairline">
          <div>
            <p className="text-xs font-semibold tracking-[0.12em] text-amber-brand">Your trips</p>
            <h2 className="mt-1.5 text-2xl sm:text-[28px] font-semibold tracking-[-0.02em] text-ink-primary">
              Booking requests
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-mono tabular-nums text-ink-muted">
              {bookings.length} {bookings.length === 1 ? 'request' : 'requests'}
            </span>

            {isSignedIn && bookings.length > 0 && (
              <div className="inline-flex items-center gap-1 p-1 bg-surface-canvas border border-border-hairline rounded-lg">
                {FILTERS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setFilter(item)}
                    className={`min-h-[34px] px-3 py-1 text-xs rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      filter === item
                        ? 'bg-white text-navy-900 font-semibold border border-border-hairline'
                        : 'text-ink-secondary hover:text-navy-900 font-medium'
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {!authReady || loading ? (
          <div className="py-12 space-y-3" aria-busy="true">
            <div className="h-20 bg-surface-canvas rounded-lg animate-pulse" />
            <div className="h-20 bg-surface-canvas rounded-lg animate-pulse" />
          </div>
        ) : !isSignedIn ? (
          <div className="py-12 text-center max-w-md mx-auto">
            <h3 className="text-base font-semibold text-ink-primary">
              Sign in to view your travel requests
            </h3>
            <p className="mt-2 text-sm text-ink-secondary leading-relaxed">
              Your bookings are linked privately to your Google account so you can track operator confirmations from any device.
            </p>
            <button
              type="button"
              onClick={onSignIn}
              disabled={signingIn}
              className="mt-5 min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 bg-navy-900 hover:bg-navy-800 disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              {signingIn ? 'Signing in...' : 'Sign in with Google'}
            </button>
          </div>
        ) : visibleBookings.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-sm font-medium text-ink-primary">
              {bookings.length === 0
                ? 'No booking requests yet.'
                : `No ${filter.toLowerCase()} booking requests.`}
            </p>
            <p className="mt-1.5 text-sm text-ink-muted">
              {bookings.length === 0
                ? 'Use the form above to request a bus, car, or van trip across India and Nepal.'
                : 'Try switching the filter tab to see your other requests.'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-border-hairline mt-2">
            {visibleBookings.map((booking) => (
              <div
                key={booking.id}
                className="py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                    <span className="text-base font-semibold text-ink-primary">
                      {booking.fromCity} → {booking.toCity}
                    </span>
                    <span className="text-ink-muted" aria-hidden="true">·</span>
                    {renderStatus(booking.status)}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-secondary">
                    <span className="font-mono tabular-nums text-navy-900 font-medium">
                      {booking.referenceCode}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{booking.vehicle}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{formatDisplayDate(booking.travelDate)}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {booking.passengers} {booking.passengers === 1 ? 'passenger' : 'passengers'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums font-medium text-ink-primary">
                      {formatInr(booking.estimatedFareInr)}
                    </span>
                    {booking.crossBorder && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-navy-900 font-medium">Cross-border</span>
                      </>
                    )}
                  </div>

                  {booking.notes && (
                    <p className="text-xs text-ink-muted">
                      Your note: {booking.notes}
                    </p>
                  )}

                  {booking.operatorNotes && (
                    <p className="text-xs text-navy-900 font-medium pt-0.5">
                      Operator dispatch note: {booking.operatorNotes}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onViewTicket(booking)}
                    className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-navy-900 bg-white border border-border-hairline hover:bg-navy-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    Summary
                  </button>

                  {booking.status === 'Pending' && (
                    <button
                      type="button"
                      onClick={() => onEdit(booking)}
                      className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-ink-primary bg-white border border-border-hairline hover:bg-navy-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      Edit
                    </button>
                  )}

                  {booking.status !== 'Cancelled' && (
                    confirmCancelId === booking.id ? (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={busyId === booking.id}
                          onClick={() => void handleConfirmCancel(booking.id)}
                          className="min-h-[40px] px-3 py-2 text-xs font-semibold text-white bg-red-700 hover:bg-red-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                        >
                          {busyId === booking.id ? 'Cancelling...' : 'Confirm cancel'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmCancelId(null)}
                          className="min-h-[40px] px-2.5 py-2 text-xs font-medium text-ink-secondary hover:text-ink-primary cursor-pointer"
                        >
                          Keep
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmCancelId(booking.id)}
                        className="min-h-[40px] px-3.5 py-2 text-xs font-medium text-red-700 bg-white border border-border-hairline hover:bg-red-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Cancel
                      </button>
                    )
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
