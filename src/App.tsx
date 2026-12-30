import React, { useCallback, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type DocumentData,
  type QueryDocumentSnapshot,
} from 'firebase/firestore';
import { BookingForm } from './components/BookingForm';
import { EditBookingModal, ProfileModal, TicketModal } from './components/BookingModals';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FleetSection } from './components/FleetSection';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { MobileAppSection } from './components/MobileAppSection';
import { MobileBottomNav } from './components/MobileBottomNav';
import { MyBookingsSection } from './components/MyBookingsSection';
import { OperatorPanel } from './components/OperatorPanel';
import { PWABanner } from './components/PWABanner';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  estimateFareInr,
  getTodayIso,
  isCrossBorderRoute,
} from './lib/constants';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from './lib/firebase';
import {
  generateDocId,
  generateReferenceCode,
  LIMITS,
  sanitizeDraft,
  validateBookingDraft,
} from './lib/validation';
import type {
  BookingDraft,
  BookingRecord,
  BookingStatus,
  UserProfile,
  VehicleType,
} from './types/booking';

const DRAFT_STORAGE_KEY = 'traveldesk_pending_draft_v1';

function parseBookingDoc(snap: QueryDocumentSnapshot<DocumentData>): BookingRecord {
  const data = snap.data();
  return {
    id: snap.id,
    referenceCode: String(data.referenceCode ?? ''),
    ownerId: String(data.ownerId ?? ''),
    customerName: String(data.customerName ?? ''),
    customerEmail: String(data.customerEmail ?? ''),
    contactPhone: String(data.contactPhone ?? ''),
    vehicle: (['Bus', 'Car', 'Van'].includes(data.vehicle) ? data.vehicle : 'Bus') as VehicleType,
    fromCity: String(data.fromCity ?? ''),
    toCity: String(data.toCity ?? ''),
    travelDate: String(data.travelDate ?? ''),
    passengers: Number(data.passengers ?? 1),
    crossBorder: Boolean(data.crossBorder),
    estimatedFareInr: Number(data.estimatedFareInr ?? 0),
    notes: String(data.notes ?? ''),
    operatorNotes: String(data.operatorNotes ?? ''),
    status: (['Pending', 'Confirmed', 'Cancelled'].includes(data.status)
      ? data.status
      : 'Pending') as BookingStatus,
    createdAt: data.createdAt ?? null,
    updatedAt: data.updatedAt ?? null,
  };
}

function sortByNewest(records: BookingRecord[]): BookingRecord[] {
  return [...records].sort((a, b) => {
    const aMs = a.createdAt ? a.createdAt.toMillis() : 0;
    const bMs = b.createdAt ? b.createdAt.toMillis() : 0;
    return bMs - aMs;
  });
}

function loadInitialDraft(): BookingDraft {
  try {
    const raw = sessionStorage.getItem(DRAFT_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<BookingDraft>;
      return {
        vehicle: (['Bus', 'Car', 'Van'].includes(String(parsed.vehicle))
          ? parsed.vehicle
          : 'Bus') as VehicleType,
        fromCity: String(parsed.fromCity ?? ''),
        toCity: String(parsed.toCity ?? ''),
        travelDate: String(parsed.travelDate || getTodayIso()),
        passengers: Math.max(1, Math.min(50, Math.round(Number(parsed.passengers) || 1))),
        customerName: String(parsed.customerName ?? ''),
        contactPhone: String(parsed.contactPhone ?? ''),
        notes: String(parsed.notes ?? ''),
      };
    }
  } catch {
    // ignore storage errors
  }
  return {
    vehicle: 'Bus',
    fromCity: '',
    toCity: '',
    travelDate: getTodayIso(),
    passengers: 1,
    customerName: '',
    contactPhone: '',
    notes: '',
  };
}

