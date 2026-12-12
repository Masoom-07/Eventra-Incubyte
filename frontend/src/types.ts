
export type EventCategory =
  | 'Concerts'
  | 'Sports'
  | 'Technology'
  | 'Theatre'
  | 'Conferences';

export type BookingStatus = 'confirmed' | 'cancelled';

export type UserRole = 'user' | 'admin';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface EventItem {
  id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: EventCategory | string;
  dateTime: string;
  dateLabel: string;
  ticketPrice: number;
  seatsAvailable: number;
  capacity: number;
  description: string;
  imageUrl: string;
  isFeatured: boolean;
  organizerName: string;
}

export interface BookingItem {
  id: string;
  userId: string;
  eventId: string;
  eventCode: string;
  eventName: string;
  eventVenue: string;
  eventCategory: string;
  eventDateTime: string;
  eventDateLabel: string;
  eventImageUrl: string;
  tickets: number;
  unitPrice: number;
  totalPrice: number;
  bookedAt: string;
  status: BookingStatus;
  confirmationCode: string;
  holderName: string;
}

export type AppRoute = 'home' | 'event' | 'bookings' | 'organizer';
