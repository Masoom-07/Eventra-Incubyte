
import React, { useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  Ticket,
  Users,
} from 'lucide-react';
import type { AuthUser, BookingItem, EventItem } from '../types';
import { formatINR } from '../utils/formatCurrency';
import { EventImage } from './EventImage';

interface EventDetailsPageProps {
  event: EventItem;
  user: AuthUser | null;
  onBack: () => void;
  onOpenAuth: (mode: 'login' | 'signup') => void;
  onReserveTickets: (params: {
    event: EventItem;
    tickets: number;
  }) => Promise<BookingItem>;
  onViewTicket: (booking: BookingItem) => void;
  onGoToBookings: () => void;
}

export const EventDetailsPage: React.FC<EventDetailsPageProps> = ({
  event,
  user,
  onBack,
  onOpenAuth,
  onReserveTickets,
  onViewTicket,
  onGoToBookings,
}) => {
  const [tickets, setTickets] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] =
    useState<BookingItem | null>(null);

  const isPastEvent = new Date(event.dateTime).getTime() <= Date.now();
  const isSoldOut = event.seatsAvailable <= 0;
  const bookingBlocked = isSoldOut || isPastEvent;
  const maxSelectable = Math.max(1, event.seatsAvailable);
  const unitPrice = event.ticketPrice;
  const totalPrice = Math.round(unitPrice * tickets * 100) / 100;

  const handleConfirm = async () => {
    setErrorMsg(null);

    if (!user) {
      onOpenAuth('login');
      return;
    }

    if (!Number.isInteger(tickets) || tickets < 1) {
      setErrorMsg('Please select a whole number of at least 1 ticket.');
      return;
    }

    if (tickets > event.seatsAvailable) {
      setErrorMsg(`Only ${event.seatsAvailable} seats remain available.`);
      return;
    }

    setSubmitting(true);

    try {
      const booking = await onReserveTickets({ event, tickets });
      setConfirmedBooking(booking);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to complete booking.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 font-headline text-sm font-semibold text-primary hover:text-primary-hover transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Events</span>
        </button>

        <div className="flex items-center gap-2 font-body text-xs text-on-surface-variant">
          <span>Events</span>
          <span aria-hidden="true">/</span>
          <span>{event.category}</span>
          <span aria-hidden="true">/</span>
          <span className="font-mono font-semibold text-primary">
            {event.eventCode}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-surface-container-lowest rounded-2xl border border-outline overflow-hidden shadow-sm">
            <div className="relative aspect-video bg-surface-container-low">
              <EventImage
                src={event.imageUrl}
                alt={event.name}
                category={event.category}
              />

              <div className="absolute top-4 left-4 flex items-center gap-2">
                {event.isFeatured && (
                  <span className="px-3 py-1 rounded-full bg-champagne-tint text-on-champagne-gold border border-champagne-gold font-label text-xs font-semibold">
                    Featured
                  </span>
                )}

                <span className="px-3 py-1 rounded-full bg-surface-container-lowest text-primary border border-outline font-label text-xs font-semibold">
                  {event.category}
                </span>
              </div>

              <span className="absolute top-4 right-4 px-3 py-1 rounded-lg bg-on-surface/80 text-white font-mono text-xs font-semibold">
                {event.eventCode}
              </span>
            </div>

            <div className="p-6 sm:p-8 space-y-5">
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-on-surface tracking-tight text-balance">
                  {event.name}
                </h1>

                <p className="font-body text-sm text-on-surface-variant mt-1">
                  Hosted by {event.organizerName} · Code{' '}
                  <span className="font-mono font-semibold text-primary">
                    {event.eventCode}
                  </span>
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4 border-y border-outline-variant">
                <div className="flex items-start gap-3">
                  <span className="w-9 h-9 rounded-xl bg-surface-container-low flex items-center justify-center text-primary shrink-0">
                    <Calendar className="w-4 h-4" aria-hidden="true" />
                  </span>

                  <div>
                    <p className="font-label text-xs font-semibold text-muted-grey">
                      Date &amp; Time
                    </p>
                    <p className="font-headline text-sm font-semibold text-on-surface">
                      {event.dateLabel}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="w-9 h-9 rounded-xl bg-surface-container-low flex items-center justify-center text-primary shrink-0">
                    <MapPin className="w-4 h-4" aria-hidden="true" />
                  </span>

                  <div>
                    <p className="font-label text-xs font-semibold text-muted-grey">
                      Venue
                    </p>
                    <p className="font-headline text-sm font-semibold text-on-surface">
                      {event.venue}
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <h2 className="font-headline text-lg font-semibold text-on-surface">
                  About This Experience
                </h2>
                <p className="font-body text-base leading-6 text-on-surface-variant">
                  {event.description ||
                    'Verified live admission pass with digital check-in.'}
                </p>
              </div>

              <div className="bg-surface rounded-xl border border-outline p-4 space-y-2">
                <div className="flex items-center justify-between text-xs font-label font-semibold">
                  <span className="inline-flex items-center gap-1.5 text-on-surface">
                    <Users className="w-4 h-4 text-primary" aria-hidden="true" />
                    <span>Seat Availability</span>
                  </span>

                  <span
                    className={
                      isSoldOut ? 'text-on-error' : 'text-on-success'
                    }
                  >
                    {isSoldOut
                      ? 'Sold Out'
                      : `${event.seatsAvailable} seats remaining`}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="bg-surface-container-lowest rounded-2xl border border-outline p-6 sm:p-8 shadow-sm space-y-6 sticky top-28">
            {confirmedBooking ? (
              <div className="space-y-5 text-center">
                <div className="w-14 h-14 rounded-full bg-success text-on-success flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
                </div>

                <div>
                  <span className="font-label text-xs font-semibold text-on-success uppercase tracking-wider">
                    Reservation Confirmed
                  </span>

                  <h2 className="font-headline text-2xl font-bold text-on-surface mt-1">
                    Your E-Tickets Are Ready
                  </h2>

                  <p className="font-body text-sm text-on-surface-variant mt-1">
                    {confirmedBooking.tickets}{' '}
                    {confirmedBooking.tickets === 1 ? 'ticket' : 'tickets'}{' '}
                    reserved for {confirmedBooking.eventName}.
                  </p>
                </div>

                <div className="bg-surface rounded-xl border border-outline p-4 text-left space-y-1.5">
                  <p className="font-label text-xs text-muted-grey">
                    Confirmation Code
                  </p>

                  <p className="font-mono text-lg font-semibold text-primary tracking-wider">
                    {confirmedBooking.confirmationCode}
                  </p>

                  <p className="font-body text-xs text-on-surface-variant tabular-nums">
                    Total Price: {formatINR(confirmedBooking.totalPrice)}
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    type="button"
                    onClick={() => onViewTicket(confirmedBooking)}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-primary text-on-primary hover:bg-primary-hover font-headline text-sm font-semibold transition-colors cursor-pointer"
                  >
                    <Ticket className="w-4 h-4" aria-hidden="true" />
                    <span>View E-Ticket</span>
                  </button>

                  <button
                    type="button"
                    onClick={onGoToBookings}
                    className="flex-1 inline-flex items-center justify-center px-4 py-3 rounded-xl border border-outline text-on-surface hover:bg-surface-container-low font-headline text-sm font-semibold transition-colors cursor-pointer"
                  >
                    My Bookings
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-baseline justify-between border-b border-outline-variant pb-4">
                  <div>
                    <span className="font-label text-xs text-on-surface-variant">
                      Ticket Price
                    </span>

                    <div className="font-display text-3xl font-bold text-on-surface tabular-nums">
                      {formatINR(event.ticketPrice)}
                    </div>
                  </div>

                  <span
                    className={`px-3 py-1 rounded-full font-label text-xs font-semibold ${
                      bookingBlocked
                        ? 'bg-error text-on-error'
                        : 'bg-success text-on-success'
                    }`}
                  >
                    {isPastEvent
                      ? 'Event Passed'
                      : isSoldOut
                        ? 'Sold Out'
                        : `${event.seatsAvailable} seats available`}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-headline text-sm font-semibold text-on-surface">
                      Number of Tickets
                    </p>

                    <p className="font-body text-xs text-on-surface-variant">
                      Up to {event.seatsAvailable} seats available
                    </p>
                  </div>

                  <div className="inline-flex items-center gap-3 bg-surface-container-low rounded-xl p-1 border border-outline">
                    <button
                      type="button"
                      aria-label="Decrease tickets"
                      disabled={bookingBlocked || tickets <= 1}
                      onClick={() => setTickets((q) => Math.max(1, q - 1))}
                      className="w-9 h-9 rounded-lg bg-surface-container-lowest text-on-surface flex items-center justify-center hover:bg-primary-container disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed transition-colors"
                    >
                      <Minus className="w-4 h-4" />
                    </button>

                    <span className="font-headline text-base font-semibold text-on-surface w-8 text-center tabular-nums">
                      {tickets}
                    </span>

                    <button
                      type="button"
                      aria-label="Increase tickets"
                      disabled={bookingBlocked || tickets >= maxSelectable}
                      onClick={() =>
                        setTickets((q) => Math.min(maxSelectable, q + 1))
                      }
                      className="w-9 h-9 rounded-lg bg-surface-container-lowest text-on-surface flex items-center justify-center hover:bg-primary-container disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="bg-surface rounded-xl border border-outline p-4 space-y-2 text-sm">
                  <div className="flex justify-between text-on-surface-variant">
                    <span>
                      {tickets} × {formatINR(unitPrice)}
                    </span>
                    <span className="tabular-nums">
                      {formatINR(totalPrice)}
                    </span>
                  </div>

                  <div className="pt-2 border-t border-outline flex justify-between font-headline text-base font-bold text-on-surface">
                    <span>Total Price</span>
                    <span className="tabular-nums">
                      {formatINR(totalPrice)}
                    </span>
                  </div>
                </div>

                {errorMsg && (
                  <div
                    role="alert"
                    className="p-3 rounded-xl bg-error text-on-error text-sm font-body"
                  >
                    {errorMsg}
                  </div>
                )}

                <button
                  type="button"
                  disabled={bookingBlocked || submitting}
                  onClick={handleConfirm}
                  className={`w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-headline text-sm font-semibold transition-colors duration-150 ${
                    bookingBlocked || submitting
                      ? 'bg-surface-container-low text-on-surface-variant cursor-not-allowed'
                      : 'bg-primary text-on-primary hover:bg-primary-hover cursor-pointer'
                  }`}
                >
                  <Ticket className="w-4 h-4" aria-hidden="true" />

                  <span>
                    {isPastEvent
                      ? 'Event Already Started'
                      : isSoldOut
                        ? 'Sold Out'
                        : submitting
                          ? 'Reserving Seats...'
                          : user
                            ? `Confirm Booking · ${formatINR(totalPrice)}`
                            : 'Sign In to Book Tickets'}
                  </span>
                </button>

                <div className="flex items-center justify-center gap-2 text-xs font-body text-on-surface-variant">
                  <ShieldCheck
                    className="w-4 h-4 text-primary shrink-0"
                    aria-hidden="true"
                  />
                  <span>
                    Instant digital e-ticket &amp; live seat inventory sync
                  </span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