function TravelDeskWorkspace() {
  const isOnline = useOnlineStatus();

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  const [draft, setDraft] = useState<BookingDraft>(loadInitialDraft);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [myBookings, setMyBookings] = useState<BookingRecord[]>([]);
  const [myBookingsLoading, setMyBookingsLoading] = useState(false);

  const [adminBookings, setAdminBookings] = useState<BookingRecord[]>([]);
  const [adminBookingsLoading, setAdminBookingsLoading] = useState(false);

  const [editingBooking, setEditingBooking] = useState<BookingRecord | null>(null);
  const [ticketBooking, setTicketBooking] = useState<BookingRecord | null>(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('book');
  const [fatalError, setFatalError] = useState<Error | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  if (fatalError) {
    throw fatalError;
  }

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((curr) => (curr === message ? null : curr));
    }, 3600);
  }, []);

  // Track active section for mobile bottom nav highlight
  useEffect(() => {
    const sections = ['book', 'fleet', 'my-bookings', 'operator'];
    const handleScroll = () => {
      const scrollMid = window.scrollY + window.innerHeight * 0.35;
      for (let i = sections.length - 1; i >= 0; i--) {
        const el = document.getElementById(sections[i]);
        if (el && el.offsetTop <= scrollMid) {
          setActiveSection(sections[i]);
          return;
        }
      }
      setActiveSection('book');
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Auth listener + profile sync + RBAC operator check
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (!currentUser) {
        setIsAdmin(false);
        setProfile(null);
        setMyBookings([]);
        setAdminBookings([]);
        setAuthReady(true);
        return;
      }

      // Check operator access (bootstrapped verified email or /admins/{uid})
      let operatorAccess =
        currentUser.emailVerified === true && currentUser.email === BOOTSTRAPPED_ADMIN_EMAIL;
      if (!operatorAccess && currentUser.emailVerified) {
        try {
          const adminSnap = await getDoc(doc(db, 'admins', currentUser.uid));
          operatorAccess = adminSnap.exists();
        } catch {
          operatorAccess = false;
        }
      }
      setIsAdmin(operatorAccess);

      // Sync private customer profile
      const userPath = `users/${currentUser.uid}`;
      try {
        const userRef = doc(db, 'users', currentUser.uid);
        const snap = await getDoc(userRef);
        if (snap.exists()) {
          const data = snap.data() as UserProfile;
          setProfile(data);
          setDraft((prev) => ({
            ...prev,
            customerName: prev.customerName || data.displayName || currentUser.displayName || '',
            contactPhone: prev.contactPhone || data.phone || '',
          }));
        } else if (currentUser.emailVerified && currentUser.email) {
          const cleanName = (currentUser.displayName || currentUser.email.split('@')[0] || 'Traveler')
            .trim()
            .slice(0, LIMITS.customerName.max);
          await setDoc(userRef, {
            uid: currentUser.uid,
            displayName: cleanName,
            email: currentUser.email.slice(0, LIMITS.email.max),
            phone: '',
            role: 'customer',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          setDraft((prev) => ({
            ...prev,
            customerName: prev.customerName || cleanName,
          }));
        }
      } catch (err) {
        try {
          handleFirestoreError(err, OperationType.GET, userPath);
        } catch (wrapped) {
          console.error(wrapped);
        }
      } finally {
        setAuthReady(true);
      }
    });

    return unsubscribe;
  }, []);

  // Customer bookings real-time subscription (strictly owner-scoped)
  const uid = user?.uid ?? null;
  useEffect(() => {
    if (!authReady || !uid) return;
    setMyBookingsLoading(true);
    const bookingsQuery = query(
      collection(db, 'bookings'),
      where('ownerId', '==', uid),
      limit(50),
    );
    const unsubscribe = onSnapshot(
      bookingsQuery,
      (snapshot) => {
        setMyBookings(sortByNewest(snapshot.docs.map(parseBookingDoc)));
        setMyBookingsLoading(false);
      },
      (err) => {
        setMyBookingsLoading(false);
        try {
          handleFirestoreError(err, OperationType.LIST, 'bookings');
        } catch (wrapped) {
          setFatalError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
        }
      },
    );
    return unsubscribe;
  }, [authReady, uid]);

  // Operator queue real-time subscription (strictly gated on verified isAdmin)
  useEffect(() => {
    if (!authReady || !uid || !isAdmin) {
      setAdminBookings([]);
      setAdminBookingsLoading(false);
      return;
    }
    setAdminBookingsLoading(true);
    const adminQuery = query(collection(db, 'bookings'), limit(50));
    const unsubscribe = onSnapshot(
      adminQuery,
      (snapshot) => {
        setAdminBookings(sortByNewest(snapshot.docs.map(parseBookingDoc)));
        setAdminBookingsLoading(false);
      },
      (err) => {
        setAdminBookingsLoading(false);
        try {
          handleFirestoreError(err, OperationType.LIST, 'bookings');
        } catch (wrapped) {
          setFatalError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
        }
      },
    );
    return unsubscribe;
  }, [authReady, uid, isAdmin]);

  const handleSignIn = async () => {
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
      showToast('Signed in to TravelDesk.');
    } catch (err) {
      const code = (err as { code?: string })?.code;
      if (code !== 'auth/popup-closed-by-user' && code !== 'auth/cancelled-popup-request') {
        showToast('Sign-in could not be completed. Please try again.');
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    showToast('Signed out.');
  };

  const handleSelectVehicle = (vehicle: VehicleType) => {
    setDraft((prev) => ({ ...prev, vehicle }));
    const el = document.getElementById('book');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSubmitBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const validationError = validateBookingDraft(draft);
    if (validationError) {
      setFormError(validationError);
      return;
    }

    if (!user || !user.email) {
      try {
        sessionStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
      } catch {
        // ignore storage errors
      }
      showToast('Sign in with Google to submit and track your booking request.');
      await handleSignIn();
      return;
    }

    if (!user.emailVerified) {
      setFormError('Your account email must be verified before submitting a booking.');
      return;
    }

    const clean = sanitizeDraft(draft);
    const crossBorder = isCrossBorderRoute(clean.fromCity, clean.toCity);
    const fareInr = Math.round(
      estimateFareInr(clean.vehicle, clean.fromCity, clean.toCity, clean.passengers),
    );
    const docId = generateDocId('bk');
    const referenceCode = generateReferenceCode();
    const docPath = `bookings/${docId}`;

    setSubmitting(true);
    try {
      await setDoc(doc(db, 'bookings', docId), {
        referenceCode,
        ownerId: user.uid,
        customerName: clean.customerName,
        customerEmail: user.email.slice(0, LIMITS.email.max),
        contactPhone: clean.contactPhone,
        vehicle: clean.vehicle,
        fromCity: clean.fromCity,
        toCity: clean.toCity,
        travelDate: clean.travelDate,
        passengers: Math.round(clean.passengers),
        crossBorder,
        estimatedFareInr: Math.max(0, Math.min(LIMITS.fare.max, fareInr)),
        notes: clean.notes,
        operatorNotes: '',
        status: 'Pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      try {
        sessionStorage.removeItem(DRAFT_STORAGE_KEY);
      } catch {
        // ignore
      }

      setDraft((prev) => ({
        ...prev,
        fromCity: '',
        toCity: '',
        notes: '',
        passengers: 1,
      }));

      showToast(`Booking request ${referenceCode} saved.`);
      const listEl = document.getElementById('my-bookings');
      if (listEl) listEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, docPath);
      } catch (wrapped) {
        setFormError('Could not save your booking request. Please check your details and try again.');
        console.error(wrapped);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditCustomerBooking = async (
    bookingId: string,
    payload: {
      vehicle: VehicleType;
      fromCity: string;
      toCity: string;
      travelDate: string;
      passengers: number;
      crossBorder: boolean;
      estimatedFareInr: number;
      contactPhone: string;
      notes: string;
    },
  ) => {
    const docPath = `bookings/${bookingId}`;
    try {
      await updateDoc(doc(db, 'bookings', bookingId), {
        vehicle: payload.vehicle,
        fromCity: payload.fromCity,
        toCity: payload.toCity,
        travelDate: payload.travelDate,
        passengers: Math.round(payload.passengers),
        crossBorder: payload.crossBorder,
        estimatedFareInr: Math.max(0, Math.min(LIMITS.fare.max, Math.round(payload.estimatedFareInr))),
        contactPhone: payload.contactPhone,
        notes: payload.notes,
        updatedAt: serverTimestamp(),
      });
      showToast('Booking request updated.');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, docPath);
    }
  };

  const handleCancelCustomerBooking = async (bookingId: string) => {
    const docPath = `bookings/${bookingId}`;
    try {
      await updateDoc(doc(db, 'bookings', bookingId), {
        status: 'Cancelled',
        updatedAt: serverTimestamp(),
      });
      showToast('Booking cancelled.');
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.UPDATE, docPath);
      } catch (wrapped) {
        setFatalError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  };

  const handleOperatorUpdate = async (
    bookingId: string,
    updates: {
      status: BookingStatus;
      operatorNotes: string;
      estimatedFareInr: number;
    },
  ) => {
    const docPath = `bookings/${bookingId}`;
    try {
      await updateDoc(doc(db, 'bookings', bookingId), {
        status: updates.status,
        operatorNotes: updates.operatorNotes.slice(0, LIMITS.operatorNotes.max),
        estimatedFareInr: Math.max(0, Math.min(LIMITS.fare.max, Math.round(updates.estimatedFareInr))),
        updatedAt: serverTimestamp(),
      });
      showToast(`Request marked ${updates.status}.`);
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.UPDATE, docPath);
      } catch (wrapped) {
        setFatalError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  };

  const handleOperatorDelete = async (bookingId: string) => {
    const docPath = `bookings/${bookingId}`;
    try {
      await deleteDoc(doc(db, 'bookings', bookingId));
      showToast('Booking deleted.');
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.DELETE, docPath);
      } catch (wrapped) {
        setFatalError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  };

  const handleSaveProfile = async (displayName: string, phone: string) => {
    if (!user) return;
    const docPath = `users/${user.uid}`;
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        displayName,
        phone,
        updatedAt: serverTimestamp(),
      });
      setProfile((prev) =>
        prev ? { ...prev, displayName, phone } : null,
      );
      setDraft((prev) => ({
        ...prev,
        customerName: displayName,
        contactPhone: phone || prev.contactPhone,
      }));
      showToast('Contact profile saved.');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, docPath);
    }
  };

  return (
    <div className="min-h-screen bg-surface-canvas text-ink-primary flex flex-col">
      <Header
        user={user}
        authReady={authReady}
        isAdmin={isAdmin}
        signingIn={signingIn}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
        onOpenProfile={() => setProfileOpen(true)}
      />

      <main className="flex-1 pb-16 md:pb-0">
        <HeroSection />
        <BookingForm
          draft={draft}
          onChange={setDraft}
          onSubmit={handleSubmitBooking}
          submitting={submitting}
          error={formError}
          isSignedIn={Boolean(user)}
          isOnline={isOnline}
        />
        <FleetSection
          selectedVehicle={draft.vehicle}
          onSelectVehicle={handleSelectVehicle}
        />
        <MyBookingsSection
          bookings={myBookings}
          loading={myBookingsLoading}
          isSignedIn={Boolean(user)}
          authReady={authReady}
          signingIn={signingIn}
          onSignIn={handleSignIn}
          onEdit={(booking) => setEditingBooking(booking)}
          onCancel={handleCancelCustomerBooking}
          onViewTicket={(booking) => setTicketBooking(booking)}
        />
        <OperatorPanel
          authReady={authReady}
          isSignedIn={Boolean(user)}
          userEmail={user?.email ?? null}
          isAdmin={isAdmin}
          bookings={adminBookings}
          loading={adminBookingsLoading}
          onSignIn={handleSignIn}
          onUpdateBooking={handleOperatorUpdate}
          onDeleteBooking={handleOperatorDelete}
        />
        <MobileAppSection />
      </main>

      <footer className="border-t border-border-hairline bg-white mb-14 md:mb-0">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-ink-muted">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-bold text-sm text-navy-900">TravelDesk</span>
            <span aria-hidden="true">·</span>
            <span>Cross-border bus, car &amp; van booking for India and Nepal.</span>
          </div>
          <div className="flex items-center gap-5">
            <a href="#book" className="hover:text-navy-900 transition-colors">
              Book a ride
            </a>
            <a href="#fleet" className="hover:text-navy-900 transition-colors">
              Fleet
            </a>
            <a href="#my-bookings" className="hover:text-navy-900 transition-colors">
              My trips
            </a>
            <a href="#get-app" className="hover:text-navy-900 transition-colors">
              Get app
            </a>
          </div>
        </div>
      </footer>

      <MobileBottomNav activeSection={activeSection} />
      <PWABanner />

      <EditBookingModal
        booking={editingBooking}
        onClose={() => setEditingBooking(null)}
        onSave={handleEditCustomerBooking}
      />

      <TicketModal
        booking={ticketBooking}
        onClose={() => setTicketBooking(null)}
      />

      <ProfileModal
        open={profileOpen}
        profile={profile}
        fallbackName={user?.displayName || ''}
        email={user?.email || ''}
        onClose={() => setProfileOpen(false)}
        onSave={handleSaveProfile}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-16 md:bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 bg-navy-950 text-white text-xs font-medium rounded-lg shadow-lg max-w-[90vw] text-center"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <TravelDeskWorkspace />
    </ErrorBoundary>
  );
}
