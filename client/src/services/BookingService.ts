import api from '../lib/api';

export interface BookingPayload {
  fromLocation: string;
  toLocation: string;
  distanceInKm: number;
  carType: 'GO' | 'XL' | 'PREMIER';
}

export interface Booking {
  cabBookingId: number;
  fromLocation: string;
  toLocation: string;
  fromDateTime: string;
  status: string;
  distanceInKm: number;
  bill: number;
}

export const BookingService = {
  async bookCab(payload: BookingPayload): Promise<Booking> {
    const response = await api.post('/rides', payload);
    return response.data;
  },

  async getBookingHistory(): Promise<Booking[]> {
    const response = await api.get('/rides/history');
    return response.data;
  },

  async completeTrip(bookingId: number): Promise<Booking> {
    const response = await api.post(`/rides/completeTrip/${bookingId}`, {});
    return response.data;
  },

  async getBookingById(bookingId: number): Promise<Booking> {
    const response = await api.get(`/rides/${bookingId}`);
    return response.data;
  },
};
