'use client';

import React, { useState, useEffect } from 'react';
import { Navbar } from '@/components/shared/Navbar';
import { useAuthStore, useAuthHydrated } from '@/store/useAuthStore';
import { DriverService } from '@/services/DriverService';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle, AlertTriangle } from 'lucide-react';
import { getErrorMessage } from '@/lib/errors';

export default function AddDriverPage() {
  const { user, isAuthenticated } = useAuthStore();
  const hydrated = useAuthHydrated();
  const router = useRouter();
  const isAdmin = user?.role === 'ROLE_ADMIN';

  const [formData, setFormData] = useState({
    driverName: '',
    email: '',
    password: '',
    mobileNo: '',
    address: '',
    licenceNo: '',
    rating: '',
    carType: 'GO',
    carNumber: '',
    perKmRate: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // Wait for the persisted session to load before deciding to redirect.
    if (!hydrated) return;
    if (!isAuthenticated || !isAdmin) {
      router.push('/auth');
    }
  }, [hydrated, isAuthenticated, isAdmin, router]);

  if (!isAuthenticated || !isAdmin) {
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setSuccess(false);
    try {
      await DriverService.addDriver({
        driverName: formData.driverName,
        email: formData.email,
        password: formData.password,
        mobileNo: formData.mobileNo,
        address: formData.address,
        newLocation: 'delhi',
        licenceNo: formData.licenceNo,
        rating: formData.rating,
        status: 'Available',
        car: {
          carType: formData.carType,
          carNumber: formData.carNumber,
          perKmRate: formData.perKmRate,
        },
      });
      setSuccess(true);
      setTimeout(() => router.push('/drivers'), 1500);
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to add driver. Please try again.'));
    } finally {
      setIsLoading(false);
    }
  };

  const updateField = (field: string, value: string) =>
    setFormData((prev) => ({ ...prev, [field]: value }));

  const ADMIN_NAV = [
    { label: 'All Drivers', href: '/drivers' },
    { label: 'Add Driver', href: '/admin/add-driver', active: true },
    { label: 'All Users', href: '/admin/users' },
  ];

  return (
    <div className="min-h-screen bg-white font-sans text-black antialiased">
      <Navbar />
      <main className="pt-[80px]">
        {/* Admin Sub-Navbar */}
        <div className="border-b border-zinc-200 bg-zinc-50">
          <div className="max-w-[1300px] mx-auto px-6 lg:px-16 flex items-center gap-6 h-[56px]">
            {ADMIN_NAV.map((nav) => (
              <Link
                key={nav.label}
                href={nav.href}
                className={`text-[16px] font-medium transition-colors ${nav.active ? 'text-black border-b-2 border-black pb-[2px]' : 'text-zinc-500 hover:text-black'}`}
              >
                {nav.label}
              </Link>
            ))}
          </div>
        </div>

        <div className="max-w-[1300px] mx-auto px-6 lg:px-16 pt-[32px] pb-[64px]">
          <h1 className="text-[40px] md:text-[48px] font-bold tracking-tight mb-[48px]">Add Driver</h1>

          {success && (
            <div className="flex items-center gap-3 bg-green-50 border border-green-200 text-green-700 px-6 py-4 rounded-[12px] mb-[32px]">
              <CheckCircle className="w-5 h-5 shrink-0" />
              Driver registered successfully! Redirecting...
            </div>
          )}

          {error && (
            <div className="flex items-center gap-3 bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-[12px] mb-[32px]">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="max-w-[800px] space-y-[24px]">
            {/* Personal Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-[16px]">
              {[
                { id: 'driverName', label: 'Full Name', placeholder: 'Rakesh Kumar', type: 'text' },
                { id: 'email', label: 'Email', placeholder: 'rakesh@gmail.com', type: 'email' },
                { id: 'password', label: 'Password', placeholder: '••••••••', type: 'password' },
                { id: 'mobileNo', label: 'Mobile No.', placeholder: '9134573824', type: 'tel' },
              ].map(({ id, label, placeholder, type }) => (
                <div key={id}>
                  <label className="block text-[14px] font-medium text-zinc-600 mb-2">{label}</label>
                  <input
                    type={type}
                    placeholder={placeholder}
                    value={(formData as unknown as Record<string, string>)[id]}
                    onChange={(e) => updateField(id, e.target.value)}
                    required
                    className="w-full bg-zinc-100 rounded-[8px] h-[56px] px-4 text-[16px] outline-none hover:bg-zinc-200 transition-colors"
                  />
                </div>
              ))}
            </div>

            {/* Address */}
            <div>
              <label className="block text-[14px] font-medium text-zinc-600 mb-2">Address</label>
              <input
                type="text"
                placeholder="1234 Main St"
                value={formData.address}
                onChange={(e) => updateField('address', e.target.value)}
                required
                className="w-full bg-zinc-100 rounded-[8px] h-[56px] px-4 text-[16px] outline-none hover:bg-zinc-200 transition-colors"
              />
            </div>

            {/* Licence + Rating */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-[16px]">
              <div>
                <label className="block text-[14px] font-medium text-zinc-600 mb-2">Licence No.</label>
                <input
                  type="text"
                  placeholder="UP91 12345678901"
                  value={formData.licenceNo}
                  onChange={(e) => updateField('licenceNo', e.target.value)}
                  required
                  className="w-full bg-zinc-100 rounded-[8px] h-[56px] px-4 text-[16px] outline-none hover:bg-zinc-200 transition-colors"
                />
              </div>
              <div>
                <label className="block text-[14px] font-medium text-zinc-600 mb-2">Rating</label>
                <input
                  type="text"
                  placeholder="3.5"
                  value={formData.rating}
                  onChange={(e) => updateField('rating', e.target.value)}
                  required
                  className="w-full bg-zinc-100 rounded-[8px] h-[56px] px-4 text-[16px] outline-none hover:bg-zinc-200 transition-colors"
                />
              </div>
            </div>

            {/* Car Details */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-[16px]">
              <div>
                <label className="block text-[14px] font-medium text-zinc-600 mb-2">Car Type</label>
                <select
                  value={formData.carType}
                  onChange={(e) => updateField('carType', e.target.value)}
                  className="w-full bg-zinc-100 rounded-[8px] h-[56px] px-4 text-[16px] outline-none hover:bg-zinc-200 transition-colors"
                >
                  <option value="GO">safari Go</option>
                  <option value="XL">safari XL</option>
                  <option value="PREMIER">safari Premier</option>
                </select>
              </div>
              <div>
                <label className="block text-[14px] font-medium text-zinc-600 mb-2">Car Number</label>
                <input
                  type="text"
                  placeholder="UP 12 1234"
                  value={formData.carNumber}
                  onChange={(e) => updateField('carNumber', e.target.value)}
                  required
                  className="w-full bg-zinc-100 rounded-[8px] h-[56px] px-4 text-[16px] outline-none hover:bg-zinc-200 transition-colors"
                />
              </div>
              <div>
                <label className="block text-[14px] font-medium text-zinc-600 mb-2">Per KM Rate (₹)</label>
                <input
                  type="text"
                  placeholder="10.0"
                  value={formData.perKmRate}
                  onChange={(e) => updateField('perKmRate', e.target.value)}
                  required
                  className="w-full bg-zinc-100 rounded-[8px] h-[56px] px-4 text-[16px] outline-none hover:bg-zinc-200 transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className={`h-[56px] px-8 bg-black text-white rounded-[8px] text-[18px] font-bold hover:bg-zinc-800 transition-colors ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {isLoading ? 'Adding Driver...' : 'Add Driver'}
            </button>
          </form>
        </div>
      </main>


    </div>
  );
}
