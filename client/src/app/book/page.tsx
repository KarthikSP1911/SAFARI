'use client';

import React, { useState, useEffect } from 'react';
import { LocationSelector } from '@/components/booking/LocationSelector';
import { useBookingStore } from '@/store/useBookingStore';
import { BookingService } from '@/services/BookingService';
import { FareService, FarePrediction } from '@/services/FareService';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  ChevronLeft,
  Wallet,
  AlertCircle,
  Car,
  Zap,
  Users,
  MapPin,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Compass,
  Sparkles,
  TrendingUp,
  TrendingDown
} from 'lucide-react';
import { Navbar } from '@/components/shared/Navbar';
import { getErrorMessage } from '@/lib/errors';

const CAR_TYPES = [
  {
    id: 'GO',
    name: 'safari Go',
    description: 'Affordable, compact rides for everyday travel',
    price: 150,
    time: '2 min',
    capacity: 4,
    perKmRate: 15,
    image: '/images/safari_go_car.png',
    tag: 'Economical'
  },
  {
    id: 'XL',
    name: 'safari XL',
    description: 'Spacious SUVs with top-rated drivers',
    price: 280,
    time: '5 min',
    capacity: 6,
    perKmRate: 25,
    image: '/images/safari_xl_suv.png',
    tag: 'Comfort'
  },
  {
    id: 'PREMIER',
    name: 'safari Premier',
    description: 'High-end luxury vehicles for special occasions',
    price: 450,
    time: '8 min',
    capacity: 4,
    perKmRate: 40,
    image: '/images/safari_premier_luxury.png',
    tag: 'Elite'
  },
];

