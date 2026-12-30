import React, { useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Clock,
  Download,
  Lock,
  Search,
  Trash2,
  XCircle,
} from 'lucide-react';
import { formatDisplayDate, formatInr } from '../lib/constants';
import { LIMITS } from '../lib/validation';
import type { BookingRecord, BookingStatus, VehicleType } from '../types/booking';

interface OperatorPanelProps {
  authReady: boolean;
  isSignedIn: boolean;
  userEmail: string | null;
  isAdmin: boolean;
  bookings: BookingRecord[];
  loading: boolean;
  onSignIn: () => void;
  onUpdateBooking: (
    bookingId: string,
    updates: {
      status: BookingStatus;
      operatorNotes: string;
      estimatedFareInr: number;
    },
  ) => Promise<void>;
  onDeleteBooking: (bookingId: string) => Promise<void>;
}

function csvCell(value: string | number | boolean): string {
  const str = String(value);
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export const OperatorPanel: React.FC<OperatorPanelProps> = ({
  authReady,
  isSignedIn,
  userEmail,
  isAdmin,
  bookings,
  loading,
  onSignIn,
  onUpdateBooking,
  onDeleteBooking,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | BookingStatus>('All');
  const [vehicleFilter, setVehicleFilter] = useState<'All' | VehicleType>('All');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [fareDraft, setFareDraft] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const stats = useMemo(() => {
    const total = bookings.length;
    const pending = bookings.filter((b) => b.status === 'Pending').length;
    const confirmed = bookings.filter((b) => b.status === 'Confirmed').length;
    const cancelled = bookings.filter((b) => b.status === 'Cancelled').length;
    return { total, pending, confirmed, cancelled };
  }, [bookings]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return bookings.filter((b) => {
      if (statusFilter !== 'All' && b.status !== statusFilter) return false;
      if (vehicleFilter !== 'All' && b.vehicle !== vehicleFilter) return false;
      if (!q) return true;
      return (
        b.referenceCode.toLowerCase().includes(q) ||
        b.fromCity.toLowerCase().includes(q) ||
        b.toCity.toLowerCase().includes(q) ||
        b.customerName.toLowerCase().includes(q) ||
        b.customerEmail.toLowerCase().includes(q)
      );
    });
  }, [bookings, searchQuery, statusFilter, vehicleFilter]);

  const handleQuickStatus = async (booking: BookingRecord, status: BookingStatus) => {
    setBusyId(booking.id);
    try {
      await onUpdateBooking(booking.id, {
        status,
        operatorNotes: booking.operatorNotes,
        estimatedFareInr: booking.estimatedFareInr,
      });
    } finally {
      setBusyId(null);
    }
  };

  const startEditDispatch = (booking: BookingRecord) => {
    setEditingId(booking.id);
    setNoteDraft(booking.operatorNotes);
    setFareDraft(String(booking.estimatedFareInr));
  };

  const handleSaveDispatch = async (booking: BookingRecord) => {
    const numericFare = Math.max(
      LIMITS.fare.min,
      Math.min(LIMITS.fare.max, Math.round(Number(fareDraft) || 0)),
    );
    setBusyId(booking.id);
    try {
      await onUpdateBooking(booking.id, {
        status: booking.status,
        operatorNotes: noteDraft.trim().slice(0, LIMITS.operatorNotes.max),
        estimatedFareInr: numericFare,
      });
      setEditingId(null);
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setBusyId(id);
    try {
      await onDeleteBooking(id);
      setConfirmDeleteId(null);
    } finally {
      setBusyId(null);
    }
  };

  const handleExportCsv = () => {
    const header = [
      'Reference',
      'Status',
      'Vehicle',
      'From',
      'To',
      'Travel Date',
      'Passengers',
      'Fare (INR)',
      'Traveler',
      'Email',
      'Phone',
      'Cross-Border',
      'Customer Notes',
      'Operator Notes',
    ];
    const rows = filtered.map((b) => [
      b.referenceCode,
      b.status,
      b.vehicle,
      b.fromCity,
      b.toCity,
      b.travelDate,
      b.passengers,
      b.estimatedFareInr,
      b.customerName,
      b.customerEmail,
      b.contactPhone,
      b.crossBorder ? 'Yes' : 'No',
      b.notes,
      b.operatorNotes,
    ]);
    const csv = [header, ...rows].map((row) => row.map(csvCell).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `traveldesk-bookings-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <section id="operator" className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-20">
      <div className="bg-white border border-border-hairline rounded-xl p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-border-hairline">
          <div>
            <p className="text-xs font-semibold tracking-[0.12em] text-amber-brand">
              For the operator
            </p>
            <h2 className="mt-1.5 text-2xl sm:text-[28px] font-semibold tracking-[-0.02em] text-ink-primary">
              Manage booking queue
            </h2>
          </div>

          {isAdmin && bookings.length > 0 && (
            <button
              type="button"
              onClick={handleExportCsv}
              className="min-h-[40px] inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-navy-900 bg-surface-canvas border border-border-hairline hover:bg-navy-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
          )}
        </div>

        {!authReady ? (
          <div className="py-10 h-28 bg-surface-canvas rounded-lg animate-pulse mt-4" />
        ) : !isSignedIn ? (
          <div className="py-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <Lock className="w-5 h-5 text-ink-muted shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-ink-primary">Operator access required</p>
                <p className="text-sm text-ink-secondary mt-1 max-w-xl">
                  Customer booking details are protected by Firestore security rules. Sign in with an authorized operator account to confirm trips, adjust fares, or export requests.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onSignIn}
              className="min-h-[44px] px-5 py-2.5 bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Operator sign in
            </button>
          </div>
        ) : !isAdmin ? (
          <div className="py-8 flex items-start gap-3">
            <Lock className="w-5 h-5 text-ink-muted shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-ink-primary">Restricted dispatch view</p>
              <p className="text-sm text-ink-secondary mt-1 max-w-2xl leading-relaxed">
                Signed in as <span className="font-medium text-ink-primary">{userEmail}</span>. You can manage your own bookings in <strong>My trips</strong> above. To grant operator dispatch access to another team member, add their UID document inside the <span className="font-mono text-xs">/admins</span> collection in Firebase Console.
              </p>
            </div>
          </div>
        ) : loading ? (
          <div className="py-10 space-y-3 mt-2">
            <div className="h-16 bg-surface-canvas rounded-lg animate-pulse" />
            <div className="h-24 bg-surface-canvas rounded-lg animate-pulse" />
          </div>
        ) : (
          <>
            {/* 4-column unboxed KPI strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 py-6 border-b border-border-hairline">
              <div>
                <p className="text-xs text-ink-muted">Total requests</p>
                <p className="mt-1 text-2xl font-semibold font-mono tabular-nums text-ink-primary">
                  {stats.total}
                </p>
              </div>
              <div>
                <p className="text-xs text-ink-muted">Pending review</p>
                <p className="mt-1 text-2xl font-semibold font-mono tabular-nums text-amber-brand">
                  {stats.pending}
                </p>
              </div>
              <div>
                <p className="text-xs text-ink-muted">Confirmed</p>
                <p className="mt-1 text-2xl font-semibold font-mono tabular-nums text-emerald-800">
                  {stats.confirmed}
                </p>
              </div>
              <div>
                <p className="text-xs text-ink-muted">Cancelled</p>
                <p className="mt-1 text-2xl font-semibold font-mono tabular-nums text-ink-secondary">
                  {stats.cancelled}
                </p>
              </div>
            </div>

            {/* Filter controls */}
            <div className="mt-6 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search reference, city, traveler, or email"
                  className="w-full min-h-[42px] pl-10 pr-3.5 py-2 bg-surface-canvas border border-border-hairline rounded-lg text-sm text-ink-primary placeholder:text-ink-muted focus-visible:outline-2 focus-visible:outline-navy-900 focus-visible:bg-white"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Filter by status"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as 'All' | BookingStatus)}
                  className="min-h-[42px] px-3 py-2 bg-white border border-border-hairline rounded-lg text-xs font-medium text-ink-primary focus-visible:outline-2 focus-visible:outline-navy-900 cursor-pointer"
                >
                  <option value="All">All statuses</option>
                  <option value="Pending">Pending</option>
                  <option value="Confirmed">Confirmed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>

                <select
                  aria-label="Filter by vehicle"
                  value={vehicleFilter}
                  onChange={(e) => setVehicleFilter(e.target.value as 'All' | VehicleType)}
                  className="min-h-[42px] px-3 py-2 bg-white border border-border-hairline rounded-lg text-xs font-medium text-ink-primary focus-visible:outline-2 focus-visible:outline-navy-900 cursor-pointer"
                >
                  <option value="All">All vehicles</option>
                  <option value="Bus">Bus</option>
                  <option value="Car">Car</option>
                  <option value="Van">Van</option>
                </select>
              </div>
            </div>

            {filtered.length === 0 ? (
              <div className="py-12 text-center">
                <p className="text-sm text-ink-muted">
                  {bookings.length === 0
                    ? 'No customer requests have arrived yet.'
                    : 'No requests match your current search or filter.'}
                </p>
              </div>
            ) : (
              <div className="divide-y divide-border-hairline mt-4">
                {filtered.map((booking) => {
                  const isEditing = editingId === booking.id;
                  const isBusy = busyId === booking.id;

                  return (
                    <div key={booking.id} className="py-5 space-y-3">
                      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                            <span className="font-mono text-xs font-medium text-navy-900 tabular-nums">
                              {booking.referenceCode}
                            </span>
                            <span className="text-ink-muted" aria-hidden="true">·</span>
                            <span className="text-sm font-semibold text-ink-primary">
                              {booking.fromCity} → {booking.toCity}
                            </span>
                            <span className="text-ink-muted" aria-hidden="true">·</span>
                            {booking.status === 'Confirmed' ? (
                              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Confirmed
                              </span>
                            ) : booking.status === 'Cancelled' ? (
                              <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700">
                                <XCircle className="w-3.5 h-3.5" />
                                Cancelled
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-800">
                                <Clock className="w-3.5 h-3.5" />
                                Pending
                              </span>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-secondary">
                            <span>{booking.vehicle}</span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">{formatDisplayDate(booking.travelDate)}</span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">{booking.passengers} pax</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums font-medium text-ink-primary">
                              {formatInr(booking.estimatedFareInr)}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{booking.customerName}</span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">{booking.contactPhone}</span>
                            <span aria-hidden="true">·</span>
                            <span className="text-ink-muted">{booking.customerEmail}</span>
                          </div>

                          {booking.notes && (
                            <p className="text-xs text-ink-muted">Traveler note: {booking.notes}</p>
                          )}
                          {!isEditing && booking.operatorNotes && (
                            <p className="text-xs text-navy-900 font-medium">
                              Dispatch note: {booking.operatorNotes}
                            </p>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                          {booking.status !== 'Confirmed' && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleQuickStatus(booking, 'Confirmed')}
                              className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                              Confirm
                            </button>
                          )}
                          {booking.status !== 'Pending' && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleQuickStatus(booking, 'Pending')}
                              className="min-h-[38px] px-3 py-1.5 text-xs font-medium text-ink-secondary bg-white border border-border-hairline hover:bg-navy-50 disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
                            >
                              Mark pending
                            </button>
                          )}
                          {booking.status !== 'Cancelled' && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleQuickStatus(booking, 'Cancelled')}
                              className="min-h-[38px] px-3 py-1.5 text-xs font-medium text-red-700 bg-white border border-border-hairline hover:bg-red-50 disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
                            >
                              Cancel
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              isEditing ? setEditingId(null) : startEditDispatch(booking)
                            }
                            className="min-h-[38px] px-3 py-1.5 text-xs font-medium text-navy-900 bg-surface-canvas border border-border-hairline hover:bg-navy-50 rounded-lg transition-colors cursor-pointer"
                          >
                            {isEditing ? 'Close note' : 'Fare & note'}
                          </button>

                          {confirmDeleteId === booking.id ? (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleDelete(booking.id)}
                              className="min-h-[38px] px-3 py-1.5 text-xs font-semibold text-white bg-red-700 hover:bg-red-800 rounded-lg transition-colors cursor-pointer"
                            >
                              Confirm delete
                            </button>
                          ) : (
                            <button
                              type="button"
                              aria-label={`Delete booking ${booking.referenceCode}`}
                              onClick={() => setConfirmDeleteId(booking.id)}
                              className="min-h-[38px] w-[38px] inline-flex items-center justify-center text-ink-muted hover:text-red-700 hover:bg-red-50 border border-border-hairline rounded-lg transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      {isEditing && (
                        <div className="pt-3 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end bg-surface-canvas rounded-lg p-4 border border-border-hairline">
                          <div className="sm:col-span-3">
                            <label className="block text-xs font-semibold text-ink-secondary mb-1">
                              Quoted fare (INR)
                            </label>
                            <input
                              type="number"
                              min={LIMITS.fare.min}
                              max={LIMITS.fare.max}
                              step={50}
                              value={fareDraft}
                              onChange={(e) => setFareDraft(e.target.value)}
                              className="w-full min-h-[40px] px-3 py-1.5 bg-white border border-border-hairline rounded-lg text-sm font-mono tabular-nums"
                            />
                          </div>
                          <div className="sm:col-span-7">
                            <label className="block text-xs font-semibold text-ink-secondary mb-1">
                              Dispatch / pickup note (visible to traveler)
                            </label>
                            <input
                              type="text"
                              maxLength={LIMITS.operatorNotes.max}
                              placeholder="e.g. Pickup at Alambagh Gate 2, driver contact shared 2h prior"
                              value={noteDraft}
                              onChange={(e) => setNoteDraft(e.target.value)}
                              className="w-full min-h-[40px] px-3 py-1.5 bg-white border border-border-hairline rounded-lg text-sm"
                            />
                          </div>
                          <div className="sm:col-span-2 flex justify-end">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleSaveDispatch(booking)}
                              className="min-h-[40px] w-full px-4 py-1.5 text-xs font-semibold text-white bg-navy-900 hover:bg-navy-800 disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
                            >
                              {isBusy ? 'Saving...' : 'Save'}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
};
