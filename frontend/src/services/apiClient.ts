
import type { AuthUser, BookingItem, EventItem } from '../types';

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
).replace(/\/+$/, '');

let memoryAuthToken: string | null = null;
let memoryUser: AuthUser | null = null;

export function setAuthToken(token: string | null): void {
  memoryAuthToken = token;

  if (!token) {
    memoryUser = null;
  }
}

export function getAuthToken(): string | null {
  return memoryAuthToken;
}

export interface EventPayloadInput {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string;
  ticketPrice: number;
  seatsAvailable: number;
  capacity?: number;
  description?: string;
  imageUrl?: string;
  isFeatured?: boolean;
}

export interface EventSearchFilters {
  name?: string;
  venue?: string;
  category?: string;
  startDate?: string;
  endDate?: string;
  minPrice?: string;
  maxPrice?: string;
}

interface ApiResponse<T> {
  status: string;
  message?: string;
  data: T;
}

interface RawEvent {
  _id?: string;
  id?: string;
  eventCode: string;
  name: string;
  description?: string;
  venue: string;
  category: string;
  dateTime: string;
  ticketPrice: number;
  seatsAvailable: number;
  isFeatured?: boolean;
}

interface RawBooking {
  _id?: string;
  id?: string;
  user?: string | { _id?: string; name?: string };
  event?: string | RawEvent | null;
  tickets: number;
  totalPrice: number;
  bookedAt: string;
  status: 'confirmed' | 'cancelled';
}

function getId(value: unknown): string {
  if (typeof value === 'string') return value;

  if (value && typeof value === 'object') {
    const record = value as { _id?: string; id?: string };
    return record._id || record.id || '';
  }

  return '';
}

function formatDateLabel(dateTime: string): string {
  const date = new Date(dateTime);

  if (Number.isNaN(date.getTime())) return '';

  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

function mapCategory(category: string): string {
  const categories: Record<string, string> = {
    concert: 'Concerts',
    conference: 'Conferences',
    sports: 'Sports',
    theatre: 'Theatre',
    workshop: 'Technology',
    exhibition: 'Technology',
    other: 'Technology',
  };

  return categories[category.toLowerCase()] || category;
}

function normalizeCategory(category: string): string {
  const categories: Record<string, string> = {
    concerts: 'concert',
    concert: 'concert',
    conferences: 'conference',
    conference: 'conference',
    sports: 'sports',
    theatre: 'theatre',
    technology: 'other',
    workshop: 'workshop',
    exhibition: 'exhibition',
    other: 'other',
  };

  return categories[category.toLowerCase()] || 'other';
}

function mapEvent(raw: RawEvent): EventItem {
  const parsedDate = new Date(raw.dateTime);
  const dateTime = Number.isNaN(parsedDate.getTime())
    ? ''
    : parsedDate.toISOString();

  return {
    id: getId(raw),
    eventCode: raw.eventCode,
    name: raw.name,
    venue: raw.venue,
    category: mapCategory(raw.category),
    dateTime,
    dateLabel: formatDateLabel(dateTime),
    ticketPrice: Number(raw.ticketPrice),
    seatsAvailable: Number(raw.seatsAvailable),
    capacity: Number(raw.seatsAvailable),
    description: raw.description || '',
    imageUrl: '',
    isFeatured: raw.isFeatured ?? false,
    organizerName: 'EVENTRA Organizer',
  };
}

function mapUser(raw: Record<string, unknown>): AuthUser {
  return {
    id: getId(raw),
    name: String(raw.name || ''),
    email: String(raw.email || ''),
    role: raw.role === 'admin' ? 'admin' : 'user',
  };
}

function mapBooking(raw: RawBooking): BookingItem {
  const event =
    raw.event && typeof raw.event === 'object'
      ? mapEvent(raw.event)
      : null;

  const bookingId = getId(raw);
  const eventId = event?.id || getId(raw.event);
  const tickets = Number(raw.tickets);
  const totalPrice = Number(raw.totalPrice);
  const userId = getId(raw.user);

  return {
    id: bookingId,
    userId,
    eventId,
    eventCode: event?.eventCode || '',
    eventName: event?.name || 'Event details unavailable',
    eventVenue: event?.venue || '',
    eventCategory: event?.category || '',
    eventDateTime: event?.dateTime || '',
    eventDateLabel: event?.dateLabel || '',
    eventImageUrl: event?.imageUrl || '',
    tickets,
    unitPrice: tickets > 0 ? totalPrice / tickets : 0,
    totalPrice,
    bookedAt: raw.bookedAt,
    status: raw.status,
    confirmationCode: `EVT-${bookingId.slice(-8).toUpperCase()}`,
    holderName: memoryUser?.name || '',
  };
}

async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  requireToken = true
): Promise<T> {
  const headers = new Headers(options.headers);

  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  if (requireToken && memoryAuthToken) {
    headers.set('Authorization', `Bearer ${memoryAuthToken}`);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      payload?.message ||
        payload?.error ||
        `Request failed with status ${response.status}`
    );
  }

  return payload as T;
}

