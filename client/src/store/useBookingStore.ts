import { create } from 'zustand';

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
  distance: 10, // Mock distance for calculation
  bill: 0,
  status: 'idle',

  setLocations: (from, to) => set({ from, to, status: 'selecting' }),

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
