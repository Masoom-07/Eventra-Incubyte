import React, { useEffect, useMemo, useState } from 'react';

import {
  CheckCircle2,
  ChevronRight,
  CreditCard,
  LogIn,
  LogOut,
  PenLine,
  ReceiptText,
  ShieldCheck,
  Star,
  Ticket,
  Trash2,
} from 'lucide-react';
import { AuthUser, BookingItem, EventCategory, EventItem } from '../types';
import { formatINR } from '../utils/formatCurrency';
import { EventImage } from './EventImage';

type ProfileSection = 'bookings' | 'payments' | 'reviews' | 'privacy';

interface UserReview {
  id: string;
  eventId: string;
  eventTitle: string;
  eventVenue: string;
  rating: number;
  comment: string;
  createdAt: string;
}

const BOOKING_CATEGORY_FILTERS: Array<'All' | EventCategory> = [
  'All',
  'Concerts',
  'Sports',
  'Technology',
  'Theatre',
  'Conferences',
];

interface MyBookingsPageProps {
  user: AuthUser | null;
  bookings: BookingItem[];
  events: EventItem[];
  loading: boolean;
  onOpenAuth: (mode: 'login' | 'signup') => void;
  onExploreEvents: () => void;
  onViewTicket: (booking: BookingItem) => void;
  onSignOut: () => void;
  lastCancelledNotice?: string | null;
  onDismissCancelledNotice?: () => void;
}

