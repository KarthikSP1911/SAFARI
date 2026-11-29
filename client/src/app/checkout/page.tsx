'use client';

import React, { Suspense, useState, useEffect } from 'react';
import { Navbar } from '@/components/shared/Navbar';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  CheckCircle,
  CreditCard,
  Building2,
  ArrowLeft,
  Wallet,
  ShieldCheck,
  Smartphone,
  MapPin,
  Navigation2,
  AlertCircle,
  PlusCircle,
  Info,
  Clock
} from 'lucide-react';
import Link from 'next/link';
import api from '@/lib/api';
import { BookingService } from '@/services/BookingService';
import { WalletService, Wallet as WalletType } from '@/services/WalletService';
import { useAuthStore, useAuthHydrated } from '@/store/useAuthStore';
import { getErrorMessage } from '@/lib/errors';
import { formatCurrency } from '@/lib/currency';

type PaymentMethod = 'card' | 'upi' | 'wallet' | null;

// Simple format checks, not a substitute for real PCI-compliant validation.
function isValidCardNumber(value: string) {
  const digitsOnly = value.replace(/\s+/g, '');
  return /^\d{13,19}$/.test(digitsOnly);
}
function isValidExpiry(value: string) {
  return /^(0[1-9]|1[0-2])\s*\/\s*\d{2}$/.test(value.trim());
}
function isValidCvv(value: string) {
  return /^\d{3,4}$/.test(value.trim());
}

function CheckoutPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isAuthenticated } = useAuthStore();
  const hydrated = useAuthHydrated();
  const bookingId = Number(searchParams.get('bookingId'));
  // Query-string values are shown only as a loading placeholder - the amount
  // actually charged always comes from the server-fetched booking below.
  const fromLoc = searchParams.get('from') || 'Pickup Location';
  const toLoc = searchParams.get('to') || 'Destination';
  const distance = searchParams.get('distance') || '0';
  const placeholderAmount = Number(searchParams.get('amount') || 0);

  const [method, setMethod] = useState<PaymentMethod>('card');
  const [cardHolder, setCardHolder] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [upiId, setUpiId] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [wallet, setWallet] = useState<WalletType | null>(null);
  const [isLoadingWallet, setIsLoadingWallet] = useState(true);
  const [isLoadingBooking, setIsLoadingBooking] = useState(true);
  const [rideDetails, setRideDetails] = useState({
    from: fromLoc,
    to: toLoc,
    distance: distance,
    bill: placeholderAmount
  });

  async function fetchBooking() {
    try {
      const data = await BookingService.getBookingById(bookingId);
      setRideDetails({
        from: data.fromLocation,
        to: data.toLocation,
        distance: data.distanceInKm.toString(),
        bill: data.bill
      });
    } catch (err) {
      console.error('Failed to fetch booking', err);
      setError('Could not load your booking. Please go back and try again.');
    } finally {
      setIsLoadingBooking(false);
    }
  };

  async function fetchWallet() {
    try {
      const data = await WalletService.getMyWallet();
      setWallet(data);
    } catch (err) {
      console.error('Failed to fetch wallet', err);
    } finally {
      setIsLoadingWallet(false);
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
    fetchWallet();
    if (bookingId) {
      fetchBooking();
    } else {
      // No booking to fetch - nothing to wait on.
      setIsLoadingBooking(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated, isAuthenticated]);



  const handleTopUp = async () => {
    setIsProcessing(true);
    try {
      await WalletService.addMoney(rideDetails.bill + 10);
      await fetchWallet();
      setError('');
    } catch {
      setError('Auto top-up failed. Please try manually in your profile.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingId || isLoadingBooking) {
      setError('No active booking found!');
      return;
    }

    if (method === 'card') {
      if (!isValidCardNumber(cardNumber)) {
        setError('Enter a valid card number (13-19 digits).');
        return;
      }
      if (!isValidExpiry(expiry)) {
        setError('Enter a valid expiry date (MM/YY).');
        return;
      }
      if (!isValidCvv(cvv)) {
        setError('Enter a valid CVV.');
        return;
      }
    }

    // The amount actually charged always comes from the server-fetched
    // booking (rideDetails.bill), never from the URL query string.
    const chargeAmount = rideDetails.bill;

    setIsProcessing(true);
    setError('');
    try {
      if (method === 'card') {
        await api.post('/payment/process', { cardNo: cardNumber, amount: chargeAmount });
        await WalletService.addMoney(chargeAmount + 5);
      }

      if (method === 'upi') {
        await WalletService.addMoney(chargeAmount + 5);
      }

      await BookingService.completeTrip(bookingId);

      setSuccess(true);
      setTimeout(() => router.push('/'), 3000);
    } catch (error: unknown) {
      const backendMessage = getErrorMessage(error, '');
      console.error('Payment failed:', backendMessage || error);
      if (backendMessage.includes('Wallet Balance is low')) {
        setError('Insufficient balance in your safari Wallet.');
      } else {
        setError(backendMessage || 'Payment failed. Please try again.');
      }
    } finally {
      setIsProcessing(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center text-black antialiased animate-in fade-in duration-700">
        <div className="flex flex-col items-center gap-6 max-w-[400px] text-center px-6">
          <div className="w-[100px] h-[100px] bg-black rounded-full flex items-center justify-center shadow-2xl animate-bounce">
            <CheckCircle className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-[36px] font-bold tracking-tight">Trip Confirmed!</h1>
          <p className="text-[18px] text-zinc-500">Your payment of {formatCurrency(rideDetails.bill)} was successful. A driver is on the way to {rideDetails.from}.</p>
          <div className="w-full h-1 bg-zinc-100 rounded-full overflow-hidden mt-4">
            <div className="h-full bg-black animate-progress" style={{ width: '100%' }}></div>
          </div>
          <p className="text-sm text-zinc-400">Redirecting to dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-[#F8F9FA] text-black font-sans antialiased overflow-hidden flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-[1280px] mx-auto w-full px-6 lg:px-12 pt-24 pb-6 flex flex-col h-full min-h-0">
        {/* Back link */}
        <div className="shrink-0 mb-6">
          <Link href="/book" className="inline-flex items-center gap-3 text-zinc-500 hover:text-black transition-colors group">
            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center border border-zinc-200 shadow-sm group-hover:shadow-md transition-all">
              <ArrowLeft className="w-5 h-5 group-hover:-translate-x-0.5 transition-transform" />
            </div>
            <span className="font-bold text-sm uppercase tracking-wider">Back</span>
          </Link>
        </div>

        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 min-h-0 h-full">

          {/* LEFT COLUMN: Payment Details */}
          <div className="lg:col-span-7 flex flex-col min-h-0 h-full overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden pr-2 pb-0">
            <div className="space-y-6">

              {/* Header & Stepper */}
              <div>
                <h1 className="text-[32px] font-bold tracking-tight mb-2">Finalize Payment</h1>
                <div className="flex items-center gap-4 text-sm font-medium">
                  <span className="text-black">1. Select Ride</span>
                  <span className="text-zinc-300">/</span>
                  <span className="text-black bg-zinc-100 px-3 py-1 rounded-full">2. Payment</span>
                  <span className="text-zinc-300">/</span>
                  <span className="text-zinc-300">3. Done</span>
                </div>
              </div>

              {/* Error Message */}
              {error && (
                <div className="bg-red-50 border border-red-100 text-red-600 p-4 rounded-xl flex items-center gap-3 animate-in slide-in-from-top-2">
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  <div className="text-sm font-semibold flex-1">
                    {error}
                    {error.includes('Insufficient') && (
                      <button onClick={handleTopUp} className="ml-2 underline hover:text-red-800">
                        Quick Top-up ({formatCurrency(rideDetails.bill + 10)})
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Payment Method Grid */}
              <div className="space-y-4">
                <h3 className="text-[18px] font-bold">Select Payment Method</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pb-2 pt-1">
                  {[
                    { id: 'card', label: 'Credit Card', icon: CreditCard },
                    { id: 'upi', label: 'UPI App', icon: Smartphone },
                    { id: 'wallet', label: 'safari Wallet', icon: Wallet },
                  ].map((item) => (
                    <button
                      key={item.id}
                      onClick={() => setMethod(item.id as PaymentMethod)}
                      className={`group relative flex flex-col items-center justify-center gap-3 p-5 rounded-[16px] border-[3px] transition-all duration-200 outline-none ${method === item.id
                        ? 'border-black bg-zinc-50 text-black'
                        : 'border-transparent bg-white shadow-sm hover:border-zinc-200 hover:shadow-md text-black'
                        }`}
                    >
                      <item.icon className={`w-8 h-8 transition-colors ${method === item.id ? 'text-black' : 'text-zinc-400 group-hover:text-zinc-600'}`} />
                      <span className="font-bold text-sm tracking-wide">{item.label}</span>

                      {method === item.id && (
                        <div className="absolute top-3 right-3">
                          <div className="w-4 h-4 rounded-full bg-black flex items-center justify-center">
                            <div className="w-1.5 h-1.5 rounded-full bg-white" />
                          </div>
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Dynamic Form Section */}
              <div className="bg-white rounded-3xl p-8 border border-zinc-200 shadow-sm">
                {method === 'card' && (
                  <form onSubmit={handlePayment} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 ml-1">Card Holder</label>
                        <input
                          type="text"
                          placeholder="John Doe"
                          required
                          className="w-full bg-zinc-50 border border-zinc-100 rounded-xl h-[56px] px-4 font-medium outline-none focus:bg-white focus:border-black transition-all"
                          value={cardHolder}
                          onChange={(e) => setCardHolder(e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 ml-1">Card Number</label>
                        <div className="relative">
                          <input
                            type="text"
                            placeholder="0000 0000 0000 0000"
                            required
                            className="w-full bg-zinc-50 border border-zinc-100 rounded-xl h-[56px] px-4 font-medium outline-none focus:bg-white focus:border-black transition-all"
                            value={cardNumber}
                            onChange={(e) => setCardNumber(e.target.value)}
                          />
                          <CreditCard className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-300" />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 ml-1">Expiry Date</label>
                        <input
                          type="text"
                          placeholder="MM / YY"
                          required
                          className="w-full bg-zinc-50 border border-zinc-100 rounded-xl h-[56px] px-4 font-medium outline-none focus:bg-white focus:border-black transition-all"
                          value={expiry}
                          onChange={(e) => setExpiry(e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 ml-1">CVV</label>
                        <input
                          type="password"
                          placeholder="•••"
                          required
                          className="w-full bg-zinc-50 border border-zinc-100 rounded-xl h-[56px] px-4 font-medium outline-none focus:bg-white focus:border-black transition-all"
                          value={cvv}
                          onChange={(e) => setCvv(e.target.value)}
                        />
                      </div>
                    </div>
                    <button
                      type="submit"
                      disabled={isProcessing}
                      className="w-full bg-black text-white rounded-2xl h-[64px] text-[18px] font-bold hover:bg-zinc-800 transition-all shadow-xl disabled:opacity-50 flex items-center justify-center gap-3"
                    >
                      {isProcessing ? (
                        <div className="w-6 h-6 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                      ) : (
                        <>
                          <ShieldCheck className="w-5 h-5" />
                          Pay Securely {formatCurrency(rideDetails.bill)}
                        </>
                      )}
                    </button>
                  </form>
                )}

                {method === 'upi' && (
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 ml-1">UPI ID</label>
                      <input
                        type="text"
                        placeholder="username@upi"
                        className="w-full bg-zinc-50 border border-zinc-100 rounded-xl h-[56px] px-4 font-medium outline-none focus:bg-white focus:border-black transition-all"
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                      />
                    </div>
                    <button
                      onClick={handlePayment}
                      disabled={isProcessing}
                      className="w-full bg-black text-white rounded-2xl h-[64px] text-[18px] font-bold hover:bg-zinc-800 transition-all shadow-xl disabled:opacity-50"
                    >
                      {isProcessing ? 'Connecting UPI...' : 'Verify & Pay'}
                    </button>
                  </div>
                )}

                {method === 'wallet' && (
                  <div className="space-y-6">
                    <div className="bg-zinc-50 border border-zinc-100 rounded-2xl p-6">
                      <div className="flex justify-between items-center mb-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm">
                            <Wallet className="w-5 h-5 text-black" />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Balance</p>
                            <p className="text-xl font-bold">{formatCurrency(wallet?.balance || 0)}</p>
                          </div>
                        </div>
                        <button onClick={handleTopUp} className="px-4 py-2 bg-white border border-zinc-200 rounded-lg text-xs font-bold hover:bg-zinc-50 transition-colors">
                          Add Funds
                        </button>
                      </div>
                      {wallet && wallet.balance < rideDetails.bill && (
                        <div className="bg-amber-50 border border-amber-100 p-4 rounded-xl flex items-start gap-3">
                          <Info className="w-4 h-4 text-amber-600 mt-0.5" />
                          <p className="text-xs text-amber-800 leading-relaxed font-medium">
                            Your balance is {formatCurrency(rideDetails.bill - wallet.balance)} short. We&apos;ll automatically add the difference if you proceed with Card/UPI.
                          </p>
                        </div>
                      )}
                    </div>
                    <button
                      onClick={handlePayment}
                      disabled={isProcessing || (wallet ? wallet.balance < rideDetails.bill : true)}
                      className="w-full bg-black text-white rounded-2xl h-[64px] text-[18px] font-bold hover:bg-zinc-800 transition-all shadow-xl disabled:opacity-50"
                    >
                      {isProcessing ? 'Processing Wallet...' : 'Pay from Balance'}
                    </button>
                  </div>
                )}
              </div>

            </div>
          </div>

          {/* RIGHT COLUMN: Order Summary */}
          <div className="lg:col-span-5 flex flex-col min-h-0 h-full">
            <div className="bg-white rounded-3xl p-6 lg:p-8 border border-zinc-200 shadow-sm space-y-6 shrink-0 overflow-y-auto">
              <h3 className="text-xl font-bold">Ride Summary</h3>

              {/* Ride Route Visual */}
              <div className="space-y-6">
                <div className="flex gap-4">
                  <div className="flex flex-col items-center py-1">
                    <div className="w-2.5 h-2.5 rounded-full border-2 border-black bg-white" />
                    <div className="w-px h-12 bg-zinc-200 my-1 border-dashed border-l" />
                    <MapPin className="w-3 h-3 text-red-500" />
                  </div>
                  <div className="flex-1 space-y-4">
                    <div>
                      <p className="text-[11px] font-bold text-zinc-400 uppercase tracking-widest">Pickup</p>
                      <p className="text-sm font-semibold truncate w-[180px]">{rideDetails.from}</p>
                    </div>
                    <div>
                      <p className="text-[11px] font-bold text-zinc-400 uppercase tracking-widest">Destination</p>
                      <p className="text-sm font-semibold truncate w-[180px]">{rideDetails.to}</p>
                    </div>
                  </div>
                </div>

                <div className="flex justify-between items-center bg-zinc-50 p-4 rounded-xl border border-zinc-100">
                  <div className="flex items-center gap-3">
                    <Clock className="w-4 h-4 text-zinc-400" />
                    <span className="text-xs font-bold text-zinc-500">ETA: 15-20 min</span>
                  </div>
                  <span className="text-xs font-bold text-zinc-500">{rideDetails.distance} km</span>
                </div>
              </div>

              {/* Bill Breakdown */}
              <div className="pt-8 border-t border-zinc-100 space-y-4">
                <div className="flex justify-between text-sm text-zinc-500 font-medium">
                  <span>Base Fare</span>
                  <span>{formatCurrency(rideDetails.bill - (rideDetails.bill * 0.18))}</span>
                </div>
                <div className="flex justify-between text-sm text-zinc-500 font-medium">
                  <span>GST (18%)</span>
                  <span>{formatCurrency(rideDetails.bill * 0.18)}</span>
                </div>
                <div className="flex justify-between items-center pt-4 border-t border-black/5">
                  <span className="text-[18px] font-bold">Total Bill</span>
                  <span className="text-[28px] font-black tracking-tight">{formatCurrency(rideDetails.bill)}</span>
                </div>
              </div>

              {/* Compliance note */}
              <p className="text-[10px] text-zinc-400 text-center font-medium leading-relaxed">
                By completing this payment, you agree to safari&apos;s <span className="underline">Terms of Service</span> and <span className="underline">Refund Policy</span>.
              </p>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={null}>
      <CheckoutPageInner />
    </Suspense>
  );
}
