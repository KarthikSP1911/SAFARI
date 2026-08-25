import api from '../lib/api';

export interface User {
  userId: number;
  username: string;
  email: string;
  phone: string;
  address: string;
  role: string;
  wallet?: Wallet;
}

export interface Wallet {
  walletId: number;
  balance: number;
  status: string;
  transactions: Transaction[];
}

export interface Transaction {
  transactionId: number;
  transactionDate: string;
  amount: number;
  type: string;
  currentBalance: number;
}

export const UserService = {
  async getAllUsers(): Promise<User[]> {
    const response = await api.get('/users');
    return response.data;
  },

  async deleteUser(email: string): Promise<void> {
    await api.delete(`/users/${email}`);
  },

  async updateUser(
    email: string,
    payload: { username: string; phone: string; address: string }
  ): Promise<User> {
    const response = await api.patch(`/users/${email}`, payload);
    return response.data;
  },

  async getWalletDetails(): Promise<Wallet> {
    const response = await api.get('/wallet/WalletDetails');
    return response.data;
  },

  async toggleWalletStatus(): Promise<Wallet> {
    const response = await api.patch('/wallet/changeStatus');
    return response.data;
  },

  async getWalletById(walletId: number): Promise<Wallet> {
    const response = await api.get(`/wallet/getWallet/${walletId}`);
    return response.data;
  },

  async addMoney(amount: number): Promise<Wallet> {
    const response = await api.post(`/wallet/add`, { amount });
    return response.data;
  },
};
