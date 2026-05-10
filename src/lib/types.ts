
import { FieldValue } from "firebase/firestore";

export type Recurrence = 'none' | 'weekly';
export type ChatMode = 'none' | 'table' | 'person' | 'anonymous';

export type Event = {
  id: string;
  name: string;
  date: string;
  startTime: string;
  endTime: string;
  location: string;
  description: string;
  image: string;
  creatorId?: string;
  createdAt?: FieldValue;
  updatedAt?: FieldValue;
  requiresGuests?: boolean;
  requiresTime?: boolean;
  recurrence?: Recurrence;
  chatMode?: ChatMode;
  chatResetAt?: FieldValue;
};

export type EventPhoto = {
  id: string;
  url: string;
  createdAt: FieldValue;
};

export type Booking = {
  id: string;
  eventId: string;
  userId: string;
  instagramUsername: string;
  phoneNumber: string;
  dateOfBirth: string;
  eventDate: string;
  numberOfGuests?: number;
  desiredTime?: string;
  createdAt: any;
};

export type ChatMessage = {
    id: string;
    eventId: string;
    userId: string;
    displayName: string;
    text: string;
    createdAt: any;
};
