import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const LOGO_URL = "https://storage.googleapis.com/dala-prod-public-storage/generated-images/6b17b542-8cbf-4290-a7a3-67100b25a97e/airga-express-delivery-logo-bb0f34b5-1772217984428.webp";
export const SPLASH_BG = "https://storage.googleapis.com/dala-prod-public-storage/generated-images/6b17b542-8cbf-4290-a7a3-67100b25a97e/app-splash-background-cb0cabff-1772217985024.webp";

export interface LatLng {
  lat: number;
  lng: number;
}

/**
 * Calculates the Haversine distance between two points on the Earth's surface.
 * @returns Distance in kilometers.
 */
export function calculateDistance(p1: LatLng, p2: LatLng): number {
  const R = 6371; // Earth radius in km
  const dLat = (p2.lat - p1.lat) * (Math.PI / 180);
  const dLng = (p2.lng - p1.lng) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(p1.lat * (Math.PI / 180)) *
      Math.cos(p2.lat * (Math.PI / 180)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export const DEFAULT_CENTER: LatLng = { lat: 9.0192, lng: 38.7525 }; // Addis Ababa