export const MyBookingsPage: React.FC<MyBookingsPageProps> = ({
  user,
  bookings,
  events,
  loading,
  onOpenAuth,
  onExploreEvents,
  onViewTicket,
  onSignOut,
  lastCancelledNotice,
  onDismissCancelledNotice,
}) => {
  const [activeSection, setActiveSection] =
    useState<ProfileSection>('bookings');
  const [categoryFilter, setCategoryFilter] = useState<'All' | EventCategory>(
    'All'
  );

  // Per-user local reviews preference
  const [reviews, setReviews] = useState<UserReview[]>([]);
  const [selectedReviewEventId, setSelectedReviewEventId] = useState<string>(
    ''
  );
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewComment, setReviewComment] = useState<string>('');
  const [reviewFeedback, setReviewFeedback] = useState<string | null>(null);

  // Active confirmed bookings only — cancelled tickets disappear immediately from All bookings
  const activeBookings = useMemo(
    () => bookings.filter((b) => b.status === 'confirmed'),
    [bookings]
  );

  const filteredBookings = useMemo(() => {
    if (categoryFilter === 'All') return activeBookings;
    return activeBookings.filter(
      (b) => b.eventCategory.toLowerCase() === categoryFilter.toLowerCase()
    );
  }, [activeBookings, categoryFilter]);

  const reviewableEvents = useMemo(() => {
    const map = new Map<string, { id: string; title: string; venue: string }>();
    activeBookings.forEach((b) => {
      map.set(b.eventId, {
        id: b.eventId,
        title: b.eventName,
        venue: b.eventVenue,
      });
    });
    events.forEach((e) => {
      if (!map.has(e.id)) {
        map.set(e.id, { id: e.id, title: e.name, venue: e.venue });
      }
    });
    return Array.from(map.values());
  }, [activeBookings, events]);

  useEffect(() => {
    if (!selectedReviewEventId && reviewableEvents.length > 0) {
      setSelectedReviewEventId(reviewableEvents[0].id);
    }
  }, [reviewableEvents, selectedReviewEventId]);

  useEffect(() => {
    if (!user) {
      setReviews([]);
      return;
    }
    try {
      const raw = localStorage.getItem(`eventra_reviews_${user.id}`);
      if (raw) {
        const parsed = JSON.parse(raw) as UserReview[];
        if (Array.isArray(parsed)) {
          setReviews(parsed);
        }
      } else {
        setReviews([]);
      }
    } catch {
      setReviews([]);
    }
  }, [user]);

  const persistReviews = (next: UserReview[]) => {
    setReviews(next);
    if (user) {
      try {
        localStorage.setItem(
          `eventra_reviews_${user.id}`,
          JSON.stringify(next)
        );
      } catch {
        // Ignore storage quota errors
      }
    }
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    setReviewFeedback(null);
    const trimmed = reviewComment.trim();
    if (!selectedReviewEventId || trimmed.length < 5) {
      setReviewFeedback(
        'Please select an event and write at least 5 characters for your review.'
      );
      return;
    }
    const target = reviewableEvents.find((ev) => ev.id === selectedReviewEventId);
    if (!target) return;

    const entry: UserReview = {
      id: `rev_${Date.now()}`,
      eventId: target.id,
      eventTitle: target.title,
      eventVenue: target.venue,
      rating: reviewRating,
      comment: trimmed,
      createdAt: new Date().toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
    };
    persistReviews([entry, ...reviews]);
    setReviewComment('');
    setReviewRating(5);
    setReviewFeedback('Review saved to your profile.');
  };

  const handleDeleteReview = (id: string) => {
    persistReviews(reviews.filter((r) => r.id !== id));
  };

  const totalSpentConfirmed = useMemo(
    () => activeBookings.reduce((sum, b) => sum + b.totalPrice, 0),
    [activeBookings]
  );

  if (!user) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16">
        <div className="bg-surface-container-lowest rounded-2xl border border-outline p-10 text-center flex flex-col items-center gap-4 shadow-sm">
          <span className="w-14 h-14 rounded-full bg-surface-container-low flex items-center justify-center text-primary">
            <Ticket className="w-7 h-7" aria-hidden="true" />
          </span>
          <h1 className="font-display text-2xl font-bold text-on-surface">
            Sign in to view your profile &amp; bookings
          </h1>
          <p className="font-body text-sm text-on-surface-variant max-w-md">
            Access your confirmed e-tickets, payment receipts, event reviews,
            and reservation controls across India.
          </p>
          <button
            type="button"
            onClick={() => onOpenAuth('login')}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-primary text-on-primary hover:bg-primary-hover font-headline text-sm font-semibold transition-colors cursor-pointer"
          >
            <LogIn className="w-4 h-4" aria-hidden="true" />
            <span>Sign In</span>
          </button>
        </div>
      </div>
    );
  }

  const displayInitial = (user.name || user.email || 'U')
    .charAt(0)
    .toUpperCase();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Profile Sidebar */}
        <aside className="lg:col-span-4 bg-surface-container-low/80 border border-outline rounded-2xl p-5 space-y-5">
          {/* User Identity Header */}
          <div className="flex items-center gap-3.5 px-1">
            <div className="w-14 h-14 rounded-full bg-primary-container border border-primary/20 text-primary font-display text-xl font-bold flex items-center justify-center shrink-0">
              <span>{displayInitial}</span>
            </div>
            <div className="min-w-0">
              <h2 className="font-headline text-base font-bold text-on-surface truncate">
                {user.name || 'Eventra Member'}
              </h2>
              <p className="font-body text-xs text-on-surface-variant truncate">
                {user.email}
              </p>
            </div>
          </div>

          {/* Payments Section */}
          <div className="space-y-2">
            <p className="font-headline text-sm font-semibold text-on-surface px-1">
              Payments
            </p>
            <div className="bg-surface-container-lowest rounded-xl border border-outline overflow-hidden divide-y divide-outline-variant">
              <button
                type="button"
                onClick={() => setActiveSection('bookings')}
                className={`w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                  activeSection === 'bookings'
                    ? 'bg-primary-container/50 text-primary'
                    : 'text-on-surface hover:bg-surface-container-low'
                }`}
              >
                <span className="inline-flex items-center gap-3 font-headline text-sm font-semibold">
                  <ReceiptText className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Bookings</span>
                </span>
                <ChevronRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => setActiveSection('payments')}
                className={`w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                  activeSection === 'payments'
                    ? 'bg-primary-container/50 text-primary'
                    : 'text-on-surface hover:bg-surface-container-low'
                }`}
              >
                <span className="inline-flex items-center gap-3 font-headline text-sm font-semibold">
                  <CreditCard className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Payment History</span>
                </span>
                <ChevronRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Manage Section */}
          <div className="space-y-2">
            <p className="font-headline text-sm font-semibold text-on-surface px-1">
              Manage
            </p>
            <div className="bg-surface-container-lowest rounded-xl border border-outline overflow-hidden">
              <button
                type="button"
                onClick={() => setActiveSection('reviews')}
                className={`w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                  activeSection === 'reviews'
                    ? 'bg-primary-container/50 text-primary'
                    : 'text-on-surface hover:bg-surface-container-low'
                }`}
              >
                <span className="inline-flex items-center gap-3 font-headline text-sm font-semibold">
                  <PenLine className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Your reviews</span>
                </span>
                <ChevronRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* More Section */}
          <div className="space-y-2">
            <p className="font-headline text-sm font-semibold text-on-surface px-1">
              More
            </p>
            <div className="bg-surface-container-lowest rounded-xl border border-outline overflow-hidden divide-y divide-outline-variant">
              <button
                type="button"
                onClick={() => setActiveSection('privacy')}
                className={`w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                  activeSection === 'privacy'
                    ? 'bg-primary-container/50 text-primary'
                    : 'text-on-surface hover:bg-surface-container-low'
                }`}
              >
                <span className="inline-flex items-center gap-3 font-headline text-sm font-semibold">
                  <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Privacy Policy</span>
                </span>
                <ChevronRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onSignOut}
                className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left text-on-surface hover:bg-error/30 hover:text-on-error transition-colors cursor-pointer"
              >
                <span className="inline-flex items-center gap-3 font-headline text-sm font-semibold">
                  <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Logout</span>
                </span>
                <ChevronRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
            </div>
          </div>
        </aside>

        {/* Right Content Area */}
        <section className="lg:col-span-8 space-y-6">
          {lastCancelledNotice && (
            <div
              role="status"
              className="p-4 rounded-xl bg-success text-on-success text-sm font-body flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{lastCancelledNotice}</span>
              </div>
              {onDismissCancelledNotice && (
                <button
                  type="button"
                  onClick={onDismissCancelledNotice}
                  className="font-headline text-xs font-semibold underline cursor-pointer shrink-0"
                >
                  Dismiss
                </button>
              )}
            </div>
          )}

          {/* ALL BOOKINGS VIEW */}
          {activeSection === 'bookings' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-on-surface tracking-tight">
                  All bookings
                </h1>
                <span className="font-headline text-xs font-semibold text-on-surface-variant tabular-nums">
                  {activeBookings.length}{' '}
                  {activeBookings.length === 1
                    ? 'Active Ticket'
                    : 'Active Tickets'}
                </span>
              </div>

              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {BOOKING_CATEGORY_FILTERS.map((cat) => {
                  const selected = categoryFilter === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategoryFilter(cat)}
                      className={`px-4 py-2 rounded-full border font-headline text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        selected
                          ? 'bg-primary-container/60 border-primary text-primary'
                          : 'bg-surface-container-lowest border-outline text-on-surface hover:border-primary/40'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>

              {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[1, 2].map((n) => (
                    <div
                      key={n}
                      className="h-44 rounded-2xl bg-surface-container-lowest border border-outline animate-pulse"
                    />
                  ))}
                </div>
              ) : filteredBookings.length === 0 ? (
                <div className="bg-surface-container-lowest rounded-2xl border border-outline p-10 text-center flex flex-col items-center gap-3">
                  <span className="w-12 h-12 rounded-full bg-surface-container-low flex items-center justify-center text-primary">
                    <Ticket className="w-6 h-6" aria-hidden="true" />
                  </span>
                  <h2 className="font-title text-lg font-semibold text-on-surface">
                    {categoryFilter === 'All'
                      ? 'No active bookings yet'
                      : `No active ${categoryFilter} bookings`}
                  </h2>
                  <p className="font-body text-sm text-on-surface-variant max-w-md">
                    {categoryFilter === 'All'
                      ? 'Explore upcoming concerts, championship matches, and conferences across India to reserve your digital pass.'
                      : 'Try switching back to All or explore more live events.'}
                  </p>
                  <button
                    type="button"
                    onClick={
                      categoryFilter === 'All'
                        ? onExploreEvents
                        : () => setCategoryFilter('All')
                    }
                    className="mt-1 inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-primary text-on-primary hover:bg-primary-hover font-headline text-sm font-semibold transition-colors cursor-pointer"
                  >
                    {categoryFilter === 'All'
                      ? 'Explore Events'
                      : 'Show All Bookings'}
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredBookings.map((booking) => (
                    <article
                      key={booking.id}
                      className="bg-surface-container-lowest rounded-2xl border border-outline shadow-sm overflow-hidden flex flex-col justify-between"
                    >
                      <div className="p-4 flex items-start gap-4">
                        <div className="w-24 h-28 rounded-xl overflow-hidden shrink-0 bg-surface-container-low border border-outline-variant">
                          <EventImage
                            src={booking.eventImageUrl}
                            alt={booking.eventName}
                            category={booking.eventCategory}
                          />
                        </div>

                        <div className="min-w-0 flex-1 space-y-1">
                          <p className="font-body text-xs text-on-surface-variant">
                            {booking.eventDateLabel}
                          </p>
                          <h2 className="font-headline text-base font-bold text-on-surface leading-snug line-clamp-2">
                            {booking.eventName}
                          </h2>
                          <p className="font-body text-xs text-on-surface-variant line-clamp-2">
                            {booking.eventVenue}
                          </p>
                          <p className="font-headline text-xs font-semibold text-on-surface pt-1 tabular-nums">
                            {booking.tickets}{' '}
                            {booking.tickets === 1 ? 'ticket' : 'tickets'} ·{' '}
                            {formatINR(booking.totalPrice)}
                          </p>
                        </div>
                      </div>

                      <div className="px-4 py-3 bg-surface/70 border-t border-outline-variant flex items-center justify-between gap-3">
                        <span className="font-headline text-xs font-semibold text-on-success">
                          Booked
                        </span>
                        <button
                          type="button"
                          onClick={() => onViewTicket(booking)}
                          className="inline-flex items-center gap-0.5 font-headline text-xs font-semibold text-on-surface hover:text-primary transition-colors cursor-pointer"
                        >
                          <span>View details</span>
                          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* PAYMENT HISTORY VIEW */}
          {activeSection === 'payments' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold text-on-surface tracking-tight">
                    Payment History
                  </h1>
                  <p className="font-body text-sm text-on-surface-variant mt-1">
                    Receipts and booking records for all ticket orders in INR.
                  </p>
                </div>
                <div className="bg-surface-container-lowest border border-outline rounded-xl px-4 py-2.5 text-right">
                  <span className="font-label text-xs text-muted-grey block">
                    Active Total
                  </span>
                  <span className="font-headline text-base font-bold text-primary tabular-nums">
                    {formatINR(totalSpentConfirmed)}
                  </span>
                </div>
              </div>

              {bookings.length === 0 ? (
                <div className="bg-surface-container-lowest rounded-2xl border border-outline p-10 text-center space-y-3">
                  <p className="font-title text-lg font-semibold text-on-surface">
                    No payment receipts yet
                  </p>
                  <p className="font-body text-sm text-on-surface-variant">
                    Completed ticket reservations and cancellations will appear here.
                  </p>
                </div>
              ) : (
                <div className="bg-surface-container-lowest rounded-2xl border border-outline divide-y divide-outline-variant overflow-hidden">
                  {bookings.map((b) => (
                    <div
                      key={b.id}
                      className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-primary">
                            {b.confirmationCode}
                          </span>
                          <span className="font-mono text-[11px] text-muted-grey">
                            {b.eventCode}
                          </span>
                          <span
                            className={`font-label text-xs font-semibold px-2 py-0.5 rounded-full ${
                              b.status === 'confirmed'
                                ? 'bg-success text-on-success'
                                : 'bg-error text-on-error'
                            }`}
                          >
                            {b.status === 'confirmed'
                              ? 'Confirmed'
                              : 'Cancelled'}
                          </span>
                        </div>
                        <h3 className="font-headline text-sm font-bold text-on-surface">
                          {b.eventName}
                        </h3>
                        <p className="font-body text-xs text-on-surface-variant">
                          {b.tickets} × {formatINR(b.unitPrice)} · Booked{' '}
                          {new Date(b.bookedAt).toLocaleString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                            hour: 'numeric',
                            minute: '2-digit',
                          })}
                        </p>
                      </div>

                      <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                        <span className="font-headline text-base font-bold text-on-surface tabular-nums">
                          {formatINR(b.totalPrice)}
                        </span>
                        {b.status === 'confirmed' && (
                          <button
                            type="button"
                            onClick={() => onViewTicket(b)}
                            className="font-headline text-xs font-semibold text-primary hover:underline cursor-pointer"
                          >
                            View E-Ticket ›
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* YOUR REVIEWS VIEW */}
          {activeSection === 'reviews' && (
            <div className="space-y-6">
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-on-surface tracking-tight">
                  Your reviews
                </h1>
                <p className="font-body text-sm text-on-surface-variant mt-1">
                  Rate and review live experiences you have attended or explored.
                </p>
              </div>

              <form
                onSubmit={handleSubmitReview}
                className="bg-surface-container-lowest rounded-2xl border border-outline p-5 space-y-4 shadow-sm"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="review-event-select"
                      className="block font-label text-xs font-semibold text-on-surface-variant mb-1.5"
                    >
                      Event
                    </label>
                    <select
                      id="review-event-select"
                      value={selectedReviewEventId}
                      onChange={(e) => setSelectedReviewEventId(e.target.value)}
                      className="w-full h-11 px-3 rounded-xl bg-surface border border-outline font-body text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                    >
                      {reviewableEvents.map((ev) => (
                        <option key={ev.id} value={ev.id}>
                          {ev.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <span className="block font-label text-xs font-semibold text-on-surface-variant mb-1.5">
                      Rating
                    </span>
                    <div className="flex items-center gap-1.5 h-11">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setReviewRating(star)}
                          aria-label={`Rate ${star} stars`}
                          className="p-1.5 rounded-lg hover:bg-surface-container-low cursor-pointer"
                        >
                          <Star
                            className={`w-5 h-5 ${
                              star <= reviewRating
                                ? 'fill-champagne-gold text-champagne-gold'
                                : 'text-outline'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="review-comment"
                    className="block font-label text-xs font-semibold text-on-surface-variant mb-1.5"
                  >
                    Your Review
                  </label>
                  <textarea
                    id="review-comment"
                    rows={3}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Share thoughts on the venue acoustics, seating, and overall atmosphere..."
                    className="w-full p-3 rounded-xl bg-surface border border-outline font-body text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                {reviewFeedback && (
                  <p className="font-body text-xs text-primary font-semibold">
                    {reviewFeedback}
                  </p>
                )}

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-primary text-on-primary hover:bg-primary-hover font-headline text-sm font-semibold transition-colors cursor-pointer"
                  >
                    Post Review
                  </button>
                </div>
              </form>

              {reviews.length === 0 ? (
                <div className="bg-surface-container-lowest rounded-2xl border border-outline p-8 text-center">
                  <p className="font-body text-sm text-on-surface-variant">
                    You have not written any reviews yet.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {reviews.map((rev) => (
                    <article
                      key={rev.id}
                      className="bg-surface-container-lowest rounded-2xl border border-outline p-5 space-y-2"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="font-headline text-base font-bold text-on-surface">
                            {rev.eventTitle}
                          </h3>
                          <p className="font-body text-xs text-on-surface-variant">
                            {rev.eventVenue} · {rev.createdAt}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteReview(rev.id)}
                          aria-label={`Delete review for ${rev.eventTitle}`}
                          className="p-2 rounded-lg text-on-surface-variant hover:text-on-error hover:bg-error/30 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`w-4 h-4 ${
                              s <= rev.rating
                                ? 'fill-champagne-gold text-champagne-gold'
                                : 'text-outline'
                            }`}
                          />
                        ))}
                      </div>
                      <p className="font-body text-sm text-on-surface leading-relaxed">
                        {rev.comment}
                      </p>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* PRIVACY POLICY VIEW */}
          {activeSection === 'privacy' && (
            <div className="space-y-5">
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-on-surface tracking-tight">
                Privacy Policy
              </h1>
              <div className="bg-surface-container-lowest rounded-2xl border border-outline p-6 sm:p-8 space-y-5 font-body text-sm text-on-surface-variant leading-relaxed">
                <div className="space-y-1.5">
                  <h2 className="font-headline text-base font-bold text-on-surface">
                    1. Account &amp; Token Security
                  </h2>
                  <p>
                    EVENTRA India Ticketing secures every session using signed
                    JWT Bearer tokens held strictly in memory and encrypted
                    password hashes stored in MongoDB.
                  </p>
                </div>
                <div className="space-y-1.5">
                  <h2 className="font-headline text-base font-bold text-on-surface">
                    2. Ticketing &amp; Seat Releases
                  </h2>
                  <p>
                    All bookings are recorded atomically in INR (₹) with the
                    exact unit ticket price multiplied by ticket count. When you
                    cancel an active booking before an event begins, your seats
                    are immediately restored to live availability.
                  </p>
                </div>
                <div className="space-y-1.5">
                  <h2 className="font-headline text-base font-bold text-on-surface">
                    3. Data Isolation
                  </h2>
                  <p>
                    Your bookings and cancellation controls are strictly scoped
                    to your authenticated user ID by the backend REST API. You
                    can log out at any time from your profile sidebar.
                  </p>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
