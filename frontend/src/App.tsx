
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AuthModal } from './components/AuthModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { EventDetailsPage } from './components/EventDetailsPage';
import { Footer } from './components/Footer';
import { HomePage } from './components/HomePage';
import { MyBookingsPage } from './components/MyBookingsPage';
import { Navbar } from './components/Navbar';
import { OrganizerPortalPage } from './components/OrganizerPortalPage';
import { TicketPassModal } from './components/TicketPassModal';
import {
  addSeatsToEvent,
  bookEventTickets,
  cancelMyBooking,
  createAdminEvent,
  deleteAdminEvent,
  EventPayloadInput,
  EventSearchFilters,
  fetchMyBookings,
  fetchUpcomingEvents,
  loginUser,
  registerUser,
  searchUpcomingEvents,
  setAuthToken,
  updateAdminEvent,
} from './services/apiClient';
import { AppRoute, AuthUser, BookingItem, EventItem } from './types';

function EventraAppContent() {
  const [route, setRoute] = useState<AppRoute>('home');
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);

  const [apiEvents, setApiEvents] = useState<EventItem[]>([]);
  const [eventsLoading, setEventsLoading] = useState(false);
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'signup'>('login');
  const [activeTicketPass, setActiveTicketPass] = useState<BookingItem | null>(
    null
  );
  const [lastCancelledNotice, setLastCancelledNotice] = useState<string | null>(
    null
  );

  const loadUpcomingEvents = useCallback(async (_currentUser: AuthUser | null) => {
    setEventsLoading(true);
    try {
      const list = await fetchUpcomingEvents();
      setApiEvents(list);
    } catch (err) {
      console.error('Failed to load upcoming events:', err);
    } finally {
      setEventsLoading(false);
    }
  }, []);

  const loadBookings = useCallback(async (currentUser: AuthUser | null) => {
    if (!currentUser) {
      setBookings([]);
      return;
    }

    setBookingsLoading(true);
    try {
      const list = await fetchMyBookings();
      setBookings(list);
    } catch (err) {
      console.error('Failed to load bookings:', err);
    } finally {
      setBookingsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadUpcomingEvents(null);
  }, [loadUpcomingEvents]);

  const syncAuthenticatedSession = useCallback(
    async (loggedInUser: AuthUser) => {
      setUser(loggedInUser);
      await Promise.all([
        loadUpcomingEvents(loggedInUser),
        loadBookings(loggedInUser),
      ]);
    },
    [loadBookings, loadUpcomingEvents]
  );

  const displayedEvents = useMemo(() => apiEvents, [apiEvents]);

  const selectedEvent = useMemo(() => {
    if (!selectedEventId) return null;
    return displayedEvents.find((event) => event.id === selectedEventId) || null;
  }, [displayedEvents, selectedEventId]);

  const handleNavigate = (
    nextRoute: AppRoute,
    options?: { scrollToExplore?: boolean }
  ) => {
    setRoute(nextRoute);

    if (nextRoute !== 'event') {
      setSelectedEventId(null);
    }

    if (options?.scrollToExplore) {
      setTimeout(() => {
        const element = document.getElementById('explore');
        if (element) element.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSelectEvent = (event: EventItem) => {
    setSelectedEventId(event.id);
    setRoute('event');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenAuth = (mode: 'login' | 'signup') => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  };

  const handleLogin = async (params: {
    email: string;
    password: string;
  }) => {
    const response = await loginUser(params);
    await syncAuthenticatedSession(response.user);
  };

  const handleRegister = async (params: {
    name: string;
    email: string;
    password: string;
  }) => {
    const response = await registerUser(params);
    await syncAuthenticatedSession(response.user);
  };

  const handleSignOut = () => {
    setAuthToken(null);
    setUser(null);
    setBookings([]);
    setActiveTicketPass(null);

    if (route === 'bookings' || route === 'organizer') {
      setRoute('home');
    }
  };

  const handleSearchEvents = async (filters: EventSearchFilters) => {
    setEventsLoading(true);
    try {
      const results = await searchUpcomingEvents(filters);
      setApiEvents(results);
    } catch (err) {
      console.error('Failed to search events:', err);
    } finally {
      setEventsLoading(false);
    }
  };

  const handleResetSearch = async () => {
    await loadUpcomingEvents(user);
  };

  const handleReserveTickets = async (params: {
    event: EventItem;
    tickets: number;
  }): Promise<BookingItem> => {
    if (!user) {
      throw new Error('Please sign in to complete your booking.');
    }

    const result = await bookEventTickets(
      params.event.id,
      params.tickets
    );

    setApiEvents((previous) =>
      previous.map((event) =>
        event.id === result.event.id ? result.event : event
      )
    );

    await loadBookings(user);
    return result.booking;
  };

  const handleCancelBooking = async (booking: BookingItem) => {
    const response = await cancelMyBooking(booking.id);

    setBookings((previous) =>
      previous.map((item) =>
        item.id === booking.id ? response.booking : item
      )
    );

    if (response.event) {
      setApiEvents((previous) =>
        previous.map((event) =>
          event.id === response.event!.id ? response.event! : event
        )
      );
    }

    setLastCancelledNotice(
      `Reservation ${booking.confirmationCode} for "${booking.eventName}" was cancelled and ${booking.tickets} ${
        booking.tickets === 1 ? 'seat was' : 'seats were'
      } returned to availability.`
    );

    if (activeTicketPass?.id === booking.id) {
      setActiveTicketPass(null);
    }
  };

  const handleCreateEvent = async (input: EventPayloadInput) => {
    await createAdminEvent(input);
    await loadUpcomingEvents(user);
  };

  const handleUpdateEvent = async (
    eventId: string,
    input: Partial<EventPayloadInput>
  ) => {
    await updateAdminEvent(eventId, input);
    await loadUpcomingEvents(user);
  };

  const handleDeleteEvent = async (eventId: string) => {
    await deleteAdminEvent(eventId);
    await loadUpcomingEvents(user);
  };

  const handleAddSeats = async (eventId: string, seats: number) => {
    const updated = await addSeatsToEvent(eventId, seats);

    setApiEvents((previous) =>
      previous.map((event) =>
        event.id === updated.id ? updated : event
      )
    );
  };

  return (
    <>
      <div
        className={`min-h-screen flex flex-col bg-surface text-on-surface ${
          activeTicketPass ? 'print:hidden' : ''
        }`}
      >
        <Navbar
          route={route}
          onNavigate={handleNavigate}
          user={user}
          onOpenAuth={handleOpenAuth}
          onSignOut={handleSignOut}
        />

        <main className="flex-1">
          {route === 'home' && (
            <HomePage
              events={displayedEvents}
              loading={eventsLoading}
              user={user}
              onSelectEvent={handleSelectEvent}
              onSearchEvents={handleSearchEvents}
              onResetSearch={handleResetSearch}
              onOpenAuth={handleOpenAuth}
            />
          )}

          {route === 'event' && selectedEvent && (
            <EventDetailsPage
              event={selectedEvent}
              user={user}
              onBack={() => handleNavigate('home')}
              onOpenAuth={handleOpenAuth}
              onReserveTickets={handleReserveTickets}
              onViewTicket={(booking) => setActiveTicketPass(booking)}
              onGoToBookings={() => handleNavigate('bookings')}
            />
          )}

          {route === 'bookings' && (
            <MyBookingsPage
              user={user}
              bookings={bookings}
              events={displayedEvents}
              loading={bookingsLoading}
              onOpenAuth={handleOpenAuth}
              onExploreEvents={() =>
                handleNavigate('home', { scrollToExplore: true })
              }
              onViewTicket={(booking) => setActiveTicketPass(booking)}
              onSignOut={handleSignOut}
              lastCancelledNotice={lastCancelledNotice}
              onDismissCancelledNotice={() => setLastCancelledNotice(null)}
            />
          )}

          {route === 'organizer' && (
            <OrganizerPortalPage
              user={user}
              events={displayedEvents}
              onAdminLogin={handleLogin}
              onCreateEvent={handleCreateEvent}
              onUpdateEvent={handleUpdateEvent}
              onDeleteEvent={handleDeleteEvent}
              onAddSeats={handleAddSeats}
            />
          )}
        </main>

        <Footer onNavigate={handleNavigate} />
      </div>

      <AuthModal
        open={authModalOpen}
        initialMode={authModalMode}
        onClose={() => setAuthModalOpen(false)}
        onLogin={handleLogin}
        onRegister={handleRegister}
      />

      <TicketPassModal
        booking={activeTicketPass}
        onClose={() => setActiveTicketPass(null)}
        onCancelBooking={handleCancelBooking}
      />
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <EventraAppContent />
    </ErrorBoundary>
  );
}
