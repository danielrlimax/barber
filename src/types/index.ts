export type ServiceIconId = 'scissors' | 'razor' | 'beard' | 'combo' | 'paint' | 'droplet' | 'eyebrow' | 'bolt';

export interface Service {
  id: string;
  name: string;
  description: string;
  duration: number;
  price: number;
  iconId: ServiceIconId;
}

export interface Barber {
  id: string;
  name: string;
  specialty: string;
  photo: string;
  rating: number;
  reviews: number;
  workDays: number[];
  workHoursStart: string;
  workHoursEnd: string;
  lunchStart?: string;
  lunchEnd?: string;
}

export interface TimeSlot {
  time: string;
  available: boolean;
}
