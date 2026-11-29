'use client';

import React, { useState, useEffect } from 'react';
import { Navbar } from '@/components/shared/Navbar';
import { useAuthStore, useAuthHydrated } from '@/store/useAuthStore';
import { UserService, Wallet, Transaction } from '@/services/UserService';
import { BookingService, Booking } from '@/services/BookingService';
import { useRouter } from 'next/navigation';
import { User, Wallet as WalletIcon, Receipt, Car, CheckCircle, XCircle, PlusCircle, ShieldCheck, MapPin } from 'lucide-react';
import { getErrorMessage } from '@/lib/errors';

type ActiveTab = 'details' | 'wallet' | 'transactions' | 'bookings';

// TODO: this credits the wallet directly with no real payment step - needs a
// payment gateway integration on the backend before production. Cap the
// amount client-side as a stopgap until that gate exists.
const MAX_TOPUP_AMOUNT = 50000;

export default function ProfilePage() {
  const { user, isAuthenticated } = useAuthStore();
  const hydrated = useAuthHydrated();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<ActiveTab>('details');
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [addMoneyAmount, setAddMoneyAmount] = useState('');
  const [showAddMoney, setShowAddMoney] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadData() {
    setIsLoading(true);
    try {
      const [walletData, bookingsData] = await Promise.all([
        UserService.getWalletDetails(),
        BookingService.getBookingHistory(),
      ]);
      setWallet(walletData);
      setBookings(bookingsData);
      if (walletData?.walletId) {
        const walletFull = await UserService.getWalletById(walletData.walletId);
        setTransactions(walletFull.transactions || []);
      }
    } catch (err) {
      console.error('Failed to load profile data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // Wait for the persisted session to load before deciding to redirect.
    if (!hydrated) return;
    if (!isAuthenticated) {
      router.push('/auth');
      return;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch-on-mount; the setState happens in the async loader
    loadData();
  }, [hydrated, isAuthenticated]);


  const handleToggleWallet = async () => {
    try {
      const updated = await UserService.toggleWalletStatus();
      setWallet(updated);
    } catch (err) {
      console.error('Failed to toggle wallet status:', err);
    }
  };

  const handleAddMoney = async () => {
    const amount = parseFloat(addMoneyAmount);
    if (!amount || amount <= 0 || amount > MAX_TOPUP_AMOUNT) return;
    try {
      const updated = await UserService.addMoney(amount);
      setWallet(updated);
      setShowAddMoney(false);
      setAddMoneyAmount('');
      // Refresh transactions
      if (updated?.walletId) {
        const walletFull = await UserService.getWalletById(updated.walletId);
        setTransactions(walletFull.transactions || []);
      }
    } catch (err) {
      console.error('Failed to add money:', err);
    }
  };

  const handleCompleteTrip = async (bookingId: number) => {
    setError('');
    try {
      await BookingService.completeTrip(bookingId);
      const updated = await BookingService.getBookingHistory();
      setBookings(updated);
      loadData(); // Refresh wallet balance
    } catch (err: unknown) {
      console.error('Failed to complete trip:', err);
      const backendMessage = getErrorMessage(err, '');
      if (backendMessage.includes('Wallet Balance is low')) {
        setError('Insufficient wallet balance. Please add funds to complete this trip.');
        setActiveTab('wallet');
      } else {
        alert('Failed to complete trip. Please try again.');
      }
    }
  };

  if (!isAuthenticated || !user) return null;

  const TAB_CONFIG: { id: ActiveTab; label: string; icon: React.ReactNode }[] = [
    { id: 'details', label: 'My Details', icon: <User className="w-4 h-4" /> },
    { id: 'wallet', label: 'Wallet', icon: <WalletIcon className="w-4 h-4" /> },
    { id: 'transactions', label: 'Transactions', icon: <Receipt className="w-4 h-4" /> },
    { id: 'bookings', label: 'Bookings', icon: <Car className="w-4 h-4" /> },
  ];

  return (
    <div className="h-screen bg-slate-100 font-sans text-black antialiased flex flex-col overflow-hidden">
      <Navbar />
      <main className="flex-1 mt-[80px] overflow-hidden">
        <div className="max-w-[1400px] h-full mx-auto px-6 lg:px-12 py-[32px] flex flex-col">
          <div className="mb-[24px] shrink-0">
            <h1 className="text-[32px] font-bold tracking-tight text-slate-900">Account Settings</h1>
            <p className="text-slate-500 mt-1 text-base">Manage your profile, wallet, and trip history.</p>
          </div>

          <div className="flex-1 min-h-0 flex flex-col lg:grid lg:grid-cols-[280px_1fr] gap-[32px] overflow-hidden">
            {/* Sidebar Tabs */}
            <aside className="shrink-0">
              <div className="bg-white rounded-[16px] p-2 shadow-[0_4px_20px_rgba(0,0,0,0.04)] border border-slate-200">
                {TAB_CONFIG.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-[12px] text-[15px] font-semibold transition-all duration-200 w-full mb-1 last:mb-0 ${
                      activeTab === tab.id 
                        ? 'bg-black text-white shadow-md transform scale-[1.02]' 
                        : 'text-slate-600 hover:bg-slate-50 hover:text-black'
                    }`}
                  >
                    <span className={activeTab === tab.id ? 'text-white' : 'text-slate-400'}>
                      {tab.icon}
                    </span>
                    {tab.label}
                  </button>
                ))}
              </div>
            </aside>

            {/* Main Content Area */}
            <section className="flex-1 min-h-0 bg-white rounded-[20px] shadow-[0_8px_30px_rgba(0,0,0,0.08)] border border-white overflow-y-auto">
              {isLoading ? (
                <div className="flex items-center justify-center h-full">
                  <div className="animate-spin w-10 h-10 border-4 border-slate-200 border-t-black rounded-full" />
                </div>
              ) : (
                <div className="p-[32px] md:p-[40px]">
                    {error && (
                      <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm font-medium mb-6 flex items-center gap-3 animate-in slide-in-from-top-2">
                        <XCircle className="w-5 h-5 shrink-0" />
                        {error}
                      </div>
                    )}
                    {/* Details Tab */}
                    {activeTab === 'details' && (
                      <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="flex items-center gap-4 mb-[40px]">
                          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center text-slate-400">
                            <User className="w-8 h-8" />
                          </div>
                          <div>
                            <h2 className="text-[24px] font-bold text-slate-900">Personal Information</h2>
                            <p className="text-slate-500">Update your account details and preferences.</p>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-[40px] gap-y-[24px]">
                          {[
                            { label: 'Full Name', value: user.username, icon: <User className="w-4 h-4" /> },
                            { label: 'Email Address', value: user.email, icon: <Receipt className="w-4 h-4" /> },
                            { label: 'Phone Number', value: user.phone, icon: <PlusCircle className="w-4 h-4" /> },
                            { label: 'Home Address', value: user.address, icon: <MapPin className="w-4 h-4" /> },
                            { label: 'Account Role', value: user.role, icon: <ShieldCheck className="w-4 h-4" /> },
                          ].map(({ label, value, icon }) => (
                            <div key={label} className="group border-b border-slate-100 pb-[20px] transition-colors hover:border-slate-300">
                              <div className="flex items-center gap-2 mb-2">
                                <span className="text-slate-400 group-hover:text-black transition-colors">{icon}</span>
                                <span className="text-[13px] font-bold uppercase tracking-wider text-slate-500">{label}</span>
                              </div>
                              <span className="text-[17px] font-semibold text-slate-900">{value || 'Not provided'}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Wallet Tab */}
                    {activeTab === 'wallet' && (
                      <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="flex justify-between items-start mb-[40px]">
                          <div>
                            <h2 className="text-[24px] font-bold text-slate-900">Digital Wallet</h2>
                            <p className="text-slate-500">Manage your balance and payment methods.</p>
                          </div>
                          {wallet && (
                            <span className={`px-4 py-1.5 rounded-full text-[13px] font-bold uppercase tracking-wider ${
                              wallet.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                            }`}>
                              {wallet.status}
                            </span>
                          )}
                        </div>

                        {wallet ? (
                          <div className="space-y-[32px]">
                            <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 to-black text-white rounded-[24px] p-[40px] shadow-2xl">
                              <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-32 -mt-32 blur-3xl" />
                              <div className="relative z-10">
                                <p className="text-[16px] font-medium text-slate-400 mb-2">Available Balance</p>
                                <p className="text-[56px] font-bold tracking-tight">₹{wallet.balance?.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
                                <div className="mt-8 flex gap-4">
                                  <button
                                    onClick={() => setShowAddMoney(true)}
                                    className="px-6 py-3 bg-white text-black rounded-xl font-bold hover:bg-slate-100 transition-all flex items-center gap-2 shadow-lg hover:shadow-white/10"
                                  >
                                    <PlusCircle className="w-5 h-5" />
                                    Add Funds
                                  </button>
                                  <button
                                    onClick={handleToggleWallet}
                                    className={`px-6 py-3 rounded-xl font-bold transition-all border ${
                                      wallet.status === 'Active' 
                                        ? 'border-white/20 hover:bg-red-500/10 hover:border-red-500/50 text-white' 
                                        : 'border-white/20 hover:bg-green-500/10 hover:border-green-500/50 text-white'
                                    }`}
                                  >
                                    {wallet.status === 'Active' ? 'Freeze Wallet' : 'Unfreeze Wallet'}
                                  </button>
                                </div>
                              </div>
                            </div>

                            {showAddMoney && (
                              <div className="bg-slate-50 border border-slate-200 rounded-[20px] p-[32px] animate-in zoom-in-95 duration-200">
                                <h3 className="text-[18px] font-bold mb-4">Deposit Funds</h3>
                                <div className="flex flex-col md:flex-row gap-4">
                                  <div className="relative flex-1">
                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">₹</span>
                                    <input
                                      type="number"
                                      placeholder="0.00"
                                      min={0}
                                      max={MAX_TOPUP_AMOUNT}
                                      value={addMoneyAmount}
                                      onChange={(e) => setAddMoneyAmount(e.target.value)}
                                      className="w-full bg-white border border-slate-200 rounded-xl h-[56px] pl-10 pr-4 text-[18px] font-semibold outline-none focus:border-black transition-colors"
                                    />
                                  </div>
                                  <div className="flex gap-2">
                                    <button onClick={handleAddMoney} className="h-[56px] px-8 bg-black text-white rounded-xl font-bold hover:bg-slate-800 transition-all shadow-lg">
                                      Confirm Deposit
                                    </button>
                                    <button onClick={() => setShowAddMoney(false)} className="h-[56px] px-6 bg-white border border-slate-200 text-slate-600 rounded-xl font-bold hover:bg-slate-50 transition-all">
                                      Cancel
                                    </button>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="text-center py-20 bg-slate-50 rounded-[24px] border-2 border-dashed border-slate-200">
                            <WalletIcon className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                            <p className="text-slate-500 font-medium">No wallet associated with this account.</p>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Transactions Tab */}
                    {activeTab === 'transactions' && (
                      <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="mb-[32px]">
                          <h2 className="text-[24px] font-bold text-slate-900">Transaction History</h2>
                          <p className="text-slate-500">A detailed log of your wallet activity.</p>
                        </div>
                        
                        {transactions.length === 0 ? (
                          <div className="text-center py-20 bg-slate-50 rounded-[24px] border-2 border-dashed border-slate-200">
                            <Receipt className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                            <p className="text-slate-500 font-medium">No transactions recorded yet.</p>
                          </div>
                        ) : (
                          <div className="overflow-hidden border border-slate-100 rounded-xl">
                            <table className="w-full text-[14px]">
                              <thead>
                                <tr className="bg-slate-50 border-b border-slate-100">
                                  {['Details', 'Date', 'Amount', 'Status'].map((h) => (
                                    <th key={h} className="text-left py-4 px-6 font-bold text-slate-500 uppercase tracking-wider text-[11px]">{h}</th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-50">
                                {transactions.map((tx) => (
                                  <tr key={tx.transactionId} className="hover:bg-slate-50/50 transition-colors">
                                    <td className="py-4 px-6">
                                      <div className="flex items-center gap-3">
                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                                          tx.type === 'Credit' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                                        }`}>
                                          {tx.type === 'Credit' ? <PlusCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                                        </div>
                                        <div>
                                          <p className="font-bold text-slate-900">{tx.type} Transaction</p>
                                          <p className="text-[12px] text-slate-400">ID: #{tx.transactionId}</p>
                                        </div>
                                      </div>
                                    </td>
                                    <td className="py-4 px-6 text-slate-500 font-medium">{tx.transactionDate}</td>
                                    <td className={`py-4 px-6 font-bold text-[16px] ${tx.type === 'Credit' ? 'text-green-600' : 'text-slate-900'}`}>
                                      {tx.type === 'Credit' ? '+' : '-'}₹{tx.amount}
                                    </td>
                                    <td className="py-4 px-6">
                                      <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-[12px] font-bold">
                                        Completed
                                      </span>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Bookings Tab */}
                    {activeTab === 'bookings' && (
                      <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="mb-[32px]">
                          <h2 className="text-[24px] font-bold text-slate-900">Your Rides</h2>
                          <p className="text-slate-500">Review and manage your recent trips.</p>
                        </div>

                        {bookings.length === 0 ? (
                          <div className="text-center py-20 bg-slate-50 rounded-[24px] border-2 border-dashed border-slate-200">
                            <Car className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                            <p className="text-slate-500 font-medium">You haven&apos;t booked any rides yet.</p>
                          </div>
                        ) : (
                          <div className="space-y-4">
                            {bookings.map((b) => (
                              <div key={b.cabBookingId} className="group bg-white border border-slate-100 rounded-2xl p-6 hover:shadow-xl hover:border-black/10 transition-all duration-300">
                                <div className="flex flex-col md:flex-row justify-between gap-6">
                                  <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-4">
                                      <span className={`px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider ${
                                        b.status === 'COMPLETED' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
                                      }`}>
                                        {b.status}
                                      </span>
                                      <span className="text-slate-400 text-sm font-medium">Booking ID: #{b.cabBookingId}</span>
                                    </div>
                                    
                                    <div className="flex items-start gap-4">
                                      <div className="flex flex-col items-center py-1">
                                        <div className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                                        <div className="w-0.5 h-10 bg-slate-100 my-1" />
                                        <div className="w-2.5 h-2.5 rounded-full bg-black" />
                                      </div>
                                      <div className="space-y-4">
                                        <div>
                                          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Pickup</p>
                                          <p className="text-[16px] font-bold text-slate-900">{b.fromLocation}</p>
                                        </div>
                                        <div>
                                          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Destination</p>
                                          <p className="text-[16px] font-bold text-slate-900">{b.toLocation}</p>
                                        </div>
                                      </div>
                                    </div>
                                  </div>

                                  <div className="flex flex-row md:flex-col justify-between md:items-end border-t md:border-t-0 md:border-l border-slate-100 pt-6 md:pt-0 md:pl-8">
                                    <div className="text-left md:text-right">
                                      <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Bill</p>
                                      <p className="text-[28px] font-bold text-black">₹{b.bill}</p>
                                      <p className="text-sm text-slate-500 font-medium">{b.distanceInKm} km ride</p>
                                    </div>
                                    <button
                                      disabled={b.status === 'COMPLETED'}
                                      onClick={() => handleCompleteTrip(b.cabBookingId)}
                                      className={`mt-4 px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${
                                        b.status === 'COMPLETED'
                                          ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                                          : 'bg-black text-white hover:bg-slate-800 shadow-lg hover:shadow-black/20'
                                      }`}
                                    >
                                      {b.status === 'COMPLETED' ? 'Trip Completed' : 'Complete Ride'}
                                    </button>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
              )}
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
