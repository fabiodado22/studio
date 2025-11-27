import { FieldValue } from "firebase/firestore";

export type Recurrence = 'none' | 'weekly';

export type Event = {
  id: string;
  name: string;
  date: string;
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
  numberOfGuests?: number;
  desiredTime?: string;
  createdAt: any; // Firestore server timestamp
};