function mapEventPayload(input: EventPayloadInput) {
  return {
    eventCode: input.eventCode.trim().toUpperCase(),
    name: input.name.trim(),
    description: input.description?.trim() || '',
    venue: input.venue.trim(),
    category: normalizeCategory(input.category),
    dateTime: input.dateTime,
    ticketPrice: Number(input.ticketPrice),
    seatsAvailable: Number(input.seatsAvailable),
    isFeatured: input.isFeatured ?? false,
  };
}

export async function registerUser(params: {
  name: string;
  email: string;
  password: string;
}): Promise<{ token: string; user: AuthUser }> {
  const response = await apiRequest<
    ApiResponse<{ token: string; user: Record<string, unknown> }>
  >(
    '/auth/register',
    {
      method: 'POST',
      body: JSON.stringify(params),
    },
    false
  );

  const user = mapUser(response.data.user);
  memoryUser = user;
  setAuthToken(response.data.token);

  return { token: response.data.token, user };
}

export async function loginUser(params: {
  email: string;
  password: string;
}): Promise<{ token: string; user: AuthUser }> {
  const response = await apiRequest<
    ApiResponse<{ token: string; user: Record<string, unknown> }>
  >(
    '/auth/login',
    {
      method: 'POST',
      body: JSON.stringify(params),
    },
    false
  );

  const user = mapUser(response.data.user);
  memoryUser = user;
  setAuthToken(response.data.token);

  return { token: response.data.token, user };
}

export async function fetchUpcomingEvents(): Promise<EventItem[]> {
  const response = await apiRequest<
    ApiResponse<{ events: RawEvent[] }>
  >('/events', {}, false);

  return response.data.events.map(mapEvent);
}

export async function searchUpcomingEvents(
  filters: EventSearchFilters
): Promise<EventItem[]> {
  const params = new URLSearchParams();

  if (filters.name?.trim()) {
    params.set('name', filters.name.trim());
  }

  if (filters.venue?.trim()) {
    params.set('venue', filters.venue.trim());
  }

  if (filters.category && filters.category !== 'All') {
    params.set('category', normalizeCategory(filters.category));
  }

  if (filters.startDate?.trim()) {
    params.set('startDate', filters.startDate.trim());
  }

  if (filters.endDate?.trim()) {
    params.set('endDate', filters.endDate.trim());
  }

  if (filters.minPrice?.trim()) {
    params.set('minPrice', filters.minPrice.trim());
  }

  if (filters.maxPrice?.trim()) {
    params.set('maxPrice', filters.maxPrice.trim());
  }

  const query = params.toString();

  const response = await apiRequest<
    ApiResponse<{ events: RawEvent[] }>
  >(`/events/search${query ? `?${query}` : ''}`, {}, false);

  return response.data.events.map(mapEvent);
}

