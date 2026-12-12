import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  Armchair,
  Edit3,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import type { EventPayloadInput } from "../services/apiClient";
import type { AuthUser, EventItem } from "../types";
import { formatINR } from "../utils/formatCurrency";

interface OrganizerPortalPageProps {
  user: AuthUser | null;
  events: EventItem[];
  onAdminLogin: (params: { email: string; password: string }) => Promise<void>;
  onCreateEvent: (input: EventPayloadInput) => Promise<void>;
  onUpdateEvent: (
    eventId: string,
    input: Partial<EventPayloadInput>,
  ) => Promise<void>;
  onDeleteEvent: (eventId: string) => Promise<void>;
  onAddSeats: (eventId: string, seats: number) => Promise<void>;
}

const CATEGORIES = [
  { value: "concert", label: "Concert" },
  { value: "conference", label: "Conference" },
  { value: "sports", label: "Sports" },
  { value: "theatre", label: "Theatre" },
  { value: "workshop", label: "Workshop" },
  { value: "exhibition", label: "Exhibition" },
  { value: "other", label: "Other" },
];

function toDatetimeLocalValue(isoString: string): string {
  const date = new Date(isoString);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const pad = (value: number) => String(value).padStart(2, "0");

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function getDefaultFutureDatetimeLocal(): string {
  const future = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  future.setHours(18, 30, 0, 0);
  return toDatetimeLocalValue(future.toISOString());
}

const INITIAL_FORM: EventPayloadInput = {
  eventCode: "",
  name: "",
  category: "concert",
  dateTime: getDefaultFutureDatetimeLocal(),
  venue: "",
  ticketPrice: 1999,
  seatsAvailable: 200,
  description: "",
  isFeatured: false,
};
export const OrganizerPortalPage: React.FC<OrganizerPortalPageProps> = ({
  user,
  events,
  onAdminLogin,
  onCreateEvent,
  onUpdateEvent,
  onDeleteEvent,
  onAddSeats,
}) => {
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [form, setForm] = useState<EventPayloadInput>(INITIAL_FORM);
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [seatModalEvent, setSeatModalEvent] = useState<EventItem | null>(null);
  const [seatsToAdd, setSeatsToAdd] = useState(50);
  const [addingSeats, setAddingSeats] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const isAdmin = user?.role === "admin";

  const manageableEvents = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    return events.filter((event) => {
      if (!query) return true;

      return (
        event.name.toLowerCase().includes(query) ||
        event.eventCode.toLowerCase().includes(query) ||
        event.venue.toLowerCase().includes(query) ||
        event.category.toLowerCase().includes(query)
      );
    });
  }, [events, searchTerm]);

  const totalAvailableSeats = useMemo(
    () => events.reduce((total, event) => total + event.seatsAvailable, 0),
    [events],
  );

  const handleAdminEmailLogin = async (event: React.FormEvent) => {
    event.preventDefault();
    setAuthError(null);

    const email = adminEmail.trim();

    if (!email || !email.includes("@")) {
      setAuthError("Please enter a valid admin email address.");
      return;
    }

    if (!adminPassword || adminPassword.length < 6) {
      setAuthError("Please enter your admin password.");
      return;
    }

    setAuthLoading(true);

    try {
      await onAdminLogin({ email, password: adminPassword });
      setAdminPassword("");
    } catch (error) {
      setAuthError(
        error instanceof Error
          ? error.message
          : "Unable to authenticate administrator.",
      );
    } finally {
      setAuthLoading(false);
    }
  };

  const openCreateModal = () => {
    setEditingEventId(null);
    setForm({
      ...INITIAL_FORM,
      dateTime: getDefaultFutureDatetimeLocal(),
    });
    setErrorMsg(null);
    setModalOpen(true);
  };

  const openEditModal = (event: EventItem) => {
    setEditingEventId(event.id);

    setForm({
  eventCode: event.eventCode,
  name: event.name,
  category: event.category,
  dateTime: toDatetimeLocalValue(event.dateTime),
  venue: event.venue,
  ticketPrice: event.ticketPrice,
  seatsAvailable: event.seatsAvailable,
  description: event.description || "",
  isFeatured: event.isFeatured ?? false,
});

    setErrorMsg(null);
    setModalOpen(true);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setErrorMsg(null);
    setStatusMsg(null);

    if (form.eventCode.trim().length < 2) {
      setErrorMsg("Event code must be at least 2 characters.");
      return;
    }

    if (form.name.trim().length < 2) {
      setErrorMsg("Event name must be at least 2 characters.");
      return;
    }

    if (form.venue.trim().length < 2) {
      setErrorMsg("Please provide a valid venue and city.");
      return;
    }

    const parsedDate = new Date(form.dateTime);

    if (Number.isNaN(parsedDate.getTime())) {
      setErrorMsg("Please choose a valid event date and time.");
      return;
    }

    if (parsedDate.getTime() <= Date.now()) {
      setErrorMsg("Event date and time must be in the future.");
      return;
    }

    if (!Number.isFinite(form.ticketPrice) || form.ticketPrice < 0) {
      setErrorMsg("Ticket price must be a valid non-negative amount.");
      return;
    }

    if (!Number.isInteger(form.seatsAvailable) || form.seatsAvailable < 0) {
      setErrorMsg("Available seats must be a whole non-negative number.");
      return;
    }

    const payload: EventPayloadInput = {
      eventCode: form.eventCode.trim().toUpperCase(),
      name: form.name.trim(),
      venue: form.venue.trim(),
      category: form.category.trim().toLowerCase(),
      dateTime: parsedDate.toISOString(),
      ticketPrice: Number(form.ticketPrice),
      seatsAvailable: Number(form.seatsAvailable),
      description: (form.description || "").trim(),
      isFeatured: Boolean(form.isFeatured),
    };

    setSaving(true);

    try {
      if (editingEventId) {
        await onUpdateEvent(editingEventId, payload);
        setStatusMsg(`Updated "${payload.name}" (${payload.eventCode}).`);
      } else {
        await onCreateEvent(payload);
        setStatusMsg(`Created "${payload.name}" (${payload.eventCode}).`);
      }

      setModalOpen(false);
    } catch (error) {
      setErrorMsg(
        error instanceof Error ? error.message : "Unable to save event.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (eventId: string) => {
    setErrorMsg(null);
    setStatusMsg(null);

    try {
      await onDeleteEvent(eventId);
      setConfirmDeleteId(null);
      setStatusMsg("Event deleted successfully.");
    } catch (error) {
      setErrorMsg(
        error instanceof Error ? error.message : "Unable to delete event.",
      );
    }
  };

  const handleAddSeatsSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!seatModalEvent) return;

    setErrorMsg(null);
    setStatusMsg(null);

    if (!Number.isInteger(seatsToAdd) || seatsToAdd < 1) {
      setErrorMsg("Seats to add must be a whole number of at least 1.");
      return;
    }

    setAddingSeats(true);

    try {
      await onAddSeats(seatModalEvent.id, seatsToAdd);

      setStatusMsg(
        `Added ${seatsToAdd} seats to "${seatModalEvent.name}" (${seatModalEvent.eventCode}).`,
      );

      setSeatModalEvent(null);
    } catch (error) {
      setErrorMsg(
        error instanceof Error ? error.message : "Unable to add seats.",
      );
    } finally {
      setAddingSeats(false);
    }
  };

  if (!isAdmin) {
    return (
      <div className="max-w-lg mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="bg-surface-container-lowest rounded-2xl border border-outline p-8 sm:p-10 shadow-sm space-y-6">
          <div className="text-center space-y-2">
            <span className="w-12 h-12 rounded-2xl bg-primary text-on-primary flex items-center justify-center mx-auto shadow-sm">
              <Lock className="w-5 h-5" aria-hidden="true" />
            </span>
            <h1 className="font-display text-2xl font-bold text-on-surface tracking-tight pt-1">
              Organizer Portal Login
            </h1>
            <p className="font-body text-sm text-on-surface-variant">
              Sign in with your administrator email and password to manage
              events and seat availability.
            </p>
          </div>

          {user && user.role !== "admin" && (
            <div className="p-3.5 rounded-xl bg-champagne-tint/60 border border-champagne-gold text-on-champagne-gold text-xs font-body">
              Currently signed in as standard user{" "}
              <span className="font-semibold">{user.email}</span>. Sign in with
              an administrator account below to unlock organizer controls.
            </div>
          )}

          {authError && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-error text-on-error text-xs font-body flex items-start gap-2"
            >
              <AlertCircle
                className="w-4 h-4 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleAdminEmailLogin} className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block font-headline text-xs font-semibold text-on-surface mb-1.5"
              >
                Admin Email
              </label>
              <div className="relative flex items-center">
                <Mail
                  className="w-4 h-4 absolute left-3.5 text-muted-grey pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={adminEmail}
                  onChange={(event) => setAdminEmail(event.target.value)}
                  placeholder="enter admin email"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-outline bg-surface-container-lowest font-body text-sm text-on-surface placeholder:text-muted-grey focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block font-headline text-xs font-semibold text-on-surface mb-1.5"
              >
                Password
              </label>
              <div className="relative flex items-center">
                <Lock
                  className="w-4 h-4 absolute left-3.5 text-muted-grey pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={adminPassword}
                  onChange={(event) => setAdminPassword(event.target.value)}
                  placeholder="Enter admin password"
                  className="w-full pl-10 pr-11 py-2.5 rounded-xl border border-outline bg-surface-container-lowest font-body text-sm text-on-surface placeholder:text-muted-grey focus:outline-none focus:ring-2 focus:ring-primary"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((previous) => !previous)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 text-muted-grey hover:text-on-surface cursor-pointer p-1"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={authLoading}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-primary text-on-primary hover:bg-primary-hover font-headline text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
            >
              {authLoading ? "Signing In..." : "Sign In to Organizer Portal"}
            </button>
          </form>

          <div className="flex items-center justify-center gap-2 text-xs text-on-surface-variant font-body">
            <ShieldCheck
              className="w-4 h-4 text-primary shrink-0"
              aria-hidden="true"
            />
            <span>Role-protected Admin API via MongoDB and JWT</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-12 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="font-label text-xs font-semibold text-champagne-gold uppercase tracking-wider">
            Admin Operations · {user.email}
          </span>
          <h1 className="font-display text-3xl font-bold text-on-surface tracking-tight mt-1">
            Organizer Portal
          </h1>
          <p className="font-body text-sm text-on-surface-variant mt-1">
            Create, update, delete events, and manage seat availability.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-on-primary hover:bg-primary-hover font-headline text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Create Event</span>
        </button>
      </div>

      {statusMsg && (
        <div
          role="status"
          className="p-4 rounded-xl bg-success text-on-success text-sm font-body"
        >
          {statusMsg}
        </div>
      )}

      {errorMsg && !modalOpen && !seatModalEvent && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-error text-on-error text-sm font-body"
        >
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-surface-container-lowest rounded-2xl border border-outline p-5">
          <p className="font-label text-xs font-semibold text-on-surface-variant">
            Total Events
          </p>
          <p className="font-display text-2xl font-bold text-on-surface mt-1 tabular-nums">
            {events.length}
          </p>
        </div>
        <div className="bg-surface-container-lowest rounded-2xl border border-outline p-5">
          <p className="font-label text-xs font-semibold text-on-surface-variant">
            Seats Available
          </p>
          <p className="font-display text-2xl font-bold text-on-surface mt-1 tabular-nums">
            {totalAvailableSeats.toLocaleString()}
          </p>
        </div>
      </div>

      <section className="bg-surface-container-lowest rounded-2xl border border-outline shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-outline flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="font-headline text-lg font-semibold text-on-surface">
            Event Inventory
          </h2>
          <label className="relative flex items-center bg-surface rounded-xl border border-outline w-full sm:w-72">
            <Search
              className="w-4 h-4 absolute left-3 text-muted-grey pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Filter by code, name, or venue..."
              aria-label="Filter events"
              className="w-full bg-transparent border-0 pl-9 pr-3 py-2 font-body text-sm text-on-surface placeholder:text-muted-grey focus:outline-none"
            />
          </label>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-outline bg-surface text-xs font-label font-semibold text-on-surface-variant">
                <th className="py-3 px-6">Code and Event</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Schedule and Venue</th>
                <th className="py-3 px-4 text-right">Price</th>
                <th className="py-3 px-4 text-right">Available</th>
                <th className="py-3 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant text-sm">
              {manageableEvents.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-10 px-6 text-center text-on-surface-variant"
                  >
                    No events found.
                  </td>
                </tr>
              ) : (
                manageableEvents.map((event) => {
                  const soldOut = event.seatsAvailable <= 0;

                  return (
                    <tr
                      key={event.id}
                      className="hover:bg-surface/70 transition-colors"
                    >
                      <td className="py-3.5 px-6">
                        <div className="font-mono text-xs font-semibold text-primary">
                          {event.eventCode}
                        </div>
                        <div className="font-headline font-semibold text-on-surface">
                          {event.name}
                        </div>
                        {event.isFeatured && (
                          <span className="inline-flex mt-1 px-2 py-0.5 rounded-full bg-champagne-tint text-on-champagne-gold text-[10px] font-semibold uppercase tracking-wide">
                            Featured
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-body text-on-surface-variant">
                        {event.category}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-body text-on-surface">
                          {event.dateLabel}
                        </div>
                        <div className="font-body text-xs text-on-surface-variant">
                          {event.venue}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right font-headline font-semibold text-on-surface tabular-nums">
                        {formatINR(event.ticketPrice)}
                      </td>
                      <td className="py-3.5 px-4 text-right tabular-nums">
                        <span
                          className={`inline-block font-label text-xs font-semibold ${
                            soldOut ? "text-on-error" : "text-on-success"
                          }`}
                        >
                          {event.seatsAvailable}
                        </span>
                      </td>
                      <td className="py-3.5 px-6 text-right">
                        {confirmDeleteId === event.id ? (
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleDelete(event.id)}
                              className="px-2.5 py-1 rounded-lg bg-on-error text-white font-headline text-xs font-semibold cursor-pointer"
                            >
                              Confirm Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2.5 py-1 rounded-lg border border-outline text-on-surface font-headline text-xs font-semibold cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setSeatModalEvent(event);
                                setSeatsToAdd(50);
                                setErrorMsg(null);
                              }}
                              title={`Add seats to ${event.name}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-outline text-xs font-headline font-semibold text-primary hover:bg-primary-container/40 transition-colors cursor-pointer whitespace-nowrap"
                            >
                              <Armchair
                                className="w-3.5 h-3.5"
                                aria-hidden="true"
                              />
                              <span>+ Seats</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditModal(event)}
                              aria-label={`Edit ${event.name}`}
                              className="p-2 rounded-lg text-primary hover:bg-primary-container/50 transition-colors cursor-pointer"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(event.id)}
                              aria-label={`Delete ${event.name}`}
                              className="p-2 rounded-lg text-on-error hover:bg-error transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {seatModalEvent && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-seats-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/50 backdrop-blur-[2px] p-4"
        >
          <div className="bg-surface-container-lowest border border-outline rounded-2xl shadow-xl max-w-md w-full overflow-hidden">
            <div className="px-6 py-4 border-b border-outline flex items-center justify-between">
              <h2
                id="add-seats-title"
                className="font-headline text-lg font-semibold text-on-surface"
              >
                Add Seats to Event
              </h2>
              <button
                type="button"
                onClick={() => setSeatModalEvent(null)}
                aria-label="Close add seats modal"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddSeatsSubmit} className="p-6 space-y-4">
              <div>
                <p className="font-mono text-xs font-semibold text-primary">
                  {seatModalEvent.eventCode}
                </p>
                <p className="font-headline text-base font-semibold text-on-surface">
                  {seatModalEvent.name}
                </p>
                <p className="font-body text-xs text-on-surface-variant mt-0.5">
                  Current seats available: {seatModalEvent.seatsAvailable}
                </p>
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="p-3 rounded-xl bg-error text-on-error text-xs font-body"
                >
                  {errorMsg}
                </div>
              )}

              <div>
                <label
                  htmlFor="additional-seats"
                  className="block font-headline text-xs font-semibold text-on-surface mb-1"
                >
                  Additional Seats
                </label>
                <input
                  id="additional-seats"
                  type="number"
                  min={1}
                  step={1}
                  required
                  value={seatsToAdd}
                  onChange={(event) =>
                    setSeatsToAdd(Number(event.target.value))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-outline bg-surface-container-lowest font-body text-sm text-on-surface tabular-nums focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setSeatModalEvent(null)}
                  className="px-4 py-2 rounded-xl border border-outline text-on-surface font-headline text-sm font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={addingSeats}
                  className="px-5 py-2 rounded-xl bg-primary text-on-primary hover:bg-primary-hover font-headline text-sm font-semibold cursor-pointer disabled:opacity-60"
                >
                  {addingSeats ? "Adding..." : "Add Seats"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="event-form-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/50 backdrop-blur-[2px] p-4"
        >
          <div className="bg-surface-container-lowest border border-outline rounded-2xl shadow-xl max-w-xl w-full max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-outline flex items-center justify-between sticky top-0 bg-surface-container-lowest z-10">
              <h2
                id="event-form-title"
                className="font-headline text-lg font-semibold text-on-surface"
              >
                {editingEventId ? "Edit Event Listing" : "Publish New Event"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close form"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {errorMsg && (
                <div
                  role="alert"
                  className="p-3 rounded-xl bg-error text-on-error text-sm font-body"
                >
                  {errorMsg}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label
                    htmlFor="event-code"
                    className="block font-headline text-xs font-semibold text-on-surface mb-1"
                  >
                    Unique Event Code
                  </label>
                  <input
                    id="event-code"
                    type="text"
                    required
                    maxLength={40}
                    value={form.eventCode}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        eventCode: event.target.value.toUpperCase(),
                      })
                    }
                    placeholder="EVT-MUM-201"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-outline bg-surface-container-lowest font-mono text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="event-name"
                    className="block font-headline text-xs font-semibold text-on-surface mb-1"
                  >
                    Event Name
                  </label>
                  <input
                    id="event-name"
                    type="text"
                    required
                    maxLength={160}
                    value={form.name}
                    onChange={(event) =>
                      setForm({ ...form, name: event.target.value })
                    }
                    placeholder="e.g. Autumn Chamber Music Gala"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-outline bg-surface-container-lowest font-body text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="event-category"
                    className="block font-headline text-xs font-semibold text-on-surface mb-1"
                  >
                    Category
                  </label>
                  <select
                    id="event-category"
                    value={form.category}
                    onChange={(event) =>
                      setForm({ ...form, category: event.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-outline bg-surface-container-lowest font-body text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    {CATEGORIES.map((category) => (
                      <option key={category.value} value={category.value}>
                        {category.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="event-datetime"
                    className="block font-headline text-xs font-semibold text-on-surface mb-1"
                  >
                    Date and Time
                  </label>
                  <input
                    id="event-datetime"
                    type="datetime-local"
                    required
                    value={form.dateTime}
                    onChange={(event) =>
                      setForm({ ...form, dateTime: event.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-outline bg-surface-container-lowest font-body text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="event-venue"
                  className="block font-headline text-xs font-semibold text-on-surface mb-1"
                >
                  Venue and City
                </label>
                <input
                  id="event-venue"
                  type="text"
                  required
                  maxLength={200}
                  value={form.venue}
                  onChange={(event) =>
                    setForm({ ...form, venue: event.target.value })
                  }
                  placeholder="e.g. NCPA Amphitheatre, Mumbai"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-outline bg-surface-container-lowest font-body text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="ticket-price"
                    className="block font-headline text-xs font-semibold text-on-surface mb-1"
                  >
                    Ticket Price (₹)
                  </label>
                  <input
                    id="ticket-price"
                    type="number"
                    min={0}
                    step="0.01"
                    required
                    value={form.ticketPrice}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        ticketPrice: Number(event.target.value),
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-outline bg-surface-container-lowest font-body text-sm text-on-surface tabular-nums focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div>
                  <label
                    htmlFor="available-seats"
                    className="block font-headline text-xs font-semibold text-on-surface mb-1"
                  >
                    Seats Available
                  </label>
                  <input
                    id="available-seats"
                    type="number"
                    min={0}
                    step={1}
                    required
                    value={form.seatsAvailable}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        seatsAvailable: Math.max(
                          0,
                          Math.floor(Number(event.target.value)),
                        ),
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-outline bg-surface-container-lowest font-body text-sm text-on-surface tabular-nums focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="event-description"
                  className="block font-headline text-xs font-semibold text-on-surface mb-1"
                >
                  Event Description
                </label>
                <textarea
                  id="event-description"
                  rows={4}
                  maxLength={2000}
                  value={form.description || ""}
                  onChange={(event) =>
                    setForm({ ...form, description: event.target.value })
                  }
                  placeholder="Describe the event, highlights, and what attendees can expect..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-outline bg-surface-container-lowest font-body text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary resize-y"
                />
                <p className="text-xs text-on-surface-variant mt-1 text-right">
                  {(form.description || "").length}/2000 characters
                </p>
              </div>

              <label className="flex items-center justify-between gap-4 p-4 rounded-xl border border-outline bg-surface">
                <div>
                  <p className="font-headline text-sm font-semibold text-on-surface">
                    Featured Event
                  </p>
                  <p className="font-body text-xs text-on-surface-variant mt-1">
                    Highlight this event on the homepage.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={Boolean(form.isFeatured)}
                  onChange={(event) =>
                    setForm({ ...form, isFeatured: event.target.checked })
                  }
                  aria-label="Mark event as featured"
                  className="w-5 h-5 accent-primary cursor-pointer shrink-0"
                />
              </label>

              <div className="pt-4 border-t border-outline-variant flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-outline text-on-surface hover:bg-surface-container-low font-headline text-sm font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 rounded-xl bg-primary text-on-primary hover:bg-primary-hover font-headline text-sm font-semibold cursor-pointer disabled:opacity-60"
                >
                  {saving
                    ? "Saving..."
                    : editingEventId
                      ? "Save Changes"
                      : "Publish Event"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
