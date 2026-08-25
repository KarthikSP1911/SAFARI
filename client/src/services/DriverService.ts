import api from '../lib/api';

export interface Driver {
  driverId: number;
  driverName: string;
  email: string;
  newLocation: string;
  mobileNo: string;
  licenceNo: string;
  rating: number;
  status: string;
  car: {
    carType: string;
    carNumber: string;
    perKmRate: number;
  };
}

export interface AddDriverPayload {
  driverName: string;
  email: string;
  password: string;
  mobileNo: string;
  address: string;
  newLocation: string;
  licenceNo: string;
  rating: string;
  status: string;
  car: {
    carType: string;
    carNumber: string;
    perKmRate: string;
  };
}

export const DriverService = {
  async getAllDrivers(): Promise<Driver[]> {
    const response = await api.get('/admin/drivers');
    return response.data;
  },

  async addDriver(payload: AddDriverPayload): Promise<Driver> {
    const response = await api.post('/admin/driver', payload);
    return response.data;
  },

  async deleteDriver(email: string): Promise<void> {
    await api.delete(`/admin/driver/${email}`);
  },

  async updateDriver(
    email: string,
    payload: Partial<Driver>
  ): Promise<Driver> {
    const response = await api.patch(`/admin/driver/${email}`, payload);
    return response.data;
  },
};
