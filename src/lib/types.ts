import { FieldValue } from "firebase/firestore";

export type Recurrence = 'none' | 'weekly';

export type Event = {
  id: string;
  name: string;
  date: string; // The date of the event, without time
  startTime: string; // The start time, e.g., "21:00"
  endTime: string;   // The end time, e.g., "03:00"
  location: string;
  description: string;
  image: string;
  creatorId?: string;
  createdAt?: FieldValue;
  updatedAt?: FieldValue;
  requiresGuests?: boolean;
  requiresTime?: boolean;
  recurrence?: Recurrence;
};

export type Booking = {
  id: string;
  eventId: string;
  userId: string;
  instagramUsername: string;
  phoneNumber: string;
  dateOfBirth: string;
  eventDate: string; // The specific date of the event occurrence, e.g., "2024-07-28"
  numberOfGuests?: number;
  desiredTime?: string;
  createdAt: any; // Firestore server timestamp
};
