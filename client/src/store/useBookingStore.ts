import { create } from 'zustand';

// Placeholder until a real geocoding/distance API is integrated: derives a
// stable pseudo-distance from the route text so different routes price
// differently, instead of every booking using the same constant.
function estimateDistanceKm(from: string, to: string): number {
  const combined = `${from.trim().toLowerCase()}|${to.trim().toLowerCase()}`;
  let hash = 0;
  for (let i = 0; i < combined.length; i++) {
    hash = (hash * 31 + combined.charCodeAt(i)) >>> 0;
  }
  const MIN_KM = 2;
  const MAX_KM = 35;
  const km = MIN_KM + (hash % 1000) / 1000 * (MAX_KM - MIN_KM);
  return Math.round(km * 10) / 10;
}

interface BookingState {
  from: string;
  to: string;
  selectedCarType: string | null;
  distance: number;
  bill: number;
  status: 'idle' | 'selecting' | 'confirming' | 'searching' | 'ongoing' | 'completed';

  setLocations: (from: string, to: string) => void;
  setCarType: (type: string, bill: number) => void;
  resetBooking: () => void;
  setStatus: (status: BookingState['status']) => void;
}

export const useBookingStore = create<BookingState>((set) => ({
  from: '',
  to: '',
  selectedCarType: null,
  distance: 10,
  bill: 0,
  status: 'idle',

  setLocations: (from, to) => set({ from, to, distance: estimateDistanceKm(from, to), status: 'selecting' }),

  setCarType: (type, bill) => set({
    selectedCarType: type,
    bill,
    status: 'confirming'
  }),

  setStatus: (status) => set({ status }),

  resetBooking: () => set({
    from: '',
    to: '',
    selectedCarType: null,
    bill: 0,
    status: 'idle'
  }),
}));