export default function BookingPage() {
  const { from, to, setLocations, status, setStatus, setCarType, selectedCarType, bill, distance, resetBooking } = useBookingStore();
  const [localFrom, setLocalFrom] = useState(from);
  const [localTo, setLocalTo] = useState(to);
  const [bookingError, setBookingError] = useState('');
  const [isBooking, setIsBooking] = useState(false);
  const [fareEstimates, setFareEstimates] = useState<Record<string, FarePrediction>>({});
  const [fareLoading, setFareLoading] = useState(false);
  const [expandedCarId, setExpandedCarId] = useState<string | null>(null);
  const router = useRouter();

  // Fetch AI fare predictions (with SHAP explainability) for every car tier
  // once a route is selected, so the ride list can show model-driven pricing.
  useEffect(() => {
    if (status !== 'selecting' && status !== 'confirming') return;
    if (!distance) return;

    let cancelled = false;
    // Idiomatic fetch-on-dependency-change pattern: this effect starts an
    // async request and must mark it loading synchronously.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFareLoading(true);

    Promise.all(
      CAR_TYPES.map(async (car) => {
        try {
          const prediction = await FareService.predictFare({
            rideDistanceKm: distance,
            carType: car.id as 'GO' | 'XL' | 'PREMIER',
          });
          return [car.id, prediction] as const;
        } catch {
          return null;
        }
      })
    ).then((results) => {
      if (cancelled) return;
      const next: Record<string, FarePrediction> = {};
      for (const result of results) {
        if (result) next[result[0]] = result[1];
      }
      setFareEstimates(next);
      setFareLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [status, distance]);

  const getFare = (carId: string, perKmRate: number) =>
    fareEstimates[carId]?.predictedFare ?? distance * perKmRate;

  const handleSearch = () => {
    if (localFrom && localTo) {
      setLocations(localFrom, localTo);
    }
  };

  const handleConfirmRide = async () => {
    if (!selectedCarType || !from || !to) return;
    setIsBooking(true);
    setBookingError('');
    try {
      const booking = await BookingService.bookCab({
        fromLocation: from,
        toLocation: to,
        distanceInKm: distance,
        carType: selectedCarType as 'GO' | 'XL' | 'PREMIER',
      });
      setStatus('searching');
      setTimeout(() => {
        resetBooking();
        router.push(`/checkout?bookingId=${booking.cabBookingId}&amount=${booking.bill}&from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}&distance=${distance}`);
      }, 3000);
    } catch (err: unknown) {
      setBookingError(getErrorMessage(err, 'Booking failed. Please try again.'));
      setIsBooking(false);
    }
  };

  return (
    <div className="h-screen bg-[#F8FAFC] text-slate-900 antialiased font-sans overflow-hidden flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-6 pt-24 pb-8 flex flex-col h-full overflow-hidden">
        <AnimatePresence mode="wait">
          {status === 'idle' ? (
            <motion.div
              key="idle"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex-1 flex flex-col justify-center items-center max-w-3xl mx-auto w-full h-full"
            >
              <div className="space-y-4 text-center mb-12">
                <h1 className="text-5xl md:text-6xl font-bold tracking-tight text-slate-900">Where to?</h1>
                <p className="text-slate-500 font-medium text-lg md:text-xl leading-relaxed">Enter your destination to explore premium rides.</p>
              </div>

              <div className="w-full bg-white p-8 rounded-[32px] border border-slate-200 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.05)]">
                <LocationSelector
                  from={localFrom}
                  to={localTo}
                  onFromChange={setLocalFrom}
                  onToChange={setLocalTo}
                  onSwap={() => {
                    const temp = localFrom;
                    setLocalFrom(localTo);
                    setLocalTo(temp);
                  }}
                />
                <button
                  onClick={handleSearch}
                  disabled={!localFrom || !localTo}
                  className="w-full mt-8 h-16 bg-slate-900 text-white rounded-2xl font-bold text-lg hover:bg-slate-800 transition-all disabled:opacity-30 flex items-center justify-center gap-3 group"
                >
                  <Search className="w-5 h-5 group-hover:scale-110 transition-transform" />
                  <span>Search safari</span>
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="selecting"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex-1 flex flex-col h-full min-h-0"
            >
              <div className="mb-8 shrink-0">
                <button
                  onClick={() => status === 'selecting' ? setStatus('idle') : router.back()}
                  className="inline-flex items-center gap-3 text-slate-500 hover:text-slate-900 transition-colors group"
                >
                  <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center border border-slate-200 shadow-sm group-hover:shadow-md transition-all">
                    <ChevronLeft className="w-5 h-5 group-hover:-translate-x-0.5 transition-transform" />
                  </div>
                  <span className="font-bold text-sm uppercase tracking-wider">Back</span>
                </button>
              </div>

              <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-12 min-h-0">
                {/* LEFT COLUMN: Route & CTA */}
                <div className="lg:col-span-5 flex flex-col min-h-0 h-full">
                  <h2 className="text-3xl font-bold text-slate-900 mb-6 tracking-tight shrink-0">Trip Details</h2>

                  <div className="bg-white p-6 rounded-[28px] border border-slate-200 shadow-sm mb-6 shrink-0">
                    <div className="flex gap-5">
                      <div className="flex flex-col items-center mt-1.5">
                        <div className="w-3.5 h-3.5 rounded-full bg-black ring-4 ring-zinc-100" />
                        <div className="w-0.5 h-12 bg-zinc-200 border-l-2 border-dashed border-zinc-300 my-1" />
                        <MapPin className="w-4 h-4 text-rose-500" />
                      </div>
                      <div className="flex-1 space-y-5">
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Pickup</p>
                          <p className="font-bold text-slate-900 text-lg truncate">{from}</p>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Dropoff</p>
                          <p className="font-bold text-slate-900 text-lg truncate">{to}</p>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mt-6 pt-6 border-t border-slate-100">
                      <div>
                        <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                          <Compass className="w-3 h-3" /> Distance
                        </div>
                        <p className="text-2xl font-bold text-slate-900">{distance} <span className="text-sm font-bold text-slate-400">km</span></p>
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                          <Clock className="w-3 h-3" /> Est. Time
                        </div>
                        <p className="text-2xl font-bold text-slate-900">15 <span className="text-sm font-bold text-slate-400">min</span></p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-auto shrink-0 space-y-4">
                    {bookingError && (
                      <div className="bg-rose-50 border border-rose-100 p-4 rounded-2xl flex items-center gap-3 text-rose-600 text-sm font-bold">
                        <AlertCircle className="w-5 h-5 shrink-0" />
                        {bookingError}
                      </div>
                    )}

                    <div className="bg-zinc-950 p-6 rounded-[32px] shadow-2xl relative overflow-hidden">
                      <div className="absolute top-0 right-0 p-6 opacity-[0.03]">
                        <ShieldCheck className="w-32 h-32 text-white" />
                      </div>
                      <div className="relative z-10 flex flex-col h-full justify-between gap-6">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-zinc-900 rounded-xl flex items-center justify-center border border-zinc-800">
                              <Wallet className="w-6 h-6 text-zinc-400" />
                            </div>
                            <div>
                              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Payment</p>
                              <p className="font-bold text-white text-base">safari Wallet</p>
                            </div>
                          </div>

                          {selectedCarType ? (
                            <div className="text-right">
                              <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-0.5">Total Fare</p>
                              <p className="text-2xl font-bold text-white">
                                ₹{getFare(selectedCarType, CAR_TYPES.find(c => c.id === selectedCarType)?.perKmRate || 0).toFixed(0)}
                              </p>
                            </div>
                          ) : (
                            <div className="text-right">
                              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-0.5">Total Fare</p>
                              <p className="text-lg font-bold text-slate-500">Select Ride</p>
                            </div>
                          )}
                        </div>

                        <button
                          onClick={handleConfirmRide}
                          disabled={!selectedCarType || isBooking}
                          className="w-full h-16 bg-white text-black rounded-2xl font-bold text-lg hover:opacity-80 disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none flex items-center justify-center gap-3 transition-opacity shadow-md"
                        >
                          {isBooking ? 'Processing...' : 'Confirm safari'}
                          {!isBooking && <ArrowRight className="w-5 h-5" />}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* RIGHT COLUMN: Ride Options */}
                <div className="lg:col-span-7 flex flex-col min-h-0 h-full">
                  <div className="mb-6 flex items-center justify-between shrink-0">
                    <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Select a Ride</h2>
                    <div className="flex items-center gap-1.5 text-slate-400 font-bold text-[10px] uppercase tracking-widest bg-white px-3 py-1.5 rounded-full border border-slate-200">
                      <Info className="w-3 h-3" /> Prices include GST
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 flex-1 overflow-y-auto pr-1">
                    {CAR_TYPES.map((car) => {
                      const prediction = fareEstimates[car.id];
                      const isExpanded = expandedCarId === car.id;
                      return (
                        <div key={car.id}>
                          <button
                            onClick={() => {
                              setCarType(car.id, getFare(car.id, car.perKmRate));
                              setBookingError('');
                              setExpandedCarId(car.id);
                            }}
                            className={`group relative flex items-center justify-between p-4 rounded-[16px] border-[3px] transition-all duration-200 text-left w-full ${selectedCarType === car.id
                              ? 'border-black bg-zinc-50'
                              : 'border-transparent bg-white hover:border-zinc-200'
                              }`}
                          >
                            <div className="flex items-center gap-4">
                              <div className="relative w-24 h-24 shrink-0 transition-transform group-hover:scale-105 duration-300 flex items-center justify-center">
                                <img src={car.image} alt={car.name} className="relative z-10 w-full h-full object-contain" />
                              </div>

                              <div className="flex flex-col justify-center py-2">
                                <div className="flex items-center gap-2 mb-0.5">
                                  <h3 className="text-xl font-bold text-black">{car.name}</h3>
                                  <div className="flex items-center gap-1 text-[11px] font-bold text-black bg-zinc-100 px-1.5 py-0.5 rounded flex-shrink-0">
                                    <Users className="w-3 h-3" /> {car.capacity}
                                  </div>
                                </div>

                                <div className="flex items-center gap-2 mb-1.5">
                                  <span className="text-[13px] font-bold text-green-700">{car.time} dropoff</span>
                                </div>

                                <p className="text-[13px] text-zinc-500 font-medium line-clamp-1">{car.description}</p>
                              </div>
                            </div>

                            <div className="flex flex-col items-end pl-4 pr-2">
                              <p className="text-[22px] font-black text-black">₹{getFare(car.id, car.perKmRate).toFixed(0)}</p>
                              {prediction ? (
                                <span
                                  role="button"
                                  tabIndex={0}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setExpandedCarId(isExpanded ? null : car.id);
                                  }}
                                  className="mt-1 flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-emerald-600 hover:text-emerald-700"
                                >
                                  <Sparkles className="w-3 h-3" /> {isExpanded ? 'Hide SHAP' : 'AI Priced'}
                                </span>
                              ) : fareLoading ? (
                                <span className="mt-1 text-[10px] font-bold uppercase tracking-wide text-slate-400 animate-pulse">
                                  Estimating…
                                </span>
                              ) : car.tag ? (
                                <span className="mt-1.5 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide bg-black text-white">
                                  {car.tag}
                                </span>
                              ) : null}
                            </div>
                          </button>

                          <AnimatePresence>
                            {isExpanded && prediction?.shapExplanation && (
                              <FareBreakdown
                                carName={car.name}
                                explanation={prediction.shapExplanation}
                              />
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* High-Fidelity Searching Modal */}
        <AnimatePresence>
          {status === 'searching' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-white z-[100] flex flex-col items-center justify-center p-8 text-center"
            >
              <div className="relative mb-12">
                <motion.div animate={{ scale: [1, 1.5], opacity: [0.15, 0] }} transition={{ duration: 2, repeat: Infinity }} className="absolute inset-0 bg-black rounded-full" />
                <div className="relative w-32 h-32 bg-white rounded-full shadow-2xl border border-slate-100 flex items-center justify-center">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                    className="absolute inset-3 border-t-2 border-black rounded-full"
                  />
                  <Car className="w-12 h-12 text-slate-900" />
                </div>
              </div>

              <div className="space-y-3 max-w-sm">
                <h2 className="text-4xl font-bold text-slate-900">Finding safari</h2>
                <p className="text-slate-500 font-medium text-lg">Matching you with the best driver for your trip.</p>
              </div>

              <button
                onClick={() => setStatus('selecting')}
                className="mt-12 h-14 px-8 border-2 border-slate-200 rounded-full text-sm font-bold text-slate-500 hover:text-slate-900 hover:border-slate-300 transition-all"
              >
                Cancel Request
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

function FareBreakdown({
  carName,
  explanation,
}: {
  carName: string;
  explanation: NonNullable<FarePrediction['shapExplanation']>;
}) {
  const maxAbs = Math.max(...explanation.features.map((f) => Math.abs(f.contribution)), 1);

  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.2 }}
      className="mt-2 mb-1 bg-white p-5 rounded-[24px] border border-slate-200 shadow-sm overflow-hidden"
    >
      <div className="flex items-center gap-2 mb-4">
        <Sparkles className="w-4 h-4 text-emerald-600" />
        <h3 className="text-sm font-bold text-slate-900">Why this {carName} fare?</h3>
      </div>
      <div className="space-y-2.5">
        {explanation.features.slice(0, 6).map((f) => {
          const isIncrease = f.contribution >= 0;
          const width = `${(Math.abs(f.contribution) / maxAbs) * 100}%`;
          return (
            <div key={f.feature} className="flex items-center gap-3 text-xs">
              <span className="w-32 shrink-0 text-slate-500 font-medium truncate">{f.feature}</span>
              <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden flex">
                <div
                  className={`h-full rounded-full ${isIncrease ? 'bg-rose-400' : 'bg-emerald-400'}`}
                  style={{ width }}
                />
              </div>
              <span className={`w-16 shrink-0 text-right font-bold flex items-center justify-end gap-0.5 ${isIncrease ? 'text-rose-600' : 'text-emerald-600'}`}>
                {isIncrease ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                ₹{Math.abs(f.contribution).toFixed(0)}
              </span>
            </div>
          );
        })}
      </div>
      <p className="mt-3 text-[10px] text-slate-400 font-medium">
        Base fare ₹{explanation.baseValue.toFixed(0)} adjusted by the factors above · powered by Safari&apos;s fare prediction model
      </p>
    </motion.div>
  );
}

function Info(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  )
}