export async function createAdminEvent(
  input: EventPayloadInput
): Promise<EventItem> {
  const response = await apiRequest<
    ApiResponse<{ event: RawEvent }>
  >('/events', {
    method: 'POST',
    body: JSON.stringify(mapEventPayload(input)),
  });

  return mapEvent(response.data.event);
}

export async function updateAdminEvent(
  eventId: string,
  input: Partial<EventPayloadInput>
): Promise<EventItem> {
  const payload: Record<string, unknown> = {};

  if (input.eventCode !== undefined) {
    payload.eventCode = input.eventCode.trim().toUpperCase();
  }

  if (input.name !== undefined) payload.name = input.name.trim();
  if (input.description !== undefined) {
    payload.description = input.description.trim();
  }
  if (input.venue !== undefined) payload.venue = input.venue.trim();

  if (input.category !== undefined) {
    payload.category = normalizeCategory(input.category);
  }

  if (input.dateTime !== undefined) payload.dateTime = input.dateTime;

  if (input.ticketPrice !== undefined) {
    payload.ticketPrice = Number(input.ticketPrice);
  }

  if (input.seatsAvailable !== undefined) {
    payload.seatsAvailable = Number(input.seatsAvailable);
  }

  if (input.isFeatured !== undefined) {
    payload.isFeatured = input.isFeatured;
  }

  const response = await apiRequest<
    ApiResponse<{ event: RawEvent }>
  >(`/events/${encodeURIComponent(eventId)}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });

  return mapEvent(response.data.event);
}

export async function deleteAdminEvent(eventId: string): Promise<void> {
  await apiRequest(
    `/events/${encodeURIComponent(eventId)}`,
    { method: 'DELETE' }
  );
}

export async function addSeatsToEvent(
  eventId: string,
  seats: number
): Promise<EventItem> {
  const response = await apiRequest<
    ApiResponse<{ event: RawEvent }>
  >(`/events/${encodeURIComponent(eventId)}/add-seats`, {
    method: 'POST',
    body: JSON.stringify({ seats }),
  });

  return mapEvent(response.data.event);
}

export async function bookEventTickets(
  eventId: string,
  tickets: number
): Promise<{ booking: BookingItem; event: EventItem }> {
  await apiRequest<ApiResponse<{ booking: RawBooking }>>(
    `/events/${encodeURIComponent(eventId)}/book`,
    {
      method: 'POST',
      body: JSON.stringify({ tickets }),
    }
  );

  const [events, bookings] = await Promise.all([
    fetchUpcomingEvents(),
    fetchMyBookings(),
  ]);

  const event = events.find((item) => item.id === eventId);
  const booking = bookings.find(
    (item) => item.eventId === eventId && item.status === 'confirmed'
  );

  if (!event || !booking) {
    throw new Error(
      'Booking was submitted, but the updated booking details could not be loaded.'
    );
  }

  return { booking, event };
}

export async function fetchMyBookings(): Promise<BookingItem[]> {
  const response = await apiRequest<
    ApiResponse<{ bookings: RawBooking[] }>
  >('/bookings/me');

  return response.data.bookings.map(mapBooking);
}

export async function cancelMyBooking(
  bookingId: string
): Promise<{ booking: BookingItem; event: EventItem | null }> {
  await apiRequest<ApiResponse<{ booking: RawBooking }>>(
    `/bookings/${encodeURIComponent(bookingId)}/cancel`,
    { method: 'POST' }
  );

  const [bookings, events] = await Promise.all([
    fetchMyBookings(),
    fetchUpcomingEvents(),
  ]);

  const booking = bookings.find((item) => item.id === bookingId);

  if (!booking) {
    throw new Error(
      'Cancellation was submitted, but the updated booking could not be loaded.'
    );
  }

  return {
    booking,
    event: events.find((item) => item.id === booking.eventId) ?? null,
  };
}
