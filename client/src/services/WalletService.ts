import api from '../lib/api';

export interface Wallet {
  walletId: number;
  balance: number;
  status: string;
}

export interface Transaction {
  transactionId: number;
  transactionDate: string;
  amount: number;
  type: 'Credit' | 'Debit';
  currentBalance: number;
}

export const WalletService = {
  async getMyWallet(): Promise<Wallet> {
    const response = await api.get('/wallet/WalletDetails');
    return response.data;
  },

  async addMoney(amount: number): Promise<Wallet> {
    const response = await api.post('/wallet/add', { amount });
    return response.data;
  },

  async getTransactions(): Promise<Transaction[]> {
    const response = await api.get('/wallet/WalletDetails');
    return response.data.transactions || [];
  },
};